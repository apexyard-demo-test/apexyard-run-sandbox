import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, copyFileSync, mkdirSync, writeFileSync, existsSync, readFileSync, chmodSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const script = new URL('./ensure-deps.mjs', import.meta.url).pathname;
const skip = process.platform === 'win32';

function setup(withPackage) {
  const dir = mkdtempSync(join(tmpdir(), 'ensure-deps-'));
  copyFileSync(script, join(dir, 'ensure-deps.mjs'));
  const bin = join(dir, 'bin');
  mkdirSync(bin);
  // A fake npm that records each call instead of installing.
  writeFileSync(join(bin, 'npm'), `#!/bin/sh\necho "$@" >> "${join(dir, 'npm-calls.txt')}"\n`);
  chmodSync(join(bin, 'npm'), 0o755);
  if (withPackage) {
    mkdirSync(join(dir, 'node_modules', 'big.js'), { recursive: true });
    writeFileSync(join(dir, 'node_modules', 'big.js', 'package.json'), '{}');
  }
  return { dir, bin };
}

function run({ dir, bin }) {
  return spawnSync(process.execPath, [join(dir, 'ensure-deps.mjs')], {
    cwd: dir,
    env: { ...process.env, PATH: `${bin}:${process.env.PATH}` },
  });
}

test('runs npm ci when big.js is missing', { skip }, () => {
  const s = setup(false);
  try {
    assert.equal(run(s).status, 0);
    assert.equal(readFileSync(join(s.dir, 'npm-calls.txt'), 'utf8').trim(), 'ci');
  } finally {
    rmSync(s.dir, { recursive: true, force: true });
  }
});

test('installs nothing when big.js is already there', { skip }, () => {
  const s = setup(true);
  try {
    assert.equal(run(s).status, 0);
    assert.equal(existsSync(join(s.dir, 'npm-calls.txt')), false);
  } finally {
    rmSync(s.dir, { recursive: true, force: true });
  }
});
