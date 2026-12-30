import Big from 'big.js';

/** Adds two finite numbers exactly. Returns null when an input is not a finite number. */
export function sum(a, b) {
  const x = Number(a);
  const y = Number(b);
  if (a === '' || b === '' || !Number.isFinite(x) || !Number.isFinite(y)) return null;
  return Big(x).plus(Big(y)).toNumber();
}
