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

// Loads the page script against stubs and returns the stubs and reset handlers.
async function loadPage() {
  const html = await readFile(new URL('./index.html', import.meta.url), 'utf8');
  const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const focused = [];
  const elements = {};
  const resets = {};
  for (const id of ['a', 'b', 'da', 'db']) {
    elements[id] = { value: '5', focus: () => focused.push(id) };
  }
  elements.result = { textContent: 'Result: 10' };
  elements['divide-result'] = { textContent: 'Cannot divide by zero' };
  for (const id of ['sum-form', 'divide-form']) {
    elements[id] = {
      addEventListener(type, handler) {
        if (type === 'reset') resets[id] = handler;
      },
    };
  }
  vm.runInNewContext(script, {
    document: { getElementById: (id) => elements[id] },
    fetch,
    encodeURIComponent,
  });
  return { elements, resets, focused };
}

test('page has a Clear reset button in both forms, after the main button', async () => {
  const html = await readFile(new URL('./index.html', import.meta.url), 'utf8');
  for (const [form, main] of [['sum-form', 'Add'], ['divide-form', 'Divide']]) {
    const body = html.match(new RegExp(`<form id="${form}">([\\s\\S]*?)</form>`))[1];
    assert.match(
      body,
      new RegExp(`<button type="submit">${main}</button>\\s*<button type="reset">Clear</button>`),
    );
  }
});

test('clearing the add form empties its result and leaves the divide result', async () => {
  const { elements, resets, focused } = await loadPage();
  resets['sum-form']();
  assert.equal(elements.result.textContent, '');
  assert.equal(elements['divide-result'].textContent, 'Cannot divide by zero');
  assert.deepEqual(focused, ['a']);
});

test('clearing the divide form empties its result and leaves the add result', async () => {
  const { elements, resets, focused } = await loadPage();
  resets['divide-form']();
  assert.equal(elements['divide-result'].textContent, '');
  assert.equal(elements.result.textContent, 'Result: 10');
  assert.deepEqual(focused, ['da']);
});
