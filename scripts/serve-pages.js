#!/usr/bin/env node
'use strict';

/*
 * Локальный сервер для проверки статической сборки из docs/ так же, как на GitHub Pages:
 * сайт доступен по адресу http://localhost:4180/zooglazov/
 *
 * Запуск: node scripts/serve-pages.js [порт]
 */

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..', 'docs');
const PORT = Number(process.argv[2] || process.env.PORT || 4180);
const BASE = '/zooglazov';
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml; charset=utf-8', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8'
};

const server = http.createServer((req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch (err) { res.writeHead(400); res.end('Bad request'); return; }
  if (pathname === '/' || pathname === '/zooglazov') { res.writeHead(302, { Location: BASE + '/' }); res.end(); return; }
  if (!pathname.startsWith(BASE + '/')) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Not found'); return; }
  let rel = pathname.slice(BASE.length).replace(/^\/+/, '');
  if (!rel) rel = 'index.html';
  const filePath = path.resolve(ROOT, rel);
  if (!filePath.startsWith(path.resolve(ROOT) + path.sep)) { res.writeHead(403); res.end('Forbidden'); return; }
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      // как GitHub Pages: отдаём 404.html
      fs.readFile(path.join(ROOT, '404.html'), (e2, buf) => {
        if (e2) { res.writeHead(404); res.end('Not found'); return; }
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end(buf);
      });
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Статическая сборка: http://localhost:${PORT}${BASE}/`);
  console.log(`Админ-панель:      http://localhost:${PORT}${BASE}/admin.html  (демо-пароль bunny-demo)`);
});
