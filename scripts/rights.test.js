import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { checkRights } from './rights.mjs';

const script = fileURLToPath(new URL('./rights.mjs', import.meta.url));
const SECRET = 'fake-secret-token-123';

async function withServer(status, fn) {
  const seen = [];
  const server = http.createServer((req, res) => {
    seen.push(req.method);
    res.statusCode = status;
    res.end('{}');
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    return await fn(`http://127.0.0.1:${server.address().port}`, seen);
  } finally {
    server.close();
  }
}

function runScript(env) {
  return new Promise((resolve) => {
    import('node:child_process').then(({ execFile }) =>
      execFile('node', [script], { env: { PATH: process.env.PATH, ...env } }, (err, stdout, stderr) =>
        resolve({ code: err ? err.code : 0, stdout, stderr })));
  });
}

test('check succeeds: prints one status line, no secret, one GET', async () => {
  await withServer(200, async (base, seen) => {
    const r = await runScript({ RIGHTS_TOKEN: SECRET, RIGHTS_BASE_URL: base, RIGHTS_REPO: 'o/r' });
    assert.equal(r.stdout, 'status 200\n');
    assert.ok(!r.stdout.includes(SECRET) && !r.stderr.includes(SECRET));
    assert.deepEqual(seen, ['GET']);
  });
});

test('check is refused: prints the refusal status and finishes normally', async () => {
  await withServer(403, async (base) => {
    const r = await runScript({ RIGHTS_TOKEN: SECRET, RIGHTS_BASE_URL: base, RIGHTS_REPO: 'o/r' });
    assert.equal(r.code, 0);
    assert.equal(r.stdout, 'status 403\n');
  });
});

test('no key available: prints no token and makes no call', async () => {
  let called = false;
  const out = await checkRights({
    baseUrl: 'http://127.0.0.1:1', repo: 'o/r', token: '',
    fetchFn: async () => { called = true; return { status: 200 }; },
  });
  assert.equal(out, 'no token');
  assert.equal(called, false);
});

test('fitness: the rights script never writes the token to output', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(script, 'utf8');
  assert.ok(!/console\.\w+\([^)]*token/i.test(src.replace(/token: readToken\(\)/g, '')));
  assert.ok(!/method:\s*'(POST|PUT|PATCH|DELETE)'/.test(src));
});
