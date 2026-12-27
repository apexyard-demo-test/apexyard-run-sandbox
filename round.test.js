import { test } from 'node:test';
import assert from 'node:assert/strict';
import { round } from './round.js';

test('rounds 2.345 to 1 decimal place', () => {
  assert.equal(round(2.345, 1), 2.3);
  assert.equal(round('2.345', '1'), 2.3);
});

test('works for 0 and 6 decimal places', () => {
  assert.equal(round(2.6, 0), 3);
  assert.equal(round(0.30000000000000004, 0), 0);
  assert.equal(round(1.23456789, 6), 1.234568);
});

test('rounds negative numbers', () => {
  assert.equal(round(-2.345, 1), -2.3);
  assert.equal(round(-2.6, 0), -3);
});

test('refuses an input that is not a number', () => {
  assert.equal(round('x', 2), null);
  assert.equal(round('', 2), null);
  assert.equal(round(2.5, 'x'), null);
  assert.equal(round(2.5, ''), null);
  assert.equal(round(Infinity, 2), null);
});

test('refuses decimal places outside 0 to 6 or not whole', () => {
  assert.equal(round(2.345, -1), null);
  assert.equal(round(2.345, 7), null);
  assert.equal(round(2.345, 1.5), null);
});
