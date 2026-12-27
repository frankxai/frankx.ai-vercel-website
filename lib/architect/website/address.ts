import { BlockList, isIP } from 'node:net'

/** Ranges that never belong to a public website: private networks, loopback, cloud metadata, test ranges. */
const NOT_PUBLIC_V4 = new BlockList()
for (const [range, prefix] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12],
  ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15],
  ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4],
] as const) NOT_PUBLIC_V4.addSubnet(range, prefix)

// IPv6 is the other way round: only global unicast is public, minus tunnels that can wrap a private IPv4.
const GLOBAL_V6 = new BlockList()
GLOBAL_V6.addSubnet('2000::', 3, 'ipv6')
const NOT_PUBLIC_V6 = new BlockList()
for (const [range, prefix] of [['2001::', 23], ['2001:db8::', 32], ['2002::', 16], ['3fff::', 20]] as const) {
  NOT_PUBLIC_V6.addSubnet(range, prefix, 'ipv6')
}

export function isPublicIp(ip: string) {
  const family = isIP(ip)
  if (family === 4) return !NOT_PUBLIC_V4.check(ip)
  if (family === 6) return GLOBAL_V6.check(ip, 'ipv6') && !NOT_PUBLIC_V6.check(ip, 'ipv6')
  return false
}

/** A website a stranger could open: a name with a dot, on the ordinary ports, without a login in the address. */
export function publicUrl(input: string, base?: URL): URL | null {
  const text = input.trim()
  if (!text || text.length > 2000) return null
  let url: URL
  try {
    url = base ? new URL(text, base) : new URL(/^[a-z][a-z\d+.-]*:/i.test(text) && !/^[^/]+:\d/.test(text) ? text : `https://${text}`)
  } catch {
    return null
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
  if (url.username || url.password || url.port) return null
  const host = url.hostname
  if (host.startsWith('[') || isIP(host) || !host.includes('.')) return null
  url.hash = ''
  return url
}

const bareHost = (url: URL) => url.hostname.replace(/^www\./, '').replace(/\.$/, '')
export const sameSite = (a: URL, b: URL) => bareHost(a) === bareHost(b)

/** Two addresses for one page: http or https, with or without www or a closing slash. */
export const pageKey = (url: URL) => `${bareHost(url)}${url.pathname.replace(/\/+$/, '') || '/'}${url.search}`
