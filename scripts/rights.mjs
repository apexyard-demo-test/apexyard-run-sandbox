// Rights check: one read-only call to GitHub; prints one line (a status or "no token").
// The token is never printed or stored.
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export function readToken(env = process.env) {
  if (env.RIGHTS_TOKEN) return env.RIGHTS_TOKEN;
  try {
    const out = execFileSync('git', ['credential', 'fill'], {
      input: 'protocol=https\nhost=github.com\n\n',
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'ignore'],
      timeout: 10000,
    });
    const line = out.split('\n').find((l) => l.startsWith('password='));
    return line ? line.slice('password='.length) : '';
  } catch {
    return '';
  }
}

// Returns the one line to print. Never includes the token.
export async function checkRights({ baseUrl, repo, token, fetchFn = fetch }) {
  if (!token) return 'no token';
  try {
    const res = await fetchFn(`${baseUrl}/repos/${repo}`, {
      method: 'GET',
      headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json' },
    });
    return `status ${res.status}`;
  } catch {
    return 'no answer';
  }
}

async function main() {
  const baseUrl = process.env.RIGHTS_BASE_URL || 'https://api.github.com';
  const repo = process.env.RIGHTS_REPO || 'apexyard-demo-test/apexyard-run-sandbox';
  console.log(await checkRights({ baseUrl, repo, token: readToken() }));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
