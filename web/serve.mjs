// Tiny static server for local testing: node web/serve.mjs [port]  (serves web/index.html directly, no build needed)
import http from 'http';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const here = dirname(fileURLToPath(import.meta.url));
const port = +process.argv[2] || 5200;
http.createServer((q, r) => {
  try {
    if (q.url.startsWith('/icon-192.png')) {
      r.writeHead(200, { 'Content-Type': 'image/png' });
      return r.end(readFileSync(join(here, '..', 'app', 'assets', 'icon-192.png')));
    }
    r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    r.end(readFileSync(join(here, 'index.html')));
  } catch (e) { r.writeHead(500); r.end(String(e)); }
}).listen(port, () => console.log('HindavaDharma on http://localhost:' + port));
