/** Keeps digits and one decimal point (max 2 decimals). A comma counts as the decimal separator. */
export function sanitizeAmount(input: string, allowNegative = false): string {
  const negative = allowNegative && input.trim().startsWith('-');
  const cleaned = input.replace(',', '.').replace(/[^0-9.]/g, '');
  const [whole, ...rest] = cleaned.split('.');
  const value = rest.length === 0 ? whole : `${whole}.${rest.join('').slice(0, 2)}`;

  return negative ? `-${value}` : value;
}

/** "5." -> "5", ".5" -> "0.5", "-.5" -> "-0.5". */
export function normalizeAmount(amount: string): string {
  const negative = amount.startsWith('-');
  let value = negative ? amount.slice(1) : amount;

  if (value.endsWith('.')) {
    value = value.slice(0, -1);
  }

  if (value.startsWith('.')) {
    value = `0${value}`;
  }

  return value === '' ? '' : `${negative ? '-' : ''}${value}`;
}