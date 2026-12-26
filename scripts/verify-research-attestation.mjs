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
 * Returns { ok: boolean, reasons: string[] } — fails closed on every mismatch.
 */
export function verifyGitHubReviewPayload(receipt, claim, reviewPayload) {
  const reasons = []
  if (!receipt || typeof receipt !== 'object') return { ok: false, reasons: ['missing reviewReceipt'] }
  if (receipt.repository !== REPOSITORY) reasons.push(`unexpected repository: ${receipt.repository}`)
  if (!/^[0-9a-f]{40}$/.test(receipt.headSha ?? '')) reasons.push('invalid headSha format')
  if (!Number.isSafeInteger(receipt.prNumber) || receipt.prNumber < 1) reasons.push('invalid prNumber')
  if (!Number.isSafeInteger(receipt.reviewId) || receipt.reviewId < 1) reasons.push('invalid reviewId')

  if (!reviewPayload || typeof reviewPayload !== 'object') {
    return { ok: false, reasons: [...reasons, 'missing GitHub review payload'] }
  }
  if (reviewPayload.id !== receipt.reviewId) reasons.push('reviewId mismatch')
  if (reviewPayload.state !== 'APPROVED') reasons.push(`review state is ${reviewPayload.state}, expected APPROVED`)
  if (reviewPayload.commit_id !== receipt.headSha) reasons.push('reviewed commit_id does not match receipt.headSha')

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

export function createGhReviewVerifier(fetcher = fetchReviewWithGh) {
  return function verifyReviewReceipt(receipt, claim) {
    try {
      const payload = fetcher(receipt?.prNumber, receipt?.reviewId)
      return verifyGitHubReviewPayload(receipt, claim, payload).ok
    } catch {
      return false
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--help')) {
    console.log('Usage: node scripts/verify-research-attestation.mjs --pr <number> --review <id> --head <40-hex-sha> --reviewer <login> --date <YYYY-MM-DD>')
    process.exit(0)
  }
  console.error('Pass --help for usage. This utility is read-only and does not modify approved-claims.json.')
  process.exit(2)
}
