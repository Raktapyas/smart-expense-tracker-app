import { normalizeAmount, sanitizeAmount } from '@/lib/amount';

describe('sanitizeAmount', () => {
  it('keeps digits and one decimal point with at most two decimals', () => {
    expect(sanitizeAmount('1234')).toBe('1234');
    expect(sanitizeAmount('12.345')).toBe('12.34');
    expect(sanitizeAmount('1..2')).toBe('1.2');
    expect(sanitizeAmount('abc')).toBe('');
  });

  it('accepts a comma as the decimal separator', () => {
    expect(sanitizeAmount('12,5')).toBe('12.5');
  });

  it('only allows a minus sign when asked to', () => {
    expect(sanitizeAmount('-5.5')).toBe('5.5');
    expect(sanitizeAmount('-5.5', true)).toBe('-5.5');
  });
});

describe('normalizeAmount', () => {
  it('tidies half-typed numbers', () => {
    expect(normalizeAmount('5.')).toBe('5');
    expect(normalizeAmount('.5')).toBe('0.5');
    expect(normalizeAmount('-.5')).toBe('-0.5');
    expect(normalizeAmount('12.50')).toBe('12.50');
    expect(normalizeAmount('')).toBe('');
  });
});
