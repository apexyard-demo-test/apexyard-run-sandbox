/** Multiplies a by b. Returns null when an input, or the product, is not a finite number. */
export function multiply(a, b) {
  const x = Number(a);
  const y = Number(b);
  if (a === '' || b === '' || !Number.isFinite(x) || !Number.isFinite(y)) return null;
  const product = x * y;
  return Number.isFinite(product) ? product : null;
}
