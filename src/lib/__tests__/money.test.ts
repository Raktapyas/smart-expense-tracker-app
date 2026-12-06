import { formatMoney, fromCents, toCents } from '@/lib/money';

describe('formatMoney', () => {
  it('uses lakh and crore grouping', () => {
    expect(formatMoney('125000')).toBe('Rs 1,25,000.00');
    expect(formatMoney('12345678.9')).toBe('Rs 1,23,45,678.90');
    expect(formatMoney(999.5)).toBe('Rs 999.50');
    expect(formatMoney('1000')).toBe('Rs 1,000.00');
  });

  it('handles negatives, zero and missing values', () => {
    expect(formatMoney(-1500)).toBe('-Rs 1,500.00');
    expect(formatMoney(null)).toBe('Rs 0.00');
    expect(formatMoney(undefined)).toBe('Rs 0.00');
    expect(formatMoney('0')).toBe('Rs 0.00');
  });
});

describe('toCents and fromCents', () => {
  it('converts money strings to whole paisa without floating-point drift', () => {
    expect(toCents('1250.50')).toBe(125050);
    expect(toCents('0.07')).toBe(7);
    expect(toCents('5')).toBe(500);
    expect(toCents('-12.5')).toBe(-1250);
    expect(toCents('')).toBe(0);
    expect(toCents('0.1') + toCents('0.2')).toBe(toCents('0.3'));
  });

  it('converts whole paisa back to money strings', () => {
    expect(fromCents(125050)).toBe('1250.50');
    expect(fromCents(7)).toBe('0.07');
    expect(fromCents(-1250)).toBe('-12.50');
    expect(fromCents(0)).toBe('0.00');
  });

  it('round-trips', () => {
    for (const value of ['0.00', '0.01', '99.99', '1250.50', '999999999999.99']) {
      expect(fromCents(toCents(value))).toBe(value);
    }
  });
});
