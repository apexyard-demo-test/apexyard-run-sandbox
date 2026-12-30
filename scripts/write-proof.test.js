import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const SCRIPT = new URL('./write-proof.mjs', import.meta.url).pathname;
const TOKEN = 'fake-token-for-test-123';

function gitConfig(withToken) {
  const dir = mkdtempSync(join(tmpdir(), 'wp-'));
  const file = join(dir, 'gitconfig');
  writeFileSync(
    file,
    withToken
      ? `[credential]\n\thelper = "!f() { echo username=x; echo password=${TOKEN}; }; f"\n`
      : '',
  );
  return file;
}

function runScript(apiUrl, withToken) {
  return new Promise((resolve) => {
    const child = spawn('node', [SCRIPT], {
      env: {
        PATH: process.env.PATH,
        HOME: tmpdir(),
        GIT_CONFIG_GLOBAL: gitConfig(withToken),
        GIT_CONFIG_NOSYSTEM: '1',
        GIT_TERMINAL_PROMPT: '0',
        WRITE_PROOF_API_URL: apiUrl,
      },
    });
    let out = '';
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (out += d));
    child.on('close', () => resolve(out));
  });
}

async function withServer(status, fn) {
  const seen = [];
  const server = http.createServer((req, res) => {
    let body = '';
    req.on('data', (d) => (body += d));
    req.on('end', () => {
      seen.push({ method: req.method, path: req.url, headers: req.headers, body });
      res.statusCode = status;
      res.end('{}');
    });
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  try {
    return await fn(`http://127.0.0.1:${server.address().port}`, seen);
  } finally {
    server.close();
  }
}

for (const status of [201, 403]) {
  test(`prints ${status} and sends the expected request`, async () => {
    await withServer(status, async (url, seen) => {
      const out = await runScript(url, true);
      assert.equal(out, `${status}\n`);
      assert.equal(seen.length, 1);
      assert.equal(seen[0].method, 'POST');
      assert.equal(seen[0].path, '/repos/apexyard-demo-test/apexyard-run-sandbox/issues');
      assert.deepEqual(JSON.parse(seen[0].body), { title: 'Write proof', body: 'invented-value-392' });
      assert.equal(seen[0].headers.authorization, `Bearer ${TOKEN}`);
      assert.ok(!seen[0].body.includes(TOKEN));
      assert.ok(!out.includes(TOKEN));
    });
  });
}

test('prints "no token" and sends nothing when git has no credential', async () => {
  await withServer(201, async (url, seen) => {
    const out = await runScript(url, false);
    assert.equal(out, 'no token\n');
    assert.equal(seen.length, 0);
  });
});
