/** A tiny static server for the demo and local checks. */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const root = fs.realpathSync(path.resolve(process.argv[2] ?? '.'));
const port = Number(process.env.PORT ?? 4873);
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.css': 'text/css',
};
const csp = process.env.CSP;

http
  .createServer((req, res) => {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    } catch {
      return res.writeHead(400).end();
    }
    // a page on another site can point its own name at 127.0.0.1, so only answer to loopback names
    if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(req.headers.host ?? '')) return res.writeHead(403).end();
    let file = path.join(root, path.normalize(pathname));
    if (file !== root && !file.startsWith(root + path.sep)) return res.writeHead(403).end();
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) return res.writeHead(404).end('Not found');
    // never serve dot folders or files (.git, .env), and never follow a link out of the folder
    const inside = path.relative(root, fs.realpathSync(file));
    if (inside.startsWith('..') || path.isAbsolute(inside) || inside.split(path.sep).some((p) => p.startsWith('.')))
      return res.writeHead(403).end();
    res.writeHead(200, {
      'content-type': types[path.extname(file)] ?? 'application/octet-stream',
      ...(csp ? { 'content-security-policy': csp } : {}),
    });
    fs.createReadStream(file).pipe(res);
  })
  .listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}/${process.argv[2] ? '' : 'demo/'}`));
