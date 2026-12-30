import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sum } from './sum.js';

test('adds two numbers', () => {
  assert.equal(sum('2', '3'), 5);
});

test('refuses an input that is not a number', () => {
  assert.equal(sum('2', 'x'), null);
  assert.equal(sum('', '1'), null);
});

test('gives exact answers for decimals', () => {
  assert.equal(sum('0.1', '0.2'), 0.3);
});
