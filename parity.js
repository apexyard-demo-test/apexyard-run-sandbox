/**
 * Says whether the sum of two inputs is "even" or "odd".
 * Returns null when either input is not a whole number (2.0 counts as whole),
 * or when the sum is too large to be exact.
 */
export function parityOfSum(a, b) {
  if (a === '' || b === '') return null;
  const x = Number(a);
  const y = Number(b);
  if (!Number.isInteger(x) || !Number.isInteger(y)) return null;
  const total = x + y;
  if (!Number.isSafeInteger(total)) return null;
  return total % 2 === 0 ? 'even' : 'odd';
}
