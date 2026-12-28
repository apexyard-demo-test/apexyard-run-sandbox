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

// Runs the inline page script against a stub document and the real server.
async function submitDivideForm(a, b) {
  const html = await readFile(new URL('./index.html', import.meta.url), 'utf8');
  const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const elements = {
    da: { value: a },
    db: { value: b },
    'divide-result': { textContent: '' },
    'sum-form': { addEventListener() {} },
    'copy-button': { addEventListener() {} },
  };
  let onSubmit;
  elements['divide-form'] = {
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
  return elements['divide-result'].textContent;
}

test('divide form shows the result', async () => {
  assert.equal(await submitDivideForm('10', '4'), 'Result: 2.5');
});

test('divide form shows the error for division by zero', async () => {
  assert.equal(await submitDivideForm('5', '0'), 'Cannot divide by zero');
});

test('divide form shows the error for bad input', async () => {
  assert.equal(await submitDivideForm('x', '2'), 'a and b must be numbers');
});

// Runs the page script with a stub clipboard and timers; submits the sum form.
async function setupSumPage(a, b) {
  const html = await readFile(new URL('./index.html', import.meta.url), 'utf8');
  const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const elements = {
    a: { value: a },
    b: { value: b },
    result: { textContent: '' },
    'copy-button': { hidden: true, textContent: 'Copy' },
  };
  const handlers = {};
  elements['sum-form'] = { addEventListener: (type, fn) => { handlers.submit = fn; } };
  elements['divide-form'] = { addEventListener() {} };
  elements['copy-button'].addEventListener = (type, fn) => { handlers.click = fn; };
  const copied = [];
  const timers = [];
  const context = {
    document: { getElementById: (id) => elements[id] },
    fetch: (path) => fetch(base + path),
    encodeURIComponent,
    navigator: { clipboard: { writeText: async (text) => { copied.push(text); } } },
    setTimeout: (fn) => { timers.push(fn); return timers.length; },
    clearTimeout() {},
  };
  vm.runInNewContext(script, context);
  return { elements, handlers, copied, timers };
}

test('sum form shows the Copy button after a result', async () => {
  const page = await setupSumPage('2', '3');
  assert.equal(page.elements['copy-button'].hidden, true);
  await page.handlers.submit({ preventDefault() {} });
  assert.equal(page.elements['copy-button'].hidden, false);
});

test('Copy puts only the number on the clipboard and shows Copied, then Copy again', async () => {
  const page = await setupSumPage('2', '3');
  await page.handlers.submit({ preventDefault() {} });
  await page.handlers.click();
  assert.deepEqual(page.copied, ['5']);
  assert.equal(page.elements['copy-button'].textContent, 'Copied');
  page.timers[0]();
  assert.equal(page.elements['copy-button'].textContent, 'Copy');
});

test('sum form hides the Copy button for an error result', async () => {
  const page = await setupSumPage('x', '3');
  await page.handlers.submit({ preventDefault() {} });
  assert.equal(page.elements['copy-button'].hidden, true);
  await page.handlers.click();
  assert.deepEqual(page.copied, []);
});

test('the Copy button is a real button reachable by keyboard', async () => {
  const html = await readFile(new URL('./index.html', import.meta.url), 'utf8');
  assert.match(html, /<button type="button" id="copy-button" hidden>Copy<\/button>/);
  assert.doesNotMatch(html, /id="copy-button"[^>]*tabindex="-1"/);
});

test('the divide form has no Copy button', async () => {
  const html = await readFile(new URL('./index.html', import.meta.url), 'utf8');
  assert.equal(html.match(/id="copy-button"/g).length, 1);
  assert.ok(html.indexOf('id="copy-button"') < html.indexOf('id="divide-form"'));
});
