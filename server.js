// Runs the whole site on one machine: node server.js. Vercel does not use this file.
const http = require('http'), fs = require('fs'), path = require('path');
const { handler } = require('./lib/core'), conf = require('./vercel.json'), root = path.join(__dirname, 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
http.createServer((req, res) => {
  const p = req.url.split('?')[0];
  for (const h of conf.headers) if (h.source === '/(.*)' || h.source === p) for (const x of h.headers) res.setHeader(x.key, x.value);
  if (p.startsWith('/api') || conf.rewrites.some(x => x.source === p)) return handler(req, res);
  let f = path.join(root, path.normalize(p)); if (!path.extname(f)) f += '.html';
  if (!f.startsWith(root + path.sep) || !fs.existsSync(f)) { res.statusCode = 404; return res.end('Not found'); }
  res.setHeader('Content-Type', MIME[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(res);
}).listen(process.env.PORT || 3000, () => console.log('http://localhost:' + (process.env.PORT || 3000)));
