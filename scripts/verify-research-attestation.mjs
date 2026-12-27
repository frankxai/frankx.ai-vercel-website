#!/usr/bin/env node
/**
 * Read-only external review attestation verifier for future research claims.
 *
 * Does NOT alter scripts/check-research-publication.mjs or approve claims on its own.
 * Verifies a structured reviewReceipt against GitHub's Pull Request Review API response
 * (injected via fetcher in unit tests or invoked with `gh api` by a release gate).
 */
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const REPOSITORY = 'frankxai/frankx.ai-vercel-website'
const norm = (v) => String(v ?? '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('en')
const isBotOrModel = (login) => /\[bot\]$|\b(ai|agent|bot|llm|gpt|claude|codex|gemini)(?:[-\d]|\b)/i.test(String(login ?? ''))

/**
 * Pure verification of a candidate reviewReceipt against fetched GitHub review payload.
 * Fails closed on every mismatch including optional expectedHeadSha and reviewer identity map.
 * Returns { ok: boolean, reasons: string[] }.
 */
export function verifyGitHubReviewPayload(receipt, claim, reviewPayload, options = {}) {
  const reasons = []
  if (!receipt || typeof receipt !== 'object') return { ok: false, reasons: ['missing reviewReceipt'] }
  if (receipt.repository !== REPOSITORY) reasons.push(`unexpected repository: ${receipt.repository}`)
  if (!/^[0-9a-f]{40}$/.test(receipt.headSha ?? '')) reasons.push('invalid headSha format')
  if (!Number.isSafeInteger(receipt.prNumber) || receipt.prNumber < 1) reasons.push('invalid prNumber')
  if (!Number.isSafeInteger(receipt.reviewId) || receipt.reviewId < 1) reasons.push('invalid reviewId')

  if (options.expectedHeadSha === undefined || options.expectedHeadSha === null || options.expectedHeadSha === '') {
    reasons.push('missing independently supplied expectedHeadSha')
  } else if (!/^[0-9a-f]{40}$/.test(options.expectedHeadSha)) {
    reasons.push('invalid expectedHeadSha format')
  } else if (receipt.headSha !== options.expectedHeadSha) {
    reasons.push('receipt.headSha does not match independently supplied expectedHeadSha')
  }

  if (!reviewPayload || typeof reviewPayload !== 'object') {
    return { ok: false, reasons: [...reasons, 'missing GitHub review payload'] }
  }
  if (reviewPayload.id !== receipt.reviewId) reasons.push('reviewId mismatch')
  if (reviewPayload.state !== 'APPROVED') reasons.push(`review state is ${reviewPayload.state}, expected APPROVED`)
  if (reviewPayload.commit_id !== receipt.headSha) reasons.push('reviewed commit_id does not match receipt.headSha')
  if (options.expectedHeadSha && reviewPayload.commit_id !== options.expectedHeadSha) {
    reasons.push('reviewed commit_id does not match independently supplied expectedHeadSha')
  }

  const reviewerLogin = reviewPayload.user?.login ?? ''
  if (!reviewerLogin || norm(reviewerLogin) !== norm(receipt.reviewerLogin)) {
    reasons.push('reviewerLogin mismatch')
  }
  if (isBotOrModel(reviewerLogin)) {
    reasons.push(`reviewer ${reviewerLogin} appears automated; human reviewer required`)
  }
  if (claim?.draftedBy && norm(claim.draftedBy) === norm(reviewerLogin)) {
    reasons.push('self-review forbidden: draftedBy matches reviewerLogin')
  }
  if (!claim?.reviewedBy || !String(claim.reviewedBy).trim()) {
    reasons.push('missing claim.reviewedBy for reviewer identity verification')
  } else {
    const claimedReviewer = norm(claim.reviewedBy)
    const mappedName = options.reviewerMap?.[norm(reviewerLogin)]
    const payloadName = reviewPayload.user?.name
    const matchesIdentity =
      claimedReviewer === norm(reviewerLogin) ||
      (mappedName && claimedReviewer === norm(mappedName)) ||
      (payloadName && claimedReviewer === norm(payloadName))
    if (!matchesIdentity) {
      reasons.push(`claim.reviewedBy (${claim.reviewedBy}) is not mapped to GitHub login ${reviewerLogin}`)
    }
  }
  const submittedDate = typeof reviewPayload.submitted_at === 'string' ? reviewPayload.submitted_at.slice(0, 10) : ''
  if (!submittedDate || submittedDate !== receipt.reviewedAt) {
    reasons.push('submitted_at date does not match receipt.reviewedAt')
  }
  return { ok: reasons.length === 0, reasons }
}

/**
 * Creates a verifyReviewReceipt function backed by `gh api` (read-only).
 * Returns boolean strictly for compatibility with validateApprovedClaims options.
 */
export function fetchReviewWithGh(prNumber, reviewId) {
  const endpoint = `repos/${REPOSITORY}/pulls/${Number(prNumber)}/reviews/${Number(reviewId)}`
  const raw = execFileSync('gh', ['api', endpoint], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
  return JSON.parse(raw)
}

export function createGhReviewVerifier(fetcher = fetchReviewWithGh, options = {}) {
  return function verifyReviewReceipt(receipt, claim) {
    try {
      const payload = fetcher(receipt?.prNumber, receipt?.reviewId)
      return verifyGitHubReviewPayload(receipt, claim, payload, options).ok
    } catch {
      return false
    }
  }
}

export function parseAttestationArgs(argv) {
  const opts = {
    help: false,
    prNumber: null,
    reviewId: null,
    headSha: null,
    expectedHeadSha: undefined,
    reviewerLogin: null,
    reviewedAt: null,
    draftedBy: undefined,
    reviewedBy: undefined,
  }
  const take = (index, flag) => {
    const value = argv[index + 1]
    if (!value || value.startsWith('--')) throw new Error(`missing value for ${flag}`)
    return value
  }
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--help' || arg === '-h') opts.help = true
    else if (arg === '--pr') { opts.prNumber = Number(take(i, arg)); i += 1 }
    else if (arg === '--review') { opts.reviewId = Number(take(i, arg)); i += 1 }
    else if (arg === '--head') { opts.headSha = take(i, arg); i += 1 }
    else if (arg === '--expected-head') { opts.expectedHeadSha = take(i, arg); i += 1 }
    else if (arg === '--reviewer') { opts.reviewerLogin = take(i, arg); i += 1 }
    else if (arg === '--date') { opts.reviewedAt = take(i, arg); i += 1 }
    else if (arg === '--drafted-by') { opts.draftedBy = take(i, arg); i += 1 }
    else if (arg === '--reviewed-by') { opts.reviewedBy = take(i, arg); i += 1 }
    else throw new Error(`unknown flag: ${arg}`)
  }
  return opts
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const opts = parseAttestationArgs(process.argv.slice(2))
    if (opts.help) {
      console.log(
        'Usage: node scripts/verify-research-attestation.mjs --pr <number> --review <id> --head <40-hex-sha> --expected-head <40-hex-sha> --reviewer <login> --reviewed-by <name-or-login> --date <YYYY-MM-DD> [--drafted-by <login>]',
      )
      process.exit(0)
    }
    if (
      !opts.prNumber ||
      !opts.reviewId ||
      !opts.headSha ||
      !opts.expectedHeadSha ||
      !opts.reviewerLogin ||
      !opts.reviewedBy ||
      !opts.reviewedAt
    ) {
      throw new Error(
        'missing required flags (--pr, --review, --head, --expected-head, --reviewer, --reviewed-by, --date). Pass --help for usage.',
      )
    }
    const receipt = {
      repository: REPOSITORY,
      prNumber: opts.prNumber,
      reviewId: opts.reviewId,
      headSha: opts.headSha,
      reviewerLogin: opts.reviewerLogin,
      reviewedAt: opts.reviewedAt,
    }
    const claim = {
      ...(opts.draftedBy ? { draftedBy: opts.draftedBy } : {}),
      ...(opts.reviewedBy ? { reviewedBy: opts.reviewedBy } : {}),
    }
    const payload = fetchReviewWithGh(opts.prNumber, opts.reviewId)
    const result = verifyGitHubReviewPayload(receipt, claim, payload, {
      ...(opts.expectedHeadSha !== undefined ? { expectedHeadSha: opts.expectedHeadSha } : {}),
    })
    console.log(JSON.stringify(result, null, 2))
    process.exit(result.ok ? 0 : 1)
  } catch (err) {
    console.error(String(err?.message ?? err))
    process.exit(2)
  }
}
