import { test } from 'node:test';
import assert from 'node:assert/strict';
import { remainder } from './remainder.js';

test('gives the remainder of a division', () => {
  assert.equal(remainder('7', '3'), 1);
  assert.equal(remainder(7, 3), 1);
});

test('keeps the sign of the first number', () => {
  assert.equal(remainder(-7, 3), -1);
  assert.equal(remainder(7, -3), 1);
});

test('refuses a zero divisor', () => {
  assert.equal(remainder('7', '0'), null);
  assert.equal(remainder('7', '0.0'), null);
  assert.equal(remainder('7', '-0'), null);
});

test('refuses an input that is not a number', () => {
  assert.equal(remainder('2', 'x'), null);
  assert.equal(remainder('', '1'), null);
  assert.equal(remainder('1', ''), null);
});
