/** Returns what is left after dividing a by b (sign follows a). Returns null when an input is not a finite number or b is zero. */
export function remainder(a, b) {
  const x = Number(a);
  const y = Number(b);
  if (a === '' || b === '' || !Number.isFinite(x) || !Number.isFinite(y)) return null;
  if (y === 0) return null;
  return x % y;
}
