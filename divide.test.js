import { test } from 'node:test';
import assert from 'node:assert/strict';
import { divide } from './divide.js';

test('divides two numbers', () => {
  assert.deepEqual(divide('10', '4'), { result: 2.5 });
  assert.deepEqual(divide('-9', '3'), { result: -3 });
});

test('rounds to at most 2 decimal places', () => {
  assert.deepEqual(divide('1', '3'), { result: 0.33 });
  assert.deepEqual(divide('2', '3'), { result: 0.67 });
  assert.deepEqual(divide('1.005', '1'), { result: 1.01 });
});

test('refuses division by zero, including zero-like input', () => {
  for (const zero of ['0', '0.0', '-0']) {
    assert.deepEqual(divide('5', zero), { error: 'Cannot divide by zero' });
  }
});

test('refuses an input that is not a number', () => {
  assert.deepEqual(divide('x', '2'), { error: 'a and b must be numbers' });
  assert.deepEqual(divide('2', 'x'), { error: 'a and b must be numbers' });
  assert.deepEqual(divide('', '2'), { error: 'a and b must be numbers' });
  assert.deepEqual(divide('2', ''), { error: 'a and b must be numbers' });
});

test('does not overflow when the quotient is very large', () => {
  assert.deepEqual(divide('1e307', '1'), { result: 1e307 });
  assert.deepEqual(divide('1e308', '0.1'), { error: 'a and b must be numbers' });
});

test('gives exact answers for decimals', () => {
  assert.deepEqual(divide('0.3', '0.1'), { result: 3 });
  assert.deepEqual(divide('1.005', '1'), { result: 1.01 });
});
