#!/usr/bin/env node
'use strict';

/*
 * Сборка статической демо-версии для GitHub Pages в каталог docs/.
 * Публичный сайт и админ-панель работают под путём /zooglazov/ (hash-маршрутизация),
 * запросы /api/* перехватывает static-api.js и хранит контент в textdb.online.
 *
 * Запуск: node scripts/build-pages.js
 */

const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const defaults = require('../shared/defaults.js');
const M = require('../shared/model.js');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'docs');
const BASE = '/zooglazov';
const SITE_URL = String(process.env.PAGES_URL || 'https://prismacat-ui.github.io/zooglazov').replace(/\/+$/, '');

function esc(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

async function copyDir(src, dest) {
  await fsp.mkdir(dest, { recursive: true });
  for (const entry of await fsp.readdir(src, { withFileTypes: true })) {
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isDirectory()) await copyDir(from, to);
    else await fsp.copyFile(from, to);
  }
}

function replaceAllOrThrow(text, from, to, label) {
  if (!text.includes(from)) throw new Error(`Шаблон сборки не найден: ${label} (${from.slice(0, 60)})`);
  return text.split(from).join(to);
}

function rewriteAppJs(source) {
  let t = source;
  // ссылки на панель управления
  t = replaceAllOrThrow(t, 'href="/admin"', `href="${BASE}/admin.html"`, 'app: admin link');
  // внутренние маршруты -> hash-ссылки
  t = t.split('href="/"').join('href="#/"');
  t = t.split('href="/animals').join('href="#/animals');
  t = t.split('href="/pick').join('href="#/pick');
  t = t.split('href="/stores').join('href="#/stores');
  // ассеты и favicon
  t = t.split('"/assets/').join(`"${BASE}/assets/`).split("'/assets/").join(`'${BASE}/assets/`);
  t = t.split('"/favicon.svg"').join(`"${BASE}/favicon.svg"`).split("'/favicon.svg'").join(`'${BASE}/favicon.svg'`);
  const leftovers = t.match(/href="\/(?!\/)(?!zooglazov\/)[^"#]*"/g) || [];
  if (leftovers.length) throw new Error('app.js: остались root-абсолютные ссылки: ' + leftovers.slice(0, 5).join(', '));
  return t;
}

function rewriteAdminJs(source) {
  let t = source;
  t = t.split('href="/"').join(`href="${BASE}/"`);
  t = t.split('href="/animals').join(`href="${BASE}/#/animals`);
  t = replaceAllOrThrow(t, "openSite.href = '/animals/' + d.slug;", `openSite.href = '${BASE}/#/animals/' + d.slug;`, 'admin: openSite');
  t = t.split('"/assets/').join(`"${BASE}/assets/`).split("'/assets/").join(`'${BASE}/assets/`);
  t = t.split('"/favicon.svg"').join(`"${BASE}/favicon.svg"`).split("'/favicon.svg'").join(`'${BASE}/favicon.svg'`);
  t = replaceAllOrThrow(t, "'Демо-пароль · смените в .env'", "'Демо-режим · GitHub Pages'", 'admin: demo label');
  t = replaceAllOrThrow(t, 'Пароль задаётся в файле <code>.env</code> на сервере. Сессия действует 12 часов.', 'Демо-режим GitHub Pages: пароль <code>bunny-demo</code>, изменения публикуются для всех посетителей.', 'admin: login note');
  t = replaceAllOrThrow(t, 'const maxSide = 1400;', 'const maxSide = 1100;', 'admin: image max side');
  t = replaceAllOrThrow(t, "'image/webp', 0.85", "'image/webp', 0.8", 'admin: image quality');
  return t;
}

function prefixHtmlAssets(html) {
  return html
    .split('href="/assets/').join(`href="${BASE}/assets/`)
    .split('src="/assets/').join(`src="${BASE}/assets/`)
    .split('href="/favicon.svg"').join(`href="${BASE}/favicon.svg"`)
    .split('src="/favicon.svg"').join(`src="${BASE}/favicon.svg"`);
}

function staticScripts() {
  return [
    `  <script src="${BASE}/assets/js/static-config.js"></script>`,
    `  <script src="${BASE}/assets/js/model.js"></script>`,
    `  <script src="${BASE}/assets/js/static-api.js"></script>`
  ].join('\n');
}

function injectBefore(html, needle, addition) {
  const idx = html.indexOf(needle);
  if (idx < 0) throw new Error('Не найден якорь для вставки: ' + needle);
  return html.slice(0, idx) + addition + '\n' + html.slice(idx);
}

async function main() {
  await fsp.rm(OUT, { recursive: true, force: true });
  await fsp.mkdir(OUT, { recursive: true });

  // 1. Ассеты
  await copyDir(path.join(ROOT, 'assets'), path.join(OUT, 'assets'));
  await fsp.mkdir(path.join(OUT, 'assets', 'js'), { recursive: true });
  await fsp.copyFile(path.join(ROOT, 'shared', 'model.js'), path.join(OUT, 'assets', 'js', 'model.js'));
  await fsp.copyFile(path.join(ROOT, 'static', 'static-api.js'), path.join(OUT, 'assets', 'js', 'static-api.js'));
  await fsp.copyFile(path.join(ROOT, 'static', 'static-config.js'), path.join(OUT, 'assets', 'js', 'static-config.js'));
  await fsp.writeFile(path.join(OUT, 'assets', 'js', 'app.js'), rewriteAppJs(await fsp.readFile(path.join(ROOT, 'assets', 'js', 'app.js'), 'utf8')), 'utf8');
  await fsp.writeFile(path.join(OUT, 'assets', 'js', 'admin.js'), rewriteAdminJs(await fsp.readFile(path.join(ROOT, 'assets', 'js', 'admin.js'), 'utf8')), 'utf8');
  await fsp.copyFile(path.join(ROOT, 'favicon.svg'), path.join(OUT, 'favicon.svg'));

  // 2. Контент с префиксом /zooglazov у картинок
  const content = M.normalizeContent(defaults(), { strict: true });
  content.version = 1;
  content.updatedAt = new Date().toISOString();
  for (const a of content.animals) {
    if (a.image && a.image.startsWith('/assets/')) a.image = BASE + a.image;
    a.gallery = (a.gallery || []).map((g) => (g.startsWith('/assets/') ? BASE + g : g));
  }
  await fsp.mkdir(path.join(OUT, 'data'), { recursive: true });
  await fsp.writeFile(path.join(OUT, 'data', 'content.json'), JSON.stringify(content, null, 2), 'utf8');

  // 3. index.html
  const stamp = Date.now().toString(36);
  const versionAssets = (html) => html
    .replace(new RegExp(`href="${BASE}/assets/fonts/fonts\\.css"`, 'g'), `href="${BASE}/assets/fonts/fonts.css?v=${stamp}"`)
    .replace(new RegExp(`href="${BASE}/assets/css/site\\.css"`, 'g'), `href="${BASE}/assets/css/site.css?v=${stamp}"`)
    .replace(new RegExp(`src="${BASE}/assets/js/static-config\\.js"`, 'g'), `src="${BASE}/assets/js/static-config.js?v=${stamp}"`)
    .replace(new RegExp(`src="${BASE}/assets/js/model\\.js"`, 'g'), `src="${BASE}/assets/js/model.js?v=${stamp}"`)
    .replace(new RegExp(`src="${BASE}/assets/js/static-api\\.js"`, 'g'), `src="${BASE}/assets/js/static-api.js?v=${stamp}"`)
    .replace(new RegExp(`src="${BASE}/assets/js/app\\.js"`, 'g'), `src="${BASE}/assets/js/app.js?v=${stamp}"`)
    .replace(new RegExp(`src="${BASE}/assets/js/admin\\.js"`, 'g'), `src="${BASE}/assets/js/admin.js?v=${stamp}"`);

  const title = 'Братец Кролик — всё о животных';
  const description = content.settings.seoDescription || content.settings.heroText || '';
  let index = await fsp.readFile(path.join(ROOT, 'index.html'), 'utf8');
  index = prefixHtmlAssets(index)
    .replace(/__PAGE_TITLE__/g, () => esc(title))
    .replace(/__PAGE_DESCRIPTION__/g, () => esc(description))
    .replace(/__PAGE_URL__/g, () => esc(SITE_URL + '/'))
    .replace(/__OG_IMAGE__/g, () => esc(SITE_URL + '/assets/img/hero-rabbit.webp'))
    .replace(/__OG_TYPE__/g, () => 'website')
    .replace(/__SITE_NAME__/g, () => esc(content.settings.brandName || 'Братец Кролик'));
  index = injectBefore(index, `  <script src="${BASE}/assets/js/app.js" defer></script>`, staticScripts());
  if (/__[A-Z_]+__/.test(index)) throw new Error('В index.html остались незаполненные плейсхолдеры');
  if (index.includes('href="/assets/') || index.includes('src="/assets/')) throw new Error('В index.html остались ссылки без префикса');
  await fsp.writeFile(path.join(OUT, 'index.html'), versionAssets(index), 'utf8');

  // 404.html: редирект старых/прямых путей в hash-маршруты и /admin -> admin.html
  const redirectScript = `  <script>
    (function () {
      var p = location.pathname;
      if (/\\/admin\\/?$/.test(p)) { location.replace('${BASE}/admin.html' + location.hash); return; }
      var rest = p.replace(/^\\${BASE}\\/?/, '');
      if (rest && !/\\.[a-z0-9]+$/i.test(rest)) location.replace('${BASE}/#/' + rest.replace(/^\\/+/, '') + location.search);
    })();
  </script>`;
  const notFound = injectBefore(versionAssets(index), `  <script src="${BASE}/assets/js/static-config.js`, redirectScript);
  await fsp.writeFile(path.join(OUT, '404.html'), notFound, 'utf8');

  // 4. admin.html
  let admin = await fsp.readFile(path.join(ROOT, 'admin.html'), 'utf8');
  admin = prefixHtmlAssets(admin);
  admin = injectBefore(admin, `  <script src="${BASE}/assets/js/admin.js" defer></script>`, staticScripts());
  if (admin.includes('href="/assets/') || admin.includes('src="/assets/')) throw new Error('В admin.html остались ссылки без префикса');
  await fsp.writeFile(path.join(OUT, 'admin.html'), versionAssets(admin), 'utf8');

  // 5. Служебные файлы
  await fsp.writeFile(path.join(OUT, '.nojekyll'), '', 'utf8');
  await fsp.writeFile(path.join(OUT, 'robots.txt'), ['User-agent: *', 'Allow: /', `Sitemap: ${SITE_URL}/sitemap.xml`, ''].join('\n'), 'utf8');
  await fsp.writeFile(path.join(OUT, 'sitemap.xml'), ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', '  <url>', `    <loc>${esc(SITE_URL)}/</loc>`, '    <changefreq>weekly</changefreq>', '    <priority>1.0</priority>', '  </url>', '</urlset>', ''].join('\n'), 'utf8');

  let files = 0, bytes = 0;
  (function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(p);
      else { files += 1; bytes += fs.statSync(p).size; }
    }
  })(OUT);
  console.log(`Статическая сборка готова: ${OUT}`);
  console.log(`Файлов: ${files}, размер: ${(bytes / 1024 / 1024).toFixed(2)} МБ, адрес: ${SITE_URL}/`);
}

main().catch((err) => { console.error(err); process.exitCode = 1; });
