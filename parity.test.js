import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { parityOfSum } from './parity.js';

test('even result', () => {
  assert.equal(parityOfSum('2', '4'), 'even');
});

test('odd result', () => {
  assert.equal(parityOfSum('2', '3'), 'odd');
});

test('negative whole numbers work the same way', () => {
  assert.equal(parityOfSum('-3', '-4'), 'odd');
  assert.equal(parityOfSum('-3', '-5'), 'even');
  assert.equal(parityOfSum('-3', '3'), 'even');
});

test('values like 2.0 count as whole', () => {
  assert.equal(parityOfSum('2.0', '3'), 'odd');
});

test('real decimals give no answer', () => {
  assert.equal(parityOfSum('1.5', '2'), null);
  assert.equal(parityOfSum('1.5', '1.5'), null);
});

test('bad or empty input gives no answer', () => {
  assert.equal(parityOfSum('x', '2'), null);
  assert.equal(parityOfSum('', '2'), null);
});

test('a sum too large to be exact gives no answer', () => {
  assert.equal(parityOfSum('9007199254740991', '2'), null);
});

// Fitness function: domain modules stay free of server, file and page concerns.
test('domain modules do not depend on infrastructure', async () => {
  for (const file of ['sum.js', 'subtract.js', 'divide.js', 'parity.js']) {
    const source = await readFile(new URL(`./${file}`, import.meta.url), 'utf8');
    const imports = [...source.matchAll(/^\s*import[^'"]*['"]([^'"]+)['"]/gm)].map((m) => m[1]);
    for (const spec of imports) {
      assert.ok(spec.startsWith('./') && !spec.includes('server'), `${file} imports ${spec}`);
    }
    assert.doesNotMatch(source, /\b(document|window|fetch|process)\b/, `${file} uses a runtime API`);
  }
});
