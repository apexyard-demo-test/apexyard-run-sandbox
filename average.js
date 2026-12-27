/** Returns the average of a list of numbers. Returns null when the input is not a list, the list is empty, or a value is not a finite number. */
export function average(numbers) {
  if (!Array.isArray(numbers) || numbers.length === 0) return null;
  let total = 0;
  for (const value of numbers) {
    const x = Number(value);
    if (value === '' || !Number.isFinite(x)) return null;
    total += x;
  }
  const result = total / numbers.length;
  return Number.isFinite(result) ? result : null;
}
