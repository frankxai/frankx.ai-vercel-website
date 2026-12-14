// Standard text prices in tenths of a dollar per million tokens, checked 2026-12-14.
// https://developers.openai.com/api/docs/models/gpt-6.3-astra
export function quote({fresh, read=0, write30=0, write12=0, output, fast=false}) {
  const tokens = [fresh, read, write30, write12, output];
  if (!tokens.every(n => Number.isSafeInteger(n) && n >= 0) || typeof fast !== 'boolean')
    throw new TypeError('Expected nonnegative whole tokens and a boolean fast flag');
  const input = fresh + read + write30 + write12;
  if (input > 922000 || output > 128000 || input + output > 1050000)
    throw new RangeError('Outside documented token limits');
  const rates = input > 272000 ? [160,8,200,400,600] : [80,4,100,200,400];
  return tokens.reduce((sum,n,i) => sum + n*rates[i],0) * (fast ? 2 : 1) / 1e7;
}

export function summarize(attempts) {
  let total = 0, accepted = 0
  for (const { request, usable } of attempts) {
    if (typeof usable !== 'boolean') throw new TypeError('Grade each attempt first')
    // Keep individual tenths of a microdollar until the final division.
    total += Math.round(quote(request) * 1e7)
    if (!Number.isSafeInteger(total)) throw new RangeError('Total exceeds safe precision')
    if (usable) accepted++
  }
  return { accepted, usd: total / 1e7, perAccepted: accepted ? total / 1e7 / accepted : null }
}
