import { lookup as dnsLookup } from 'node:dns'
import http, { type IncomingHttpHeaders } from 'node:http'
import https from 'node:https'
import type { LookupFunction } from 'node:net'
import { pipeline, type Readable } from 'node:stream'
import { createBrotliDecompress, createGunzip } from 'node:zlib'

import { isPublicIp, publicUrl, sameSite } from './address.ts'

export const USER_AGENT = 'FrankXSiteCheck/1.0 (+https://www.frankx.ai/architect/website)'
const MAX_REDIRECTS = 4

export type Fetched = { url: URL; status: number; type: string; body: string; cut: boolean; robotsTag: string | string[] }
type Raw = { status: number; headers: IncomingHttpHeaders; body: Buffer; cut: boolean }

export class FetchProblem extends Error {
  readonly reason: 'not-public' | 'left-site' | 'closed' | 'unreachable'
  constructor(reason: FetchProblem['reason']) {
    super(reason)
    this.reason = reason
  }
}

/**
 * The connection uses exactly the addresses checked here. Checking first and
 * connecting later would let a name resolve to a private address in between.
 */
export function publicLookup(resolve: typeof dnsLookup = dnsLookup): LookupFunction {
  return (hostname, options, callback) => {
    resolve(hostname, { all: true, verbatim: true }, (error, addresses) => {
      if (error) return callback(error, '', 0)
      if (!addresses.length || !addresses.every(({ address }) => isPublicIp(address))) {
        return callback(new FetchProblem('not-public'), '', 0)
      }
      if (options.all) return callback(null, addresses)
      callback(null, addresses[0].address, addresses[0].family)
    })
  }
}

export function get(url: URL, { lookup = publicLookup(), maxBytes, signal }: {
  lookup?: LookupFunction
  maxBytes: number
  signal: AbortSignal
}): Promise<Raw> {
  return new Promise((resolve, reject) => {
    const request = (url.protocol === 'https:' ? https : http).request(url, {
      agent: false,
      lookup,
      signal,
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,text/plain;q=0.8',
        'Accept-Encoding': 'gzip, br',
      },
    }, response => {
      const status = response.statusCode ?? 0
      const finish = (body: Buffer, cut: boolean) => {
        // Node joins repeated headers with commas, but crawler names only scope one line.
        const rules = response.headersDistinct['x-robots-tag']
        const headers = rules && rules.length > 1 ? { ...response.headers, 'x-robots-tag': rules } : response.headers
        resolve({ status, headers, body, cut })
        response.destroy()
      }
      if (status >= 300 && status < 400) return finish(Buffer.alloc(0), false)
      collect(decoded(response, response.headers['content-encoding']), maxBytes)
        .then(({ body, cut }) => finish(body, cut), reject)
    })
    request.on('error', reject)
    request.end()
  })
}

function decoded(response: Readable, encoding = ''): Readable {
  const unpack = /\bbr\b/i.test(encoding) ? createBrotliDecompress() : /gzip/i.test(encoding) ? createGunzip() : null
  // pipeline passes a broken connection on to the reader; a bare pipe would hang.
  return unpack ? pipeline(response, unpack, () => {}) : response
}

/** Counts unpacked bytes, so a small compressed file cannot fill the memory. */
async function collect(stream: Readable, maxBytes: number) {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of stream as AsyncIterable<Buffer>) {
    chunks.push(chunk)
    size += chunk.length
    if (size > maxBytes) return { body: Buffer.concat(chunks).subarray(0, maxBytes), cut: true }
  }
  return { body: Buffer.concat(chunks), cut: false }
}

function text(body: Buffer, contentType: string) {
  const named = /charset=["']?([\w-]+)/i.exec(contentType)?.[1]
    ?? /<meta[^>]{0,200}charset=["']?([\w-]+)/i.exec(body.subarray(0, 2048).toString('latin1'))?.[1]
    ?? 'utf-8'
  try {
    return new TextDecoder(named).decode(body)
  } catch {
    return new TextDecoder().decode(body)
  }
}

/** Every address on the way is checked again, because a public site can redirect to a private one. */
export async function fetchPublic(start: URL, {
  stayOn, mayOpen, signal, request = get, maxBytes = 1_500_000, timeoutMs = 8000,
}: {
  stayOn?: URL
  /** The site's own crawler rules, asked again at every redirect. */
  mayOpen?: (url: URL) => boolean
  signal?: AbortSignal
  request?: typeof get
  maxBytes?: number
  timeoutMs?: number
} = {}): Promise<Fetched> {
  const timeout = AbortSignal.timeout(timeoutMs)
  const either = signal ? AbortSignal.any([signal, timeout]) : timeout
  let url: URL | null = publicUrl(start.href)
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    if (!url) throw new FetchProblem('not-public')
    if (stayOn && !sameSite(url, stayOn)) throw new FetchProblem('left-site')
    if (mayOpen && !mayOpen(url)) throw new FetchProblem('closed')
    let raw: Raw
    try {
      raw = await request(url, { maxBytes, signal: either })
    } catch (error) {
      throw error instanceof FetchProblem ? error : new FetchProblem('unreachable')
    }
    const location = raw.headers.location
    if (raw.status >= 300 && raw.status < 400 && location) {
      url = publicUrl(location, url)
      continue
    }
    const type = String(raw.headers['content-type'] ?? '')
    return { url, status: raw.status, type, body: text(raw.body, type), cut: raw.cut, robotsTag: raw.headers['x-robots-tag'] ?? '' }
  }
  throw new FetchProblem('unreachable')
}
