// Info-Uddokta: শুধু ফাইল সার্ভ করার সার্ভার (Render-এর জন্য)
const http = require('http'), fs = require('fs'), path = require('path');
const PORT = process.env.PORT || 3000;
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
const BLOCK = new Set(['server.js', 'package.json', 'package-lock.json']);

http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  let p;
  try { p = decodeURIComponent(req.url.split('?')[0]); } catch (e) { res.writeHead(400); return res.end(); }
  if (p === '/') p = '/index.html';
  const name = p.slice(1), ext = path.extname(name).toLowerCase();
  if (!/^[A-Za-z0-9._-]+$/.test(name) || name.startsWith('.') || BLOCK.has(name) || !MIME[ext]) { res.writeHead(404); return res.end('Not found'); }
  const f = path.join(__dirname, name);
  fs.stat(f, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[ext], 'Cache-Control': /\.(jpg|png|webp|svg|ico)$/.test(ext) ? 'public, max-age=86400' : 'no-cache', 'X-Content-Type-Options': 'nosniff' });
    fs.createReadStream(f).pipe(res);
  });
}).listen(PORT, () => console.log('Running on ' + PORT));
