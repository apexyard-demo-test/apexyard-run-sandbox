import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

// Fitness function: the calculation modules stay pure domain code and never import the web layer or I/O.
test('calculation modules have no imports', async () => {
  for (const name of ['sum', 'subtract', 'divide', 'multiply']) {
    const source = await readFile(new URL(`./${name}.js`, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /^\s*import\s/m, `${name}.js must not import anything`);
  }
});
