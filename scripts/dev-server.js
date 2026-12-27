// Local development server with SPA rewrite so /{nama-tamu} URLs serve index.html
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 8080;
const HOST = '127.0.0.1';
const ROOT = path.resolve(__dirname, '../public');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.webm': 'audio/webm',
  '.mp3': 'audio/mpeg',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};

const ASSET_PREFIXES = ['/css/', '/js/', '/images/', '/music/'];
const ASSET_FILES = new Set(['/favicon.ico', '/site.webmanifest']);

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  let decodedPath = urlPath;
  try {
    decodedPath = decodeURIComponent(urlPath);
  } catch {
    // keep raw path
  }

  const safePath = path.normalize(decodedPath).replace(/^(\.\.(\/|\\|$))+/, '');
  const filePath = path.join(ROOT, safePath === '/' ? 'index.html' : safePath);

  const isAssetRequest =
    ASSET_PREFIXES.some((prefix) => decodedPath.startsWith(prefix)) || ASSET_FILES.has(decodedPath);

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
    return;
  }

  if (isAssetRequest || decodedPath.startsWith('/api/')) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }

  // Rewrite any guest path like /Budi-Santoso or /Budi-dan-Keluarga/ to index.html
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  fs.createReadStream(path.join(ROOT, 'index.html')).pipe(res);
});

server.listen(PORT, HOST, () => {
  console.log(`Wedding invitation server running at http://${HOST}:${PORT}/`);
});
