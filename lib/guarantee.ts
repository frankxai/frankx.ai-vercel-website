/** The refund request a buyer sends. Two facts from them, nothing to justify. */
export const REFUND_MAILTO =
  'mailto:frank@frankx.ai?subject=' +
  encodeURIComponent('Refund please') +
  '&body=' +
  encodeURIComponent('Please refund my order.\n\nProduct:\nEmail I bought it with:\n')
