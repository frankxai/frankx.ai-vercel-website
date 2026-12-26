import test from 'node:test'
import assert from 'node:assert/strict'
import { createGhReviewVerifier, verifyGitHubReviewPayload } from '../verify-research-attestation.mjs'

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
  user: { login: 'frankriemer' },
  submitted_at: '2026-12-26T10:15:00Z',
}

test('passes when GitHub review matches exact SHA, APPROVED state, distinct human reviewer, and date', () => {
  const result = verifyGitHubReviewPayload(baseReceipt, baseClaim, validPayload)
  assert.equal(result.ok, true)
  assert.deepEqual(result.reasons, [])
})

test('fails closed on mismatched SHA, non-APPROVED state, self-review, bot login, or date drift', () => {
  assert.equal(verifyGitHubReviewPayload(baseReceipt, baseClaim, { ...validPayload, commit_id: 'b'.repeat(40) }).ok, false)
  assert.equal(verifyGitHubReviewPayload(baseReceipt, baseClaim, { ...validPayload, state: 'COMMENTED' }).ok, false)
  assert.equal(verifyGitHubReviewPayload(baseReceipt, { ...baseClaim, draftedBy: 'frankriemer' }, validPayload).ok, false)
  assert.equal(verifyGitHubReviewPayload({ ...baseReceipt, reviewerLogin: 'claude-bot' }, baseClaim, { ...validPayload, user: { login: 'claude-bot' } }).ok, false)
  assert.equal(verifyGitHubReviewPayload(baseReceipt, baseClaim, { ...validPayload, submitted_at: '2026-12-25T10:15:00Z' }).ok, false)
})

test('createGhReviewVerifier fails closed when fetcher throws or rejects', () => {
  const failing = createGhReviewVerifier(() => { throw new Error('network down') })
  assert.equal(failing(baseReceipt, baseClaim), false)
  const passing = createGhReviewVerifier(() => validPayload)
  assert.equal(passing(baseReceipt, baseClaim), true)
})
