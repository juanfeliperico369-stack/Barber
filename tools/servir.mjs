// Servidor local para mirar la app: node tools/servir.mjs [carpeta] [puerto]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const R = path.resolve(process.argv[2] || path.join(import.meta.dirname, '../web')), P = +process.argv[3] || 8080;
const T = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', wasm: 'application/wasm', webmanifest: 'application/manifest+json', woff2: 'font/woff2' };
http.createServer((q, r) => { const f = path.join(R, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f !== R && !f.startsWith(R + path.sep)) { r.writeHead(403); return r.end(); }
  const g = fs.existsSync(f) && fs.statSync(f).isDirectory() ? path.join(f, 'index.html') : f; if (!fs.existsSync(g)) { r.writeHead(404); return r.end(); }
  r.setHeader('content-type', T[g.split('.').pop()] || 'application/octet-stream'); fs.createReadStream(g).pipe(r); }).listen(P, '127.0.0.1', () => console.log(`http://localhost:${P}`));
