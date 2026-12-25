/**
 * Divides a by b and rounds to at most 2 decimal places.
 * Returns { result } on success, or { error } when an input is not a finite
 * number or b is zero (also '0.0' and '-0').
 */
export function divide(a, b) {
  const x = Number(a);
  const y = Number(b);
  if (a === '' || b === '' || !Number.isFinite(x) || !Number.isFinite(y)) {
    return { error: 'a and b must be numbers' };
  }
  if (y === 0) return { error: 'Cannot divide by zero' };
  const q = x / y;
  if (!Number.isFinite(q)) return { error: 'a and b must be numbers' };
  // Above 2^52 every double is a whole number, so rounding is a no-op and
  // multiplying by 100 could overflow to Infinity.
  if (Math.abs(q) >= 2 ** 52) return { result: q };
  const rounded = Math.round((q + Number.EPSILON) * 100) / 100;
  return { result: rounded === 0 ? 0 : rounded };
}
