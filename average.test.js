import { test } from 'node:test';
import assert from 'node:assert/strict';
import { average } from './average.js';

test('averages a list of numbers', () => {
  assert.equal(average([2, 4, 6]), 4);
  assert.equal(average(['1', '2']), 1.5);
  assert.equal(average([5]), 5);
});

test('refuses an empty list', () => {
  assert.equal(average([]), null);
});

test('refuses a value that is not a number', () => {
  assert.equal(average([2, 'x']), null);
  assert.equal(average([2, '']), null);
  assert.equal(average([2, Infinity]), null);
});

test('refuses an input that is not a list', () => {
  assert.equal(average(undefined), null);
  assert.equal(average(5), null);
  assert.equal(average('2,4'), null);
});
