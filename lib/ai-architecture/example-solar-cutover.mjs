/**
 * Synthetic Example Solar GmbH workshop-to-cutover validation pattern.
 * Zero-dependency, purely synthetic fixture matching Case Study 04.
 *
 * Uses integer minor units (cents), strict ISO-8601 calendar dates,
 * `.invalid` contact addresses, and provider-prefixed idempotency keys
 * (`<provider>:<site>:<orderId>`). No real customer data or statutory
 * tax/e-invoicing claims are asserted.
 */

const FORBIDDEN_TOKEN_PATTERNS = [
  /\bAER\s+GmbH\b/i,
  /\bPV[- ]Lager\b/i,
  /\bRIAL\b/,
  /\bFrank\s+Boughen\b/i,
  /\bSTELLAR\b/,
]

const VALID_LIFECYCLE_EVENTS = new Set([
  'order_created',
  'order_approved',
  'order_paid',
  'order_refunded',
  'order_cancelled',
])

const ALLOWED_SYNTHETIC_SOURCES = new Set(['synthetic-cutover-fixture'])

const IDEMPOTENCY_KEY_RE = /^[a-z0-9-]+:[a-z0-9-]+:[a-z0-9-]+$/

/**
 * Strictly validates an ISO-8601 calendar date (`YYYY-MM-DD`) and rejects
 * impossible rollover dates such as `2026-02-30`.
 */
export function isValidIsoDate(value) {
  if (typeof value !== 'string') return false
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (month < 1 || month > 12 || day < 1 || day > 31) return false
  const dt = new Date(Date.UTC(year, month - 1, day))
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  )
}

/**
 * Ensures monetary values are finite safe integers in minor units (cents).
 */
export function assertIntegerMinor(value, fieldName) {
  if (typeof value !== 'number' || !Number.isFinite(value) || !Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(`${fieldName} must be a non-negative integer minor unit (received ${String(value)})`)
  }
}

/**
 * Enforces synthetic privacy hygiene: `.invalid` email domains and zero
 * banned confidential tokens across the serialized payload.
 */
export function assertSyntheticPrivacy(payload) {
  const serialized = JSON.stringify(payload)
  for (const re of FORBIDDEN_TOKEN_PATTERNS) {
    if (re.test(serialized)) {
      throw new Error(`Synthetic privacy check failed: forbidden token matched ${re}`)
    }
  }
  const emails = serialized.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) ?? []
  for (const email of emails) {
    if (!email.toLowerCase().endsWith('.invalid')) {
      throw new Error(`Synthetic privacy check failed: non-.invalid contact address "${email}"`)
    }
  }
}

function assertCurrency(currency, fieldName) {
  if (typeof currency !== 'string' || !/^[A-Z]{3}$/.test(currency)) {
    throw new RangeError(`${fieldName} must be a 3-letter uppercase ISO currency code`)
  }
}

/**
 * Deterministic reconciliation across legacy invoices, target ERP openings,
 * and storefront lifecycle events.
 *
 * Returns `{ ok, checked, findings }` where each finding carries one of the
 * six blocking check codes documented in Case Study 04:
 *   - missing_odoo_opening
 *   - open_balance_mismatch
 *   - currency_mismatch
 *   - closed_invoice_reopened
 *   - replayed_shop_event
 *   - duplicate_order_approval
 */
export function reconcileSolarCutover(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new TypeError('Cutover payload must be an object')
  }

  assertSyntheticPrivacy(payload)

  if (typeof payload.source !== 'string' || !ALLOWED_SYNTHETIC_SOURCES.has(payload.source)) {
    throw new Error(`Unverified cutover source "${String(payload.source)}"`)
  }

  const { legacyInvoices, erpOpenings, shopEvents } = payload
  if (!Array.isArray(legacyInvoices) || !Array.isArray(erpOpenings) || !Array.isArray(shopEvents)) {
    throw new TypeError('legacyInvoices, erpOpenings, and shopEvents must all be arrays')
  }

  const findings = []
  const legacyById = new Map()
  for (const inv of legacyInvoices) {
    if (!isValidIsoDate(inv.issuedDate)) {
      throw new RangeError(`Invalid legacy invoice issuedDate "${String(inv.issuedDate)}" for ${inv.invoiceId}`)
    }
    assertIntegerMinor(inv.openMinor, `legacyInvoices[${inv.invoiceId}].openMinor`)
    assertCurrency(inv.currency, `legacyInvoices[${inv.invoiceId}].currency`)
    if (inv.status !== 'open' && inv.status !== 'closed') {
      throw new RangeError(`Invalid invoice status "${String(inv.status)}" for ${inv.invoiceId}`)
    }
    if (legacyById.has(inv.invoiceId)) {
      findings.push({
        code: 'duplicate_legacy_invoice',
        action: 'block_cutover',
        ref: inv.invoiceId,
        detail: `Duplicate legacy invoice ID ${inv.invoiceId}.`,
      })
      continue
    }
    legacyById.set(inv.invoiceId, inv)
  }

  const openingsByInvoice = new Map()
  for (const op of erpOpenings) {
    if (!isValidIsoDate(op.openingDate)) {
      throw new RangeError(`Invalid ERP opening openingDate "${String(op.openingDate)}" for ${op.invoiceId}`)
    }
    assertIntegerMinor(op.openMinor, `erpOpenings[${op.invoiceId}].openMinor`)
    assertCurrency(op.currency, `erpOpenings[${op.invoiceId}].currency`)
    const list = openingsByInvoice.get(op.invoiceId) ?? []
    if (list.length >= 1) {
      findings.push({
        code: 'duplicate_erp_opening',
        action: 'block_cutover',
        ref: op.invoiceId,
        detail: `Duplicate ERP opening entry for ${op.invoiceId}.`,
      })
    }
    list.push(op)
    openingsByInvoice.set(op.invoiceId, list)
  }

  // Checks 1-4: Legacy invoice vs target ERP opening reconciliation
  for (const [invoiceId, inv] of legacyById.entries()) {
    const openings = openingsByInvoice.get(invoiceId) ?? []
    if (inv.status === 'open') {
      if (openings.length === 0) {
        findings.push({
          code: 'missing_odoo_opening',
          action: 'block_cutover',
          ref: invoiceId,
          detail: `Open legacy invoice ${invoiceId} lacks a target ERP opening entry.`,
        })
        continue
      }
      for (const opening of openings) {
        if (opening.currency !== inv.currency) {
          findings.push({
            code: 'currency_mismatch',
            action: 'block_cutover',
            ref: invoiceId,
            detail: `Invoice ${invoiceId} currency ${inv.currency} does not match ERP opening currency ${opening.currency}.`,
          })
        }
        if (opening.openMinor !== inv.openMinor) {
          findings.push({
            code: 'open_balance_mismatch',
            action: 'block_cutover',
            ref: invoiceId,
            detail: `Invoice ${invoiceId} openMinor ${inv.openMinor} does not match ERP opening openMinor ${opening.openMinor}.`,
          })
        }
      }
    } else if (openings.length > 0) {
      findings.push({
        code: 'closed_invoice_reopened',
        action: 'block_cutover',
        ref: invoiceId,
        detail: `Closed legacy invoice ${invoiceId} was reopened in target ERP openings.`,
      })
    }
  }

  // Checks 5-6: Storefront event replay and duplicate approval guard
  const seenEventIds = new Set()
  const approvalsByOrderKey = new Map()
  for (const ev of shopEvents) {
    if (!isValidIsoDate(ev.eventDate)) {
      throw new RangeError(`Invalid shop event eventDate "${String(ev.eventDate)}" for ${ev.eventId}`)
    }
    if (!VALID_LIFECYCLE_EVENTS.has(ev.type)) {
      throw new RangeError(`Unknown shop event type "${String(ev.type)}" for ${ev.eventId}`)
    }
    if (!IDEMPOTENCY_KEY_RE.test(ev.orderKey)) {
      throw new RangeError(`orderKey must use <provider>:<site>:<orderId> format (received "${String(ev.orderKey)}")`)
    }
    assertIntegerMinor(ev.totalMinor, `shopEvents[${ev.eventId}].totalMinor`)
    assertCurrency(ev.currency, `shopEvents[${ev.eventId}].currency`)

    if (seenEventIds.has(ev.eventId)) {
      findings.push({
        code: 'replayed_shop_event',
        action: 'reject_replay',
        ref: ev.eventId,
        detail: `Duplicate storefront eventId ${ev.eventId} rejected.`,
      })
      continue
    }
    seenEventIds.add(ev.eventId)

    if (ev.type === 'order_approved') {
      const prior = approvalsByOrderKey.get(ev.orderKey)
      if (prior && (prior.totalMinor !== ev.totalMinor || prior.currency !== ev.currency)) {
        findings.push({
          code: 'duplicate_order_approval',
          action: 'block_and_escalate',
          ref: ev.orderKey,
          detail: `Conflicting order_approved for ${ev.orderKey}: prior ${prior.totalMinor} ${prior.currency} vs ${ev.totalMinor} ${ev.currency}.`,
        })
      } else if (!prior) {
        approvalsByOrderKey.set(ev.orderKey, ev)
      }
    }
  }

  return {
    ok: findings.length === 0,
    checked: {
      legacyInvoices: legacyInvoices.length,
      erpOpenings: erpOpenings.length,
      shopEvents: shopEvents.length,
    },
    findings,
  }
}

export const EXAMPLE_SOLAR_FIXTURE = Object.freeze({
  source: 'synthetic-cutover-fixture',
  tenant: 'Example Solar GmbH',
  contactEmail: 'ops@example-solar.invalid',
  legacyInvoices: [
    {
      invoiceId: 'INV-DEMO-1001',
      status: 'open',
      issuedDate: '2026-12-01',
      currency: 'EUR',
      openMinor: 425000,
      contactEmail: 'billing@example-solar.invalid',
    },
    {
      invoiceId: 'INV-DEMO-1002',
      status: 'closed',
      issuedDate: '2026-11-15',
      currency: 'EUR',
      openMinor: 0,
      contactEmail: 'billing@example-solar.invalid',
    },
  ],
  erpOpenings: [
    {
      invoiceId: 'INV-DEMO-1001',
      openingDate: '2026-12-27',
      currency: 'EUR',
      openMinor: 425000,
    },
  ],
  shopEvents: [
    {
      eventId: 'evt-demo-01',
      orderKey: 'shopify:demo-site:demo-order',
      type: 'order_approved',
      eventDate: '2026-12-20',
      currency: 'EUR',
      totalMinor: 199500,
    },
    {
      eventId: 'evt-demo-02',
      orderKey: 'shopify:demo-site:demo-order',
      type: 'order_paid',
      eventDate: '2026-12-21',
      currency: 'EUR',
      totalMinor: 199500,
    },
    {
      eventId: 'evt-demo-03',
      orderKey: 'shopify:demo-site:demo-order',
      type: 'order_refunded',
      eventDate: '2026-12-22',
      currency: 'EUR',
      totalMinor: 199500,
    },
  ],
})
