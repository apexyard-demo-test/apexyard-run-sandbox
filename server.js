import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { sum } from './sum.js';
import { subtract } from './subtract.js';
import { divide } from './divide.js';
import { multiply } from './multiply.js';

const port = Number(process.env.PORT ?? 3000);

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  if (req.method === 'GET' && url.pathname === '/api/sum') {
    const result = sum(url.searchParams.get('a') ?? '', url.searchParams.get('b') ?? '');
    res.writeHead(result === null ? 400 : 200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(result === null ? { error: 'a and b must be numbers' } : { result }));
    return;
  }
  if (req.method === 'GET' && url.pathname === '/api/subtract') {
    const result = subtract(url.searchParams.get('a') ?? '', url.searchParams.get('b') ?? '');
    res.writeHead(result === null ? 400 : 200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(result === null ? { error: 'a and b must be numbers' } : { result }));
    return;
  }
  if (req.method === 'GET' && url.pathname === '/api/divide') {
    const outcome = divide(url.searchParams.get('a') ?? '', url.searchParams.get('b') ?? '');
    res.writeHead('error' in outcome ? 400 : 200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(outcome));
    return;
  }
  if (req.method === 'GET' && url.pathname === '/api/multiply') {
    const result = multiply(url.searchParams.get('a') ?? '', url.searchParams.get('b') ?? '');
    res.writeHead(result === null ? 400 : 200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(result === null ? { error: 'a and b must be numbers' } : { result }));
    return;
  }
  if (req.method === 'GET' && url.pathname === '/') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(await readFile(new URL('./index.html', import.meta.url)));
    return;
  }
  res.writeHead(404, { 'content-type': 'text/plain' });
  res.end('Not found');
});

server.listen(port, () => console.log(`Listening on http://localhost:${port}`));
