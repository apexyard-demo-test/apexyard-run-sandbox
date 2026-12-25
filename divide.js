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
  const rounded = Math.round((x / y + Number.EPSILON) * 100) / 100;
  return { result: rounded === 0 ? 0 : rounded };
}
