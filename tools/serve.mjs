// A tiny static server for local play and the browser check: node tools/serve.mjs [port]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.woff2': 'font/woff2', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.txt': 'text/plain' };
export const ROOT = path.resolve(new URL('..', import.meta.url).pathname);

// csp: an optional Content-Security-Policy header, to check the game under a strict host's rules.
export function serve(port = 0, root = ROOT, { csp = null } = {}) {
  const server = http.createServer((req, res) => {
    let p = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!p.startsWith(root)) { res.writeHead(403).end(); return; }
    if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
    if (!fs.existsSync(p)) { res.writeHead(404).end('not found'); return; }
    res.writeHead(200, { ...(csp ? { 'content-security-policy': csp } : {}), 'content-type': TYPES[path.extname(p)] || (path.basename(p) === 'LICENSE' ? 'text/plain' : 'application/octet-stream'), 'cache-control': 'no-store' });
    fs.createReadStream(p).pipe(res);
  });
  return new Promise(resolve => server.listen(port, '127.0.0.1', () => resolve(server)));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const s = await serve(Number(process.argv[2] || 8080));
  console.log(`Wilt Your Way to Wealth: http://localhost:${s.address().port}/`);
}
