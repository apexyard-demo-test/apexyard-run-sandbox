/** Subtracts b from a. Returns null when an input is not a finite number. */
export function subtract(a, b) {
  const x = Number(a);
  const y = Number(b);
  if (a === '' || b === '' || !Number.isFinite(x) || !Number.isFinite(y)) return null;
  return x - y;
}
