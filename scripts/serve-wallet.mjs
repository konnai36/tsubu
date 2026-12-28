import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, build } from './build.mjs';
build();
const files = new Map([
  ['/', ['deploy.html', 'text/html; charset=utf-8']],
  ['/index.html', ['deploy.html', 'text/html; charset=utf-8']],
  ['/deploy.js', ['deploy.js', 'text/javascript; charset=utf-8']],
  ['/wallet.js', ['wallet.js', 'text/javascript; charset=utf-8']],
  ['/tsubu-bytecode.js', ['tsubu-bytecode.js', 'text/javascript; charset=utf-8']],
]);
http.createServer((req, res) => {
  const entry = files.get(new URL(req.url, 'http://localhost').pathname);
  if (!entry || req.method !== 'GET') { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': entry[1], 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store', 'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'" });
  res.end(fs.readFileSync(path.join(ROOT, 'docs', entry[0])));
}).listen(8787, '127.0.0.1', () => console.log('TSUBU wallet deploy: http://127.0.0.1:8787 (loopback only)'));
