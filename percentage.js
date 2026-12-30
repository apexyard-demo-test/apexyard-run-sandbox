/** Returns `part` percent of `total`. Returns null when an input is not a finite number. */
export function percentage(part, total) {
  const x = Number(part);
  const y = Number(total);
  if (part === '' || total === '' || !Number.isFinite(x) || !Number.isFinite(y)) return null;
  return (x * y) / 100;
}
