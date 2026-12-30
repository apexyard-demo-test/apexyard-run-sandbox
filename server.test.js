import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

let child;
let base;

function freePort() {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once('error', reject);
    probe.listen(0, () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });
}

before(async () => {
  const port = await freePort();
  base = `http://localhost:${port}`;
  child = spawn(process.execPath, ['server.js'], {
    env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  await new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('exit', (code) => reject(new Error(`server exited with ${code}`)));
    child.stdout.once('data', resolve);
  });
});

after(() => {
  child.removeAllListeners('exit');
  child.kill();
});

async function get(path) {
  const response = await fetch(base + path);
  return { status: response.status, body: await response.json() };
}

test('GET /api/divide divides two numbers with status 200', async () => {
  assert.deepEqual(await get('/api/divide?a=10&b=4'), { status: 200, body: { result: 2.5 } });
});

test('GET /api/divide rounds to 2 decimal places', async () => {
  assert.deepEqual(await get('/api/divide?a=1&b=3'), { status: 200, body: { result: 0.33 } });
});

test('GET /api/divide by zero returns 400 with the message', async () => {
  for (const zero of ['0', '0.0', '-0']) {
    assert.deepEqual(await get(`/api/divide?a=5&b=${zero}`), {
      status: 400,
      body: { error: 'Cannot divide by zero' },
    });
  }
});

test('GET /api/divide with bad or empty input returns 400', async () => {
  const expected = { status: 400, body: { error: 'a and b must be numbers' } };
  assert.deepEqual(await get('/api/divide?a=x&b=2'), expected);
  assert.deepEqual(await get('/api/divide?a=&b=2'), expected);
  assert.deepEqual(await get('/api/divide?a=2'), expected);
});

test('GET /api/multiply multiplies two numbers with status 200', async () => {
  assert.deepEqual(await get('/api/multiply?a=6&b=7'), { status: 200, body: { result: 42 } });
});

test('GET /api/multiply with bad or empty input returns 400', async () => {
  const expected = { status: 400, body: { error: 'a and b must be numbers' } };
  assert.deepEqual(await get('/api/multiply?a=abc&b=7'), expected);
  assert.deepEqual(await get('/api/multiply?a=&b=7'), expected);
  assert.deepEqual(await get('/api/multiply?a=7'), expected);
});

test('GET /api/multiply with a product too large returns 400', async () => {
  assert.deepEqual(await get('/api/multiply?a=1e308&b=10'), {
    status: 400,
    body: { error: 'a and b must be numbers' },
  });
});

// Runs the inline page script against a stub document and the real server.
async function submitForm(formId, fields, resultId, a, b) {
  const html = await readFile(new URL('./index.html', import.meta.url), 'utf8');
  const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const elements = {
    [fields[0]]: { value: a },
    [fields[1]]: { value: b },
    [resultId]: { textContent: '' },
    'sum-form': { addEventListener() {} },
    'divide-form': { addEventListener() {} },
    'multiply-form': { addEventListener() {} },
  };
  let onSubmit;
  elements[formId] = {
    addEventListener(type, handler) {
      if (type === 'submit') onSubmit = handler;
    },
  };
  const context = {
    document: { getElementById: (id) => elements[id] },
    fetch: (path) => fetch(base + path),
    encodeURIComponent,
  };
  vm.runInNewContext(script, context);
  await onSubmit({ preventDefault() {} });
  return elements[resultId].textContent;
}

const submitDivideForm = (a, b) => submitForm('divide-form', ['da', 'db'], 'divide-result', a, b);
const submitMultiplyForm = (a, b) => submitForm('multiply-form', ['ma', 'mb'], 'multiply-result', a, b);

test('divide form shows the result', async () => {
  assert.equal(await submitDivideForm('10', '4'), 'Result: 2.5');
});

test('divide form shows the error for division by zero', async () => {
  assert.equal(await submitDivideForm('5', '0'), 'Cannot divide by zero');
});

test('divide form shows the error for bad input', async () => {
  assert.equal(await submitDivideForm('x', '2'), 'a and b must be numbers');
});

test('multiply form shows the product', async () => {
  assert.equal(await submitMultiplyForm('6', '7'), 'Result: 42');
});

test('multiply form shows the error for bad input', async () => {
  assert.equal(await submitMultiplyForm('abc', '7'), 'a and b must be numbers');
});
