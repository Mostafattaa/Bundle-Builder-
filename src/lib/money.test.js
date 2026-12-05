import { discountPercent, formatMoney, formatPrice } from './money';

describe('money', () => {
  it('formats cents as dollars', () => {
    expect(formatMoney(18789)).toBe('$187.89');
  });

  it('shows FREE at zero and /mo for monthly billing', () => {
    expect(formatPrice(0)).toBe('FREE');
    expect(formatPrice(999, 'monthly')).toBe('$9.99/mo');
  });

  it('derives the badges shown in the design', () => {
    expect(discountPercent(3598, 2798)).toBe(22);
    expect(discountPercent(8998, 6998)).toBe(22);
  });

  it('does not lose a percent to floating-point error', () => {
    expect(discountPercent(1000, 710)).toBe(29);
  });

  it('returns 0 when there is no real discount', () => {
    expect(discountPercent(undefined, 999)).toBe(0);
    expect(discountPercent(999, 999)).toBe(0);
  });
});
