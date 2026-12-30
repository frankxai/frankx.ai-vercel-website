/**
 * The paid step after the free architecture review.
 *
 * `checkoutUrl` stays null until a test order has been paid, delivered and opened. While it is
 * null, no page and no email mentions the Field Guide or its price.
 */
export const FIELD_GUIDE: { name: string; price: string; checkoutUrl: string | null } = {
  name: 'Agentic Architecture Field Guide',
  price: '€79',
  checkoutUrl: null,
}
