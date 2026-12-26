import { test } from 'node:test';
import assert from 'node:assert/strict';
import { multiply } from './multiply.js';

test('multiplies two numbers', () => {
  assert.equal(multiply('6', '7'), 42);
  assert.equal(multiply('-2', '3'), -6);
});

test('refuses an input that is not a number', () => {
  assert.equal(multiply('abc', '7'), null);
  assert.equal(multiply('', '1'), null);
});

test('refuses a product that is too large', () => {
  assert.equal(multiply('1e200', '1e200'), null);
});
