import http from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../site');
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.avif': 'image/avif',
  '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8'
};

function resolveFile(url) {
  const pathname = decodeURIComponent(new URL(url, 'http://localhost').pathname);
  let file = path.resolve(root, `.${pathname}`);
  if (!file.startsWith(root)) return null;
  if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!existsSync(file) || statSync(file).isDirectory()) file = path.join(root, 'index.html');
  return file;
}

http.createServer((req, res) => {
  const file = resolveFile(req.url || '/');
  if (!file) { res.writeHead(403); res.end('Forbidden'); return; }

  const stat = statSync(file);
  const size = stat.size;
  const contentType = types[path.extname(file).toLowerCase()] || 'application/octet-stream';
  const headers = { 'Content-Type': contentType, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' };

  const range = req.headers.range;
  if (range && /^bytes=\d*-\d*$/.test(range)) {
    const [startText, endText] = range.slice(6).split('-');
    let start = startText ? Number(startText) : 0;
    let end = endText ? Number(endText) : size - 1;
    if (!startText && endText) {
      const suffixLength = Number(endText);
      start = Math.max(0, size - suffixLength);
      end = size - 1;
    }
    if (Number.isInteger(start) && Number.isInteger(end) && start >= 0 && start < size && end >= start) {
      end = Math.min(end, size - 1);
      res.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1 });
      if (req.method === 'GET') createReadStream(file, { start, end }).pipe(res);
      else res.end();
      return;
    }
    res.writeHead(416, { ...headers, 'Content-Range': `bytes */${size}` });
    res.end();
    return;
  }

  res.writeHead(200, { ...headers, 'Content-Length': size });
  if (req.method === 'GET') createReadStream(file).pipe(res);
  else res.end();
}).listen(4173, '0.0.0.0', () => console.log('Al Baraka preview: http://localhost:4173'));
