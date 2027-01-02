/**
 * STELLAR context compiler.
 *
 * Turns a set of memory atoms into one context packet for one model call, under an
 * explicit token budget and an explicit privacy boundary. Pure and synchronous: no
 * clock, no network, no randomness, no dependencies. The same atoms and options give
 * the same packet and the same hash in a browser and in Node, which is what lets the
 * page at /starlight and `scripts/tests/stellar-compiler.test.mjs` share this file.
 *
 * Written in erasable TypeScript only (no enums, no parameter properties) so Node can
 * run it directly with type stripping.
 *
 * Order of operations, and why it is this order:
 *   1. validate    malformed atoms are dropped, never guessed at
 *   2. validity    expired and future atoms leave before links are resolved, so a
 *                  replacement that does not hold yet cannot suppress a current fact
 *   3. link        supersession is resolved among the temporally valid atoms, even
 *                  when the surviving replacement is later denied by privacy
 *   4. privacy     the boundary decides what may leave; unknown values are denied
 *   5. localize    observed and untrusted text is wrapped as data, never instruction
 *   6. tier        the L0 spine is admitted first, under its own byte ceiling
 *   7. evict       everything else competes on score for the remaining budget
 *   8. attest      the packet is hashed over exactly what was included
 */

export type PrivacyClass = 'public' | 'internal' | 'private' | 'secret'

export type StellarWorkload =
  | 'single-coding-agent'
  | 'multi-agent-fleet'
  | 'customer-edge-agent'
  | 'hybrid-local-cloud'

/** L0 turn-0 spine, L1 working set, L2 sovereign vault, L3 replaceable external projection. */
export type MemoryTier = 'L0' | 'L1' | 'L2' | 'L3'

/** Where the compiled packet is about to be sent. */
export type TargetBoundary = 'local' | 'cloud' | 'public'

export type TrustTier = 'verified' | 'observed' | 'untrusted'

export type DropReason =
  | 'invalid'
  | 'duplicate-id'
  | 'superseded'
  | 'not-yet-valid'
  | 'expired'
  | 'privacy-denied'
  | 'spine-overflow'
  | 'over-budget'

export interface MemoryAtom {
  id: string
  tier: MemoryTier
  privacy: PrivacyClass
  trust: TrustTier
  /** The passage itself. */
  text: string
  /** Optional one-line index entry. Shipped in place of the passage when only it fits. */
  summary?: string
  /** Where the atom came from, e.g. `repo:AGENTS.md` or `web:example.com/pricing`. */
  source: string
  /** 0 to 1. How much this atom matters regardless of the current query. */
  salience: number
  /** Transaction time: when the system learned this (ISO 8601). */
  recordedAt: string
  /** Valid time: when the fact starts to hold. Omitted means it already holds. */
  validFrom?: string
  /** Valid time: when the fact stops holding. */
  validTo?: string
  /** Id of the atom this one replaces. */
  supersedes?: string
  /** Code symbols the atom is linked to, matched against the query. */
  symbols?: string[]
  tags?: string[]
  /** Measured token count of `text`, when the caller has one. Estimated otherwise. */
  tokens?: number
}

export interface CompileOptions {
  /** Hard ceiling. The packet never exceeds it. */
  budgetTokens: number
  targetBoundary: TargetBoundary
  /** Terms the current task is about. Drives the relevance part of the score. */
  query?: string
  /** The compile instant (ISO 8601). Defaults to the newest `recordedAt` in the input. */
  now?: string
  /** Byte ceiling for the L0 spine. Defaults to 8 KiB. */
  spineLimitBytes?: number
  halfLifeDays?: number
  weights?: Partial<ScoreWeights>
}

export interface ScoreWeights {
  salience: number
  recency: number
  relevance: number
}

export interface IncludedAtom {
  id: string
  tier: MemoryTier
  privacy: PrivacyClass
  trust: TrustTier
  source: string
  /** `passage` is the full text; `index` is the one-line summary with a retrieval handle. */
  form: 'passage' | 'index'
  /** True when the text sits inside an untrusted-data envelope. */
  enveloped: boolean
  score: number
  tokens: number
  bytes: number
  rendered: string
}

export interface DroppedAtom {
  id: string
  reason: DropReason
  detail: string
}

export interface TierAccount {
  atoms: number
  tokens: number
  bytes: number
}

export interface CompiledStellarPacket {
  version: 1
  targetBoundary: TargetBoundary
  budgetTokens: number
  /** Every included atom's tokens plus `separatorTokens`. Never more than `budgetTokens`. */
  usedTokens: number
  /** What the blank lines between included atoms cost. Zero for a packet of one atom or none. */
  separatorTokens: number
  remainingTokens: number
  spineLimitBytes: number
  spineBytes: number
  now: string
  included: IncludedAtom[]
  dropped: DroppedAtom[]
  perTier: Record<MemoryTier, TierAccount>
  /** The packet body: included atoms in tier order, separated by blank lines. */
  text: string
  /** `sha256:<hex>` over the boundary, the budget and every included atom. */
  packetHash: string
}

export interface ForgetReceipt {
  id: string
  found: boolean
  reason: string
  forgottenAt: string
  /** Hash of the removed atom, so the deletion can be proven without keeping the content. */
  contentHash: string | null
  /** Atoms that named the forgotten one in `supersedes` and now point at nothing. */
  orphanedLinks: string[]
  receiptHash: string
}

export const SPINE_LIMIT_BYTES = 8192
export const MEMORY_TIERS: readonly MemoryTier[] = ['L0', 'L1', 'L2', 'L3']
export const PRIVACY_CLASSES: readonly PrivacyClass[] = ['public', 'internal', 'private', 'secret']
export const TRUST_TIERS: readonly TrustTier[] = ['verified', 'observed', 'untrusted']
export const DEFAULT_WEIGHTS: ScoreWeights = { salience: 0.5, recency: 0.2, relevance: 0.3 }
export const DEFAULT_HALF_LIFE_DAYS = 30

/**
 * What each boundary may receive. `secret` appears in no row: a credential is resolved
 * by a tool at call time and is never written into a prompt, local or not.
 */
export const BOUNDARY_CLEARANCE: Record<TargetBoundary, readonly PrivacyClass[]> = {
  local: ['public', 'internal', 'private'],
  cloud: ['public', 'internal'],
  public: ['public'],
}

const encoder = new TextEncoder()

export function utf8Bytes(text: string): number {
  return encoder.encode(text).length
}

/**
 * Deterministic estimate: one token per four UTF-8 bytes, rounded up. It is an estimate,
 * and it is the same estimate everywhere. Pass `tokens` on an atom to use a measured count.
 */
export function estimateTokens(text: string): number {
  return Math.ceil(utf8Bytes(text) / 4)
}

/** Included atoms are joined by one blank line. */
const PACKET_SEPARATOR = '\n\n'

/**
 * The blank lines between atoms are bytes the model reads, so the budget pays for them.
 * Charged for the whole packet at once: n atoms have n - 1 separators.
 */
function separatorTokensFor(atomCount: number): number {
  return atomCount > 1 ? Math.ceil(((atomCount - 1) * utf8Bytes(PACKET_SEPARATOR)) / 4) : 0
}

export function isPrivacyAllowed(privacy: PrivacyClass, boundary: TargetBoundary): boolean {
  const clearance = BOUNDARY_CLEARANCE[boundary]
  return Array.isArray(clearance) && clearance.includes(privacy)
}

// ------------------------------------------------------------------ sha-256

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
])

function rotr(value: number, bits: number): number {
  return (value >>> bits) | (value << (32 - bits))
}

/**
 * SHA-256 in plain arithmetic. Web Crypto would do the same job but is asynchronous,
 * and the compiler has to stay synchronous to run inside a render.
 */
export function sha256Hex(input: string): string {
  const bytes = encoder.encode(input)
  const padded = new Uint8Array(((bytes.length + 9 + 63) >> 6) << 6)
  padded.set(bytes)
  padded[bytes.length] = 0x80
  const view = new DataView(padded.buffer)
  const bitLength = bytes.length * 8
  view.setUint32(padded.length - 8, Math.floor(bitLength / 0x100000000), false)
  view.setUint32(padded.length - 4, bitLength >>> 0, false)

  const state = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ])
  const w = new Uint32Array(64)

  for (let offset = 0; offset < padded.length; offset += 64) {
    for (let i = 0; i < 16; i += 1) w[i] = view.getUint32(offset + i * 4, false)
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3)
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10)
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0
    }

    let a = state[0]
    let b = state[1]
    let c = state[2]
    let d = state[3]
    let e = state[4]
    let f = state[5]
    let g = state[6]
    let h = state[7]

    for (let i = 0; i < 64; i += 1) {
      const sigma1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)
      const choice = (e & f) ^ (~e & g)
      const t1 = (h + sigma1 + choice + SHA256_K[i] + w[i]) >>> 0
      const sigma0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)
      const majority = (a & b) ^ (a & c) ^ (b & c)
      const t2 = (sigma0 + majority) >>> 0
      h = g
      g = f
      f = e
      e = (d + t1) >>> 0
      d = c
      c = b
      b = a
      a = (t1 + t2) >>> 0
    }

    state[0] = (state[0] + a) >>> 0
    state[1] = (state[1] + b) >>> 0
    state[2] = (state[2] + c) >>> 0
    state[3] = (state[3] + d) >>> 0
    state[4] = (state[4] + e) >>> 0
    state[5] = (state[5] + f) >>> 0
    state[6] = (state[6] + g) >>> 0
    state[7] = (state[7] + h) >>> 0
  }

  let hex = ''
  for (let i = 0; i < 8; i += 1) hex += state[i].toString(16).padStart(8, '0')
  return hex
}

// ------------------------------------------------------------------ envelope

/**
 * Wraps text that did not come from the operator so a model reads it as quoted data.
 * Any envelope tag already inside the text is defused first; otherwise a fetched page
 * could close the envelope itself and continue as an instruction.
 */
export function wrapUntrusted(text: string, source: string): string {
  const safeSource = source
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
  const safeText = text.replace(/<(\/?)\s*untrusted_data/gi, '&lt;$1untrusted_data')
  return `<untrusted_data source="${safeSource}">\n${safeText}\n</untrusted_data>`
}

// ------------------------------------------------------------------ internals

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

const ISO_INSTANT_PATTERN =
  /^(\d{4})-(\d{2})-(\d{2})(?:$|[Tt]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:[Zz]|[+-]\d{2}:\d{2})$)/

/**
 * Date.parse normalises impossible days (2027-02-30 becomes March 2) and interprets
 * timezone-free datetimes in the host's local timezone. Require either a date-only
 * ISO string (always UTC midnight) or an explicit UTC/offset suffix, and verify the
 * calendar date by round-tripping through UTC.
 */
function hasValidCalendarDate(value: string): boolean {
  const match = ISO_INSTANT_PATTERN.exec(value)
  if (match === null) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(0)
  date.setUTCHours(0, 0, 0, 0)
  date.setUTCFullYear(year, month - 1, day)
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

function parseInstant(value: string | undefined): number | null {
  if (typeof value !== 'string' || value.length === 0 || !hasValidCalendarDate(value)) return null
  const ms = Date.parse(value)
  return Number.isFinite(ms) ? ms : null
}

function round6(value: number): number {
  return Math.round(value * 1e6) / 1e6
}

function queryTerms(query: string | undefined): string[] {
  if (!query) return []
  const seen = new Set<string>()
  for (const term of query.toLowerCase().split(/[^a-z0-9_./-]+/)) {
    if (term.length >= 3) seen.add(term)
  }
  return Array.from(seen).sort()
}

function invalidReason(atom: MemoryAtom): string | null {
  if (atom === null || typeof atom !== 'object') return 'atom is not an object'
  if (typeof atom.id !== 'string' || atom.id.length === 0) return 'missing id'
  if (!MEMORY_TIERS.includes(atom.tier)) return `unknown tier "${String(atom.tier)}"`
  if (!TRUST_TIERS.includes(atom.trust)) return `unknown trust tier "${String(atom.trust)}"`
  if (typeof atom.text !== 'string' || atom.text.length === 0) return 'empty text'
  if (typeof atom.source !== 'string' || atom.source.length === 0) return 'missing source'
  if (!isFiniteNumber(atom.salience) || atom.salience < 0 || atom.salience > 1) {
    return 'salience must be between 0 and 1'
  }
  if (parseInstant(atom.recordedAt) === null) return 'recordedAt is not a date'
  // A bound that is present must be readable. Treating a broken `validTo` as "no end"
  // would turn a dated fact into a permanent one.
  for (const key of ['validFrom', 'validTo'] as const) {
    const bound: unknown = atom[key]
    if (bound === undefined || bound === null) continue
    if (typeof bound !== 'string' || parseInstant(bound) === null) return `${key} is not a date`
  }
  return null
}

/**
 * Which atoms are replaced by a newer one. Each atom names at most one predecessor, so
 * chains are walked by following that single pointer. In a cycle nobody is clearly the
 * newest by link, so the latest `recordedAt` wins and the id breaks ties.
 */
function resolveSupersession(atoms: MemoryAtom[]): Map<string, string> {
  const byId = new Map<string, MemoryAtom>()
  for (const atom of atoms) byId.set(atom.id, atom)

  const supersededBy = new Map<string, string>()
  for (const atom of atoms) {
    if (!atom.supersedes || atom.supersedes === atom.id || !byId.has(atom.supersedes)) continue
    const current = supersededBy.get(atom.supersedes)
    if (current === undefined || atom.id < current) supersededBy.set(atom.supersedes, atom.id)
  }

  const isNewer = (left: MemoryAtom, right: MemoryAtom): boolean => {
    const leftMs = parseInstant(left.recordedAt) ?? 0
    const rightMs = parseInstant(right.recordedAt) ?? 0
    return leftMs !== rightMs ? leftMs > rightMs : left.id > right.id
  }

  for (const atom of atoms) {
    const cycle: MemoryAtom[] = [atom]
    let cursor = atom.supersedes ? byId.get(atom.supersedes) : undefined
    let closed = false
    while (cursor && cycle.length <= atoms.length) {
      if (cursor.id === atom.id) {
        closed = true
        break
      }
      cycle.push(cursor)
      cursor = cursor.supersedes ? byId.get(cursor.supersedes) : undefined
    }
    if (!closed) continue
    const head = cycle.reduce((best, candidate) => (isNewer(candidate, best) ? candidate : best))
    const successor = supersededBy.get(head.id)
    if (successor !== undefined && cycle.some((member) => member.id === successor)) {
      supersededBy.delete(head.id)
    }
  }

  return supersededBy
}

interface Candidate {
  atom: MemoryAtom
  score: number
  enveloped: boolean
  passage: string
  passageTokens: number
  index: string | null
  indexTokens: number
}

function prepare(
  atom: MemoryAtom,
  terms: string[],
  nowMs: number,
  halfLifeDays: number,
  weights: ScoreWeights,
): Candidate {
  // Only operator-verified text stays outside the envelope. Tool output, retrieval
  // results and fetched passages are all data the model must not read as instructions.
  const enveloped = atom.trust !== 'verified'
  const passage = enveloped ? wrapUntrusted(atom.text, atom.source) : atom.text
  const measured = isFiniteNumber(atom.tokens) && atom.tokens > 0 ? Math.ceil(atom.tokens) : null
  const envelopeTokens = enveloped ? estimateTokens(passage) - estimateTokens(atom.text) : 0
  const passageTokens = measured === null ? estimateTokens(passage) : measured + Math.max(0, envelopeTokens)

  let index: string | null = null
  if (typeof atom.summary === 'string' && atom.summary.length > 0) {
    const line = `${atom.summary} (index entry; retrieve "${atom.id}" for the passage)`
    index = enveloped ? wrapUntrusted(line, atom.source) : line
  }

  const ageDays = Math.max(0, nowMs - (parseInstant(atom.recordedAt) ?? nowMs)) / 86_400_000
  const recency = Math.pow(0.5, ageDays / halfLifeDays)

  let relevance = 0
  if (terms.length > 0) {
    const haystack = [atom.text, atom.summary ?? '', ...(atom.tags ?? []), ...(atom.symbols ?? [])]
      .join(' ')
      .toLowerCase()
    const hits = terms.filter((term) => haystack.includes(term)).length
    relevance = hits / terms.length
  }

  const score = round6(
    weights.salience * atom.salience + weights.recency * recency + weights.relevance * relevance,
  )

  return {
    atom,
    score,
    enveloped,
    passage,
    passageTokens,
    index,
    indexTokens: index === null ? 0 : estimateTokens(index),
  }
}

function byScore(left: Candidate, right: Candidate): number {
  if (left.score !== right.score) return right.score - left.score
  const tierOrder = MEMORY_TIERS.indexOf(left.atom.tier) - MEMORY_TIERS.indexOf(right.atom.tier)
  if (tierOrder !== 0) return tierOrder
  return left.atom.id < right.atom.id ? -1 : left.atom.id > right.atom.id ? 1 : 0
}

// ------------------------------------------------------------------ compile

export function compileStellarPacket(
  atoms: readonly MemoryAtom[],
  options: CompileOptions,
): CompiledStellarPacket {
  if (options === null || typeof options !== 'object') {
    throw new TypeError('compileStellarPacket needs options: { budgetTokens, targetBoundary }')
  }
  const { budgetTokens, targetBoundary } = options
  if (!isFiniteNumber(budgetTokens) || budgetTokens < 0) {
    throw new RangeError('budgetTokens must be a finite number of zero or more')
  }
  // An unknown boundary gets no packet at all. Guessing "local" here is how private
  // text reaches a hosted model.
  if (!Object.prototype.hasOwnProperty.call(BOUNDARY_CLEARANCE, targetBoundary)) {
    throw new RangeError(`unknown targetBoundary "${String(targetBoundary)}"`)
  }
  // Checked through `unknown` so the readonly element type survives the guard.
  if (!Array.isArray(atoms as unknown)) throw new TypeError('atoms must be an array')

  const budget = Math.floor(budgetTokens)
  const spineLimitBytes =
    isFiniteNumber(options.spineLimitBytes) && options.spineLimitBytes >= 0
      ? Math.floor(options.spineLimitBytes)
      : SPINE_LIMIT_BYTES
  const halfLifeDays =
    isFiniteNumber(options.halfLifeDays) && options.halfLifeDays > 0
      ? options.halfLifeDays
      : DEFAULT_HALF_LIFE_DAYS
  const weights: ScoreWeights = { ...DEFAULT_WEIGHTS, ...(options.weights ?? {}) }
  const terms = queryTerms(options.query)

  const dropped: DroppedAtom[] = []

  // 1. validate
  const valid: MemoryAtom[] = []
  const seen = new Set<string>()
  atoms.forEach((atom, position) => {
    const reason = invalidReason(atom)
    if (reason !== null) {
      const id = atom && typeof atom.id === 'string' && atom.id.length > 0 ? atom.id : `#${position}`
      dropped.push({ id, reason: 'invalid', detail: reason })
      return
    }
    if (seen.has(atom.id)) {
      dropped.push({ id: atom.id, reason: 'duplicate-id', detail: 'an earlier atom already uses this id' })
      return
    }
    seen.add(atom.id)
    valid.push(atom)
  })

  const explicitNow = options.now === undefined ? null : parseInstant(options.now)
  if (options.now !== undefined && explicitNow === null) {
    throw new RangeError('now must be a valid ISO 8601 calendar date and time')
  }
  // The replay clock is a default for an omitted `now` only. An explicit but malformed
  // instant must never silently replay a different packet.
  const nowMs =
    explicitNow !== null
      ? explicitNow
      : valid.reduce((latest, atom) => Math.max(latest, parseInstant(atom.recordedAt) ?? 0), 0)

  // 2. validity: only atoms that hold at the compile instant may participate in links.
  const temporallyValid: MemoryAtom[] = []
  for (const atom of valid) {
    const validFrom = parseInstant(atom.validFrom)
    if (validFrom !== null && validFrom > nowMs) {
      dropped.push({ id: atom.id, reason: 'not-yet-valid', detail: `holds from ${atom.validFrom}` })
      continue
    }
    const validTo = parseInstant(atom.validTo)
    if (validTo !== null && validTo <= nowMs) {
      dropped.push({ id: atom.id, reason: 'expired', detail: `stopped holding at ${atom.validTo}` })
      continue
    }
    temporallyValid.push(atom)
  }

  // 3. link: privacy runs after this, so a valid private replacement still retires an
  // older public fact instead of letting it ship when the replacement is denied.
  const supersededBy = resolveSupersession(temporallyValid)
  const current: MemoryAtom[] = []
  for (const atom of temporallyValid) {
    const successor = supersededBy.get(atom.id)
    if (successor !== undefined) {
      dropped.push({ id: atom.id, reason: 'superseded', detail: `replaced by "${successor}"` })
      continue
    }
    current.push(atom)
  }

  // 4. privacy
  const cleared: MemoryAtom[] = []
  for (const atom of current) {
    if (!PRIVACY_CLASSES.includes(atom.privacy) || !isPrivacyAllowed(atom.privacy, targetBoundary)) {
      dropped.push({
        id: atom.id,
        reason: 'privacy-denied',
        detail: `"${String(atom.privacy)}" may not cross the "${targetBoundary}" boundary`,
      })
      continue
    }
    cleared.push(atom)
  }

  // 5. localize and score
  const candidates = cleared.map((atom) => prepare(atom, terms, nowMs, halfLifeDays, weights))

  const included: IncludedAtom[] = []
  let atomTokens = 0
  let spineBytes = 0

  // What the next atom may cost: the budget, less the atoms already in, less the blank
  // lines the packet will hold once that atom joins it.
  const roomForNext = (): number => budget - atomTokens - separatorTokensFor(included.length + 1)

  const admit = (candidate: Candidate, form: 'passage' | 'index'): void => {
    const rendered = form === 'passage' ? candidate.passage : (candidate.index as string)
    const tokens = form === 'passage' ? candidate.passageTokens : candidate.indexTokens
    atomTokens += tokens
    included.push({
      id: candidate.atom.id,
      tier: candidate.atom.tier,
      privacy: candidate.atom.privacy,
      trust: candidate.atom.trust,
      source: candidate.atom.source,
      form,
      enveloped: candidate.enveloped,
      score: candidate.score,
      tokens,
      bytes: utf8Bytes(rendered),
      rendered,
    })
  }

  // 6. tier: the spine goes first and answers to two ceilings
  const spine = candidates.filter((candidate) => candidate.atom.tier === 'L0').sort(byScore)
  for (const candidate of spine) {
    const bytes = utf8Bytes(candidate.passage)
    if (spineBytes + bytes > spineLimitBytes) {
      dropped.push({
        id: candidate.atom.id,
        reason: 'spine-overflow',
        detail: `the L0 spine is capped at ${spineLimitBytes} bytes`,
      })
      continue
    }
    const room = roomForNext()
    if (candidate.passageTokens > room) {
      dropped.push({
        id: candidate.atom.id,
        reason: 'over-budget',
        detail: `needs ${candidate.passageTokens} tokens, ${Math.max(0, room)} left`,
      })
      continue
    }
    spineBytes += bytes
    admit(candidate, 'passage')
  }

  // 7. evict: best score first; a passage that does not fit may still leave its index line
  const rest = candidates.filter((candidate) => candidate.atom.tier !== 'L0').sort(byScore)
  for (const candidate of rest) {
    const room = roomForNext()
    if (candidate.passageTokens <= room) {
      admit(candidate, 'passage')
    } else if (candidate.index !== null && candidate.indexTokens <= room) {
      admit(candidate, 'index')
    } else {
      dropped.push({
        id: candidate.atom.id,
        reason: 'over-budget',
        detail: `needs ${candidate.passageTokens} tokens, ${Math.max(0, room)} left`,
      })
    }
  }

  const separatorTokens = separatorTokensFor(included.length)
  const usedTokens = atomTokens + separatorTokens

  included.sort((left, right) => {
    const tierOrder = MEMORY_TIERS.indexOf(left.tier) - MEMORY_TIERS.indexOf(right.tier)
    if (tierOrder !== 0) return tierOrder
    if (left.score !== right.score) return right.score - left.score
    return left.id < right.id ? -1 : left.id > right.id ? 1 : 0
  })

  const perTier: Record<MemoryTier, TierAccount> = {
    L0: { atoms: 0, tokens: 0, bytes: 0 },
    L1: { atoms: 0, tokens: 0, bytes: 0 },
    L2: { atoms: 0, tokens: 0, bytes: 0 },
    L3: { atoms: 0, tokens: 0, bytes: 0 },
  }
  for (const atom of included) {
    perTier[atom.tier].atoms += 1
    perTier[atom.tier].tokens += atom.tokens
    perTier[atom.tier].bytes += atom.bytes
  }

  // 8. attest
  const packetHash = `sha256:${sha256Hex(
    JSON.stringify({
      v: 1,
      boundary: targetBoundary,
      budget,
      atoms: included.map((atom) => [atom.id, atom.tier, atom.form, atom.tokens, atom.rendered]),
    }),
  )}`

  return {
    version: 1,
    targetBoundary,
    budgetTokens: budget,
    usedTokens,
    separatorTokens,
    remainingTokens: budget - usedTokens,
    spineLimitBytes,
    spineBytes,
    now: new Date(nowMs).toISOString(),
    included,
    dropped,
    perTier,
    text: included.map((atom) => atom.rendered).join(PACKET_SEPARATOR),
    packetHash,
  }
}

// ------------------------------------------------------------------ forget

/**
 * Removes one atom and returns a receipt. The receipt carries a hash of what was removed
 * and of the deletion itself, so "we deleted it" is a checkable statement and the content
 * does not have to be kept to make it. The input array is not modified.
 */
export function forgetAtom(
  atoms: readonly MemoryAtom[],
  id: string,
  options: { reason: string; now: string },
): { atoms: MemoryAtom[]; receipt: ForgetReceipt } {
  if (parseInstant(options.now) === null) {
    throw new RangeError('forgetAtom needs an explicit `now` so the receipt is reproducible')
  }
  const target = atoms.find((atom) => atom.id === id)
  const kept = atoms.filter((atom) => atom.id !== id)
  const contentHash = target
    ? `sha256:${sha256Hex(JSON.stringify([target.id, target.tier, target.privacy, target.source, target.text]))}`
    : null
  const orphanedLinks = target
    ? kept.filter((atom) => atom.supersedes === id).map((atom) => atom.id).sort()
    : []
  const receiptHash = `sha256:${sha256Hex(
    JSON.stringify({ v: 1, id, found: Boolean(target), reason: options.reason, at: options.now, contentHash }),
  )}`

  return {
    atoms: kept,
    receipt: {
      id,
      found: Boolean(target),
      reason: options.reason,
      forgottenAt: options.now,
      contentHash,
      orphanedLinks,
      receiptHash,
    },
  }
}
