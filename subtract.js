import Big from 'big.js';

/** Subtracts b from a exactly. Returns null when an input is not a finite number. */
export function subtract(a, b) {
  const x = Number(a);
  const y = Number(b);
  if (a === '' || b === '' || !Number.isFinite(x) || !Number.isFinite(y)) return null;
  return Big(x).minus(Big(y)).toNumber();
}
