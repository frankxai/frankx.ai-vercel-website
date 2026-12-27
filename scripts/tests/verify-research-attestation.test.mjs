import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createGhReviewVerifier, parseAttestationArgs, verifyGitHubReviewPayload } from '../verify-research-attestation.mjs'

const SCRIPT_PATH = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'verify-research-attestation.mjs')

const baseReceipt = {
  repository: 'frankxai/frankx.ai-vercel-website',
  prNumber: 901,
  reviewId: 445566,
  headSha: 'a'.repeat(40),
  reviewerLogin: 'frankriemer',
  reviewedAt: '2026-12-26',
}

const baseClaim = { draftedBy: 'other-author', reviewedBy: 'Frank Riemer', reviewedAt: '2026-12-26' }

const validPayload = {
  id: 445566,
  state: 'APPROVED',
  commit_id: 'a'.repeat(40),
  user: { login: 'frankriemer', name: 'Frank Riemer' },
  submitted_at: '2026-12-26T10:15:00Z',
}

test('passes when GitHub review matches exact SHA, expectedHeadSha, APPROVED state, mapped human reviewer, and date', () => {
  const result = verifyGitHubReviewPayload(baseReceipt, baseClaim, validPayload, {
    expectedHeadSha: 'a'.repeat(40),
    reviewerMap: { frankriemer: 'Frank Riemer' },
  })
  assert.equal(result.ok, true)
  assert.deepEqual(result.reasons, [])
})

test('fails closed on missing expectedHeadSha, missing reviewedBy, mismatched SHA, expectedHeadSha drift, unmapped reviewedBy, non-APPROVED state, self-review, bot login, or date drift', () => {
  const opts = { expectedHeadSha: 'a'.repeat(40), reviewerMap: { frankriemer: 'Frank Riemer' } }
  assert.equal(verifyGitHubReviewPayload(baseReceipt, baseClaim, validPayload).ok, false)
  assert.equal(verifyGitHubReviewPayload(baseReceipt, { draftedBy: 'other-author' }, validPayload, opts).ok, false)
  assert.equal(verifyGitHubReviewPayload(baseReceipt, baseClaim, { ...validPayload, commit_id: 'b'.repeat(40) }, opts).ok, false)
  assert.equal(verifyGitHubReviewPayload(baseReceipt, baseClaim, validPayload, { expectedHeadSha: 'c'.repeat(40) }).ok, false)
  assert.equal(
    verifyGitHubReviewPayload(baseReceipt, { ...baseClaim, reviewedBy: 'Unmapped Person' }, { ...validPayload, user: { login: 'frankriemer' } }, opts).ok,
    false,
  )
  assert.equal(verifyGitHubReviewPayload(baseReceipt, baseClaim, { ...validPayload, state: 'COMMENTED' }, opts).ok, false)
  assert.equal(verifyGitHubReviewPayload(baseReceipt, { ...baseClaim, draftedBy: 'frankriemer' }, validPayload, opts).ok, false)
  assert.equal(verifyGitHubReviewPayload({ ...baseReceipt, reviewerLogin: 'claude-bot' }, baseClaim, { ...validPayload, user: { login: 'claude-bot', name: 'claude-bot' } }, opts).ok, false)
  assert.equal(verifyGitHubReviewPayload(baseReceipt, baseClaim, { ...validPayload, submitted_at: '2026-12-25T10:15:00Z' }, opts).ok, false)
})

test('createGhReviewVerifier fails closed when fetcher throws or rejects', () => {
  const failing = createGhReviewVerifier(() => { throw new Error('network down') }, { expectedHeadSha: 'a'.repeat(40) })
  assert.equal(failing(baseReceipt, baseClaim), false)
  const passing = createGhReviewVerifier(() => validPayload, { expectedHeadSha: 'a'.repeat(40) })
  assert.equal(passing(baseReceipt, baseClaim), true)
})

test('parseAttestationArgs parses all CLI flags and --help exits 0 while unknown or incomplete flags exit 2', () => {
  const parsed = parseAttestationArgs([
    '--pr', '901',
    '--review', '445566',
    '--head', 'a'.repeat(40),
    '--expected-head', 'a'.repeat(40),
    '--reviewer', 'frankriemer',
    '--date', '2026-12-26',
    '--drafted-by', 'other-author',
    '--reviewed-by', 'Frank Riemer',
  ])
  assert.equal(parsed.prNumber, 901)
  assert.equal(parsed.reviewId, 445566)
  assert.equal(parsed.expectedHeadSha, 'a'.repeat(40))
  assert.throws(() => parseAttestationArgs(['--bogus']), /unknown flag/)

  const helpOut = execFileSync(process.execPath, [SCRIPT_PATH, '--help'], { encoding: 'utf8' })
  assert.match(helpOut, /--expected-head/)
  assert.match(helpOut, /--reviewed-by/)
  assert.throws(() => execFileSync(process.execPath, [SCRIPT_PATH, '--bogus'], { stdio: 'pipe' }), (err) => err.status === 2)
  assert.throws(
    () => execFileSync(process.execPath, [SCRIPT_PATH, '--pr', '901', '--review', '445566', '--head', 'a'.repeat(40), '--reviewer', 'frankriemer', '--date', '2026-12-26'], { stdio: 'pipe' }),
    (err) => err.status === 2,
  )
})
