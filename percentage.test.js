import { test } from 'node:test';
import assert from 'node:assert/strict';
import { percentage } from './percentage.js';

test('gives a percent of a total', () => {
  assert.equal(percentage(15, 80), 12);
  assert.equal(percentage('15', '80'), 12);
});

test('a total of 0 gives 0', () => {
  assert.equal(percentage(15, 0), 0);
});

test('refuses an input that is not a number', () => {
  assert.equal(percentage('x', 80), null);
  assert.equal(percentage(15, 'x'), null);
});

test('refuses an empty input', () => {
  assert.equal(percentage('', 80), null);
  assert.equal(percentage(15, ''), null);
});
