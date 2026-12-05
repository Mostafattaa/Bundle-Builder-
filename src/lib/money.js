// All prices in the catalog are integer cents, so totals never pick up
// floating-point errors (0.1 + 0.2 !== 0.3). Formatting happens only at the edge.

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function formatMoney(cents) {
  return usd.format(cents / 100);
}

/** "$9.99", "$9.99/mo" for monthly billing, or "FREE" when the price is zero. */
export function formatPrice(cents, billing) {
  if (cents === 0) return 'FREE';
  return billing === 'monthly' ? `${formatMoney(cents)}/mo` : formatMoney(cents);
}

/** Whole-number discount, rounded down so we never over-promise ("Save 22%"). */
export function discountPercent(compareAtCents, priceCents) {
  if (!compareAtCents || compareAtCents <= priceCents) return 0;
  // Multiply before dividing: (290 / 1000) * 100 is 28.999… in floating point.
  return Math.floor(((compareAtCents - priceCents) * 100) / compareAtCents);
}
