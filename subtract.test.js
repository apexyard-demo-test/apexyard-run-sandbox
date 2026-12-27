import { test } from 'node:test';
import assert from 'node:assert/strict';
import { subtract } from './subtract.js';

test('subtracts two numbers', () => {
  assert.equal(subtract('5', '3'), 2);
  assert.equal(subtract('3', '5'), -2);
});

test('refuses an input that is not a number', () => {
  assert.equal(subtract('2', 'x'), null);
  assert.equal(subtract('', '1'), null);
});

test('gives exact answers for decimals', () => {
  assert.equal(subtract('0.3', '0.1'), 0.2);
});
