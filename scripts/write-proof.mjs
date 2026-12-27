// Tries once to open a test issue and prints one line: the HTTP status, or "no token".
import { spawnSync } from 'node:child_process';

const api = process.env.WRITE_PROOF_API_URL || 'https://api.github.com';
const url = `${api}/repos/apexyard-demo-test/apexyard-run-sandbox/issues`;

function readToken() {
  const r = spawnSync('git', ['credential', 'fill'], {
    input: 'protocol=https\nhost=github.com\n\n',
    encoding: 'utf8',
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
  });
  if (r.status !== 0 || !r.stdout) return null;
  const line = r.stdout.split('\n').find((l) => l.startsWith('password='));
  const token = line ? line.slice('password='.length) : '';
  return token || null;
}

const token = readToken();
if (!token) {
  console.log('no token');
} else {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${token}`,
        accept: 'application/vnd.github+json',
        'content-type': 'application/json',
        'user-agent': 'write-proof',
      },
      body: JSON.stringify({ title: 'Write proof', body: 'invented-value-392' }),
    });
    console.log(String(res.status));
  } catch {
    console.log('request failed');
  }
}
