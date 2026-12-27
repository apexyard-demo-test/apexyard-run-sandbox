/**
 * Rounds value to a number of decimal places (a whole number from 0 to 6).
 * Returns null when an input is not a finite number or places is out of range.
 */
export function round(value, places) {
  const x = Number(value);
  const p = Number(places);
  if (value === '' || places === '' || !Number.isFinite(x) || !Number.isFinite(p)) return null;
  if (!Number.isInteger(p) || p < 0 || p > 6) return null;
  const factor = 10 ** p;
  return Math.round(x * factor) / factor;
}
