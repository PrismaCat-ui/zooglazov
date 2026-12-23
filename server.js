#!/usr/bin/env node
'use strict';

const http = require('node:http');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const defaults = require('./shared/defaults.js');
const M = require('./shared/model.js');

/* ---------- окружение (.env) ---------- */
function loadEnvFile() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  let text = '';
  try { text = fs.readFileSync(envPath, 'utf8'); } catch (err) { return; }
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    if (process.env[match[1]] == null) process.env[match[1]] = value;
  }
}
loadEnvFile();

const ROOT = __dirname;
const DEFAULT_PASSWORD = 'bunny-demo';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const JSON_BODY_LIMIT = 64 * 1024;
const CONTENT_BODY_LIMIT = 5 * 1024 * 1024;
const UPLOAD_BODY_LIMIT = 12 * 1024 * 1024;
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

const CSP = [
  "default-src 'self'",
  "img-src 'self' data: blob: https:",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self'",
  "font-src 'self'",
  "connect-src 'self'",
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'"
].join('; ');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8'
};

class HttpError extends Error {
  constructor(status, message, field) {
    super(message);
    this.status = status;
    this.field = field || null;
  }
}

function securityHeaders(extra) {
  return Object.assign({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Content-Security-Policy': CSP
  }, extra || {});
}

function escapeHtml(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function sendJson(res, status, data, extraHeaders) {
  const body = JSON.stringify(data);
  res.writeHead(status, securityHeaders(Object.assign({
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store'
  }, extraHeaders || {})));
  res.end(body);
}

function sendText(req, res, status, text, extraHeaders) {
  const body = String(text);
  res.writeHead(status, securityHeaders(Object.assign({
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store'
  }, extraHeaders || {})));
  res.end(req.method === 'HEAD' ? undefined : body);
}

function sendHtml(req, res, html, status, extraHeaders) {
  res.writeHead(status, securityHeaders(Object.assign({
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Length': Buffer.byteLength(html),
    'Cache-Control': 'no-store'
  }, extraHeaders || {})));
  res.end(req.method === 'HEAD' ? undefined : html);
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) {
    crypto.timingSafeEqual(bufB, bufB);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function readBody(req, limitBytes, expectJson) {
  return new Promise((resolve, reject) => {
    if (expectJson) {
      const contentType = String(req.headers['content-type'] || '').toLowerCase();
      if (!contentType.includes('application/json')) {
        reject(new HttpError(415, 'Ожидается JSON'));
        req.resume();
        return;
      }
    }
    const declared = Number(req.headers['content-length'] || 0);
    if (declared && declared > limitBytes) {
      reject(new HttpError(413, 'Слишком большой запрос'));
      req.resume();
      return;
    }
    const chunks = [];
    let size = 0;
    let tooLarge = false;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limitBytes) { tooLarge = true; chunks.length = 0; return; }
      if (!tooLarge) chunks.push(chunk);
    });
    req.on('end', () => {
      if (tooLarge) { reject(new HttpError(413, 'Слишком большой запрос')); return; }
      if (!expectJson) { resolve(Buffer.concat(chunks)); return; }
      if (!chunks.length) { resolve({}); return; }
      let parsed;
      try { parsed = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch (err) { reject(new HttpError(400, 'Некорректный JSON')); return; }
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) { reject(new HttpError(400, 'Некорректный формат запроса')); return; }
      resolve(parsed);
    });
    req.on('error', () => reject(new HttpError(400, 'Не удалось прочитать запрос')));
  });
}

/* ---------- конфигурация ---------- */
function resolveConfig(overrides) {
  const o = overrides || {};
  const pick = (key, envKey, fallback) => {
    if (o[key] !== undefined) return o[key];
    const env = envKey ? process.env[envKey] : undefined;
    if (env !== undefined && env !== '') return env;
    return fallback;
  };
  const adminPassword = String(pick('adminPassword', 'ADMIN_PASSWORD', DEFAULT_PASSWORD));
  const usingDefaultPassword = o.adminPassword === undefined && !process.env.ADMIN_PASSWORD;
  return {
    root: ROOT,
    dataDir: path.resolve(String(pick('dataDir', 'ZOOGLAZOV_DATA_DIR', path.join(ROOT, 'data')))),
    port: Number(pick('port', 'PORT', 3000)) || 3000,
    host: String(pick('host', 'HOST', '0.0.0.0')),
    adminPassword,
    usingDefaultPassword,
    trustProxy: o.trustProxy !== undefined ? Boolean(o.trustProxy) : process.env.TRUST_PROXY === '1',
    siteUrl: String(pick('siteUrl', 'SITE_URL', '')).replace(/\/+$/, ''),
    log: o.log !== undefined ? Boolean(o.log) : !o.quiet
  };
}

/* ---------- приложение ---------- */
function createApp(overrides) {
  const config = resolveConfig(overrides);
  const state = {
    content: null,
    sessions: new Map(),
    rateBuckets: new Map(),
    uploadsDir: path.join(config.dataDir, 'uploads'),
    contentFile: path.join(config.dataDir, 'content.json'),
    saveChain: Promise.resolve(),
    indexTemplate: null,
    adminTemplate: null
  };

  function log(...args) {
    if (config.log) console.log(...args);
  }

  /* ----- хранилище ----- */
  async function writeJsonAtomic(file, data) {
    const payload = JSON.stringify(data, null, 2);
    const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
    try {
      await fsp.writeFile(tmp, payload, 'utf8');
      await fsp.rename(tmp, file);
    } catch (err) {
      await fsp.writeFile(file, payload, 'utf8');
      try { await fsp.unlink(tmp); } catch (e) { /* ignore */ }
    }
  }

  async function init() {
    await fsp.mkdir(config.dataDir, { recursive: true });
    await fsp.mkdir(state.uploadsDir, { recursive: true });

    let loaded = null;
    try {
      const raw = await fsp.readFile(state.contentFile, 'utf8');
      const parsed = JSON.parse(raw);
      loaded = M.normalizeContent(parsed, { strict: false });
      if (Number.isInteger(parsed.version) && parsed.version > 0) loaded.version = parsed.version;
      if (typeof parsed.updatedAt === 'string' && parsed.updatedAt) loaded.updatedAt = parsed.updatedAt;
    } catch (err) {
      if (err.code !== 'ENOENT') console.warn('[storage] Не удалось прочитать content.json, используются демо-данные:', err.message);
      loaded = null;
    }
    if (!loaded) {
      loaded = M.normalizeContent(defaults(), { strict: true });
      loaded.version = 1;
      loaded.updatedAt = new Date().toISOString();
      await writeJsonAtomic(state.contentFile, loaded);
    }
    state.content = loaded;

    state.indexTemplate = await fsp.readFile(path.join(ROOT, 'index.html'), 'utf8');
    state.adminTemplate = await fsp.readFile(path.join(ROOT, 'admin.html'), 'utf8');
  }

  function saveContent() {
    const snapshot = state.content;
    state.saveChain = state.saveChain.then(() => writeJsonAtomic(state.contentFile, snapshot)).catch((err) => {
      console.error('[storage] Ошибка сохранения контента:', err.message);
    });
    return state.saveChain;
  }

  /* ----- rate limit ----- */
  function clientIp(req) {
    if (config.trustProxy && req.headers['x-forwarded-for']) return String(req.headers['x-forwarded-for']).split(',')[0].trim();
    return (req.socket && req.socket.remoteAddress) || 'unknown';
  }

  function rateLimit(key, limit, windowMs) {
    const now = Date.now();
    let bucket = state.rateBuckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs };
      state.rateBuckets.set(key, bucket);
    }
    bucket.count += 1;
    if (state.rateBuckets.size > 3000) {
      for (const [k, v] of state.rateBuckets) { if (v.resetAt <= now) state.rateBuckets.delete(k); }
    }
    return { allowed: bucket.count <= limit, retryAfter: Math.ceil((bucket.resetAt - now) / 1000) };
  }

  /* ----- сессии администратора ----- */
  function createAdminSession() {
    const token = crypto.randomBytes(32).toString('hex');
    state.sessions.set(token, Date.now() + SESSION_TTL_MS);
    return token;
  }

  function requireAdmin(req) {
    const header = String(req.headers['authorization'] || '');
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    const expiresAt = token ? state.sessions.get(token) : 0;
    if (!token || !expiresAt || expiresAt < Date.now()) {
      if (token) state.sessions.delete(token);
      throw new HttpError(401, 'Требуется вход в панель управления');
    }
    state.sessions.set(token, Date.now() + SESSION_TTL_MS);
    return token;
  }

  function metaInfo() {
    return Object.assign({
      defaultPasswordInUse: config.usingDefaultPassword,
      version: state.content.version,
      updatedAt: state.content.updatedAt
    }, M.adminMeta());
  }

  /* ----- SEO и мета-теги ----- */
  function baseUrl(req) {
    if (config.siteUrl) return config.siteUrl;
    const proto = config.trustProxy && req.headers['x-forwarded-proto'] ? String(req.headers['x-forwarded-proto']).split(',')[0].trim() : 'http';
    const host = String(req.headers.host || `localhost:${config.port}`);
    return `${proto}://${host}`;
  }

  function routeMeta(pathname, content) {
    const settings = content.settings || {};
    const name = settings.brandName || 'Братец Кролик';
    const suffix = (title) => `${title} — ${name}`;
    const decode = (s) => { try { return decodeURIComponent(s); } catch (err) { return ''; } };
    const parts = pathname.split('/').filter(Boolean).map(decode);
    const defaultImage = '/assets/img/hero-rabbit.webp';

    if (parts.length === 0) {
      return {
        known: true,
        title: settings.seoTitle || `${name} — ${settings.brandTagline || 'всё о животных'}`,
        description: settings.seoDescription || settings.heroText || '',
        image: defaultImage
      };
    }
    if (parts.length === 1 && parts[0] === 'animals') {
      const count = content.animals.filter((a) => a.status === 'published').length;
      return {
        known: true,
        title: suffix('Животные'),
        description: `Подробные карточки домашних животных: характер, уход, питание, здоровье и советы по выбору. ${count} проверенных гидов от «${name}».`,
        image: defaultImage
      };
    }
    if (parts.length === 2 && parts[0] === 'animals') {
      const animal = content.animals.find((a) => a.slug === parts[1] && a.status === 'published');
      if (animal) {
        return {
          known: true,
          title: suffix(animal.seoTitle || `${animal.name}: характер, уход и содержание`),
          description: animal.seoDescription || animal.tagline || settings.seoDescription || '',
          image: animal.image || defaultImage,
          type: 'article'
        };
      }
      return { known: false, title: `Страница не найдена — ${name}`, description: 'Запрашиваемая страница не найдена.', image: defaultImage };
    }
    if (parts.length === 1 && parts[0] === 'pick') {
      return {
        known: true,
        title: suffix('Подобрать питомца'),
        description: 'Ответьте на четыре простых вопроса — и мы подскажем, какие животные подойдут именно вам. Подбор питомца от «Братца Кролика».',
        image: defaultImage
      };
    }
    if (parts.length === 1 && parts[0] === 'stores') {
      return {
        known: true,
        title: suffix('Магазины в Глазове'),
        description: `Адреса, телефоны и режим работы зоомагазинов «${name}» в Глазове. Приходите за советом и всем необходимым для питомца.`,
        image: defaultImage
      };
    }
    return { known: false, title: `Страница не найдена — ${name}`, description: 'Запрашиваемая страница не найдена.', image: defaultImage };
  }

  function renderIndex(req, pathname) {
    const meta = routeMeta(pathname, state.content);
    const base = baseUrl(req);
    const canonical = base + (pathname === '/' ? '/' : pathname);
    const image = /^https?:\/\//i.test(meta.image) ? meta.image : `${base}${meta.image}`;
    const html = state.indexTemplate
      .replace(/__PAGE_TITLE__/g, () => escapeHtml(meta.title))
      .replace(/__PAGE_DESCRIPTION__/g, () => escapeHtml(meta.description))
      .replace(/__PAGE_URL__/g, () => escapeHtml(canonical))
      .replace(/__OG_IMAGE__/g, () => escapeHtml(image))
      .replace(/__OG_TYPE__/g, () => escapeHtml(meta.type || 'website'))
      .replace(/__SITE_NAME__/g, () => escapeHtml(state.content.settings.brandName || 'Братец Кролик'));
    return { html, status: meta.known ? 200 : 404, known: meta.known };
  }

  function buildSitemap(req) {
    const base = baseUrl(req);
    const rows = [
      { loc: '/', priority: '1.0', changefreq: 'weekly' },
      { loc: '/animals', priority: '0.9', changefreq: 'weekly' },
      { loc: '/pick', priority: '0.8', changefreq: 'monthly' },
      { loc: '/stores', priority: '0.7', changefreq: 'monthly' }
    ];
    for (const a of state.content.animals) {
      if (a.status !== 'published') continue;
      rows.push({ loc: `/animals/${a.slug}`, lastmod: String(a.updatedAt || '').slice(0, 10), priority: '0.8', changefreq: 'monthly' });
    }
    const xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'];
    for (const r of rows) {
      xml.push('  <url>');
      xml.push(`    <loc>${escapeHtml(base + r.loc)}</loc>`);
      if (r.lastmod) xml.push(`    <lastmod>${escapeHtml(r.lastmod)}</lastmod>`);
      xml.push(`    <changefreq>${r.changefreq}</changefreq>`);
      xml.push(`    <priority>${r.priority}</priority>`);
      xml.push('  </url>');
    }
    xml.push('</urlset>');
    return xml.join('\n') + '\n';
  }

  /* ----- админ API ----- */
  async function handleAdminLogin(req, res) {
    const ip = clientIp(req);
    const limit = rateLimit(`login:${ip}`, 8, 10 * 60 * 1000);
    if (!limit.allowed) {
      sendJson(res, 429, { ok: false, error: `Слишком много попыток входа. Попробуйте через ${Math.ceil(limit.retryAfter / 60)} мин.` }, { 'Retry-After': String(limit.retryAfter) });
      return;
    }
    const body = await readBody(req, JSON_BODY_LIMIT, true);
    const password = typeof body.password === 'string' ? body.password : '';
    if (!password || !safeEqual(password, config.adminPassword)) {
      sendJson(res, 401, { ok: false, error: 'Неверный пароль. Проверьте раскладку и попробуйте снова.' });
      return;
    }
    state.rateBuckets.delete(`login:${ip}`);
    const token = createAdminSession();
    log('[admin] Успешный вход в панель управления');
    sendJson(res, 200, { ok: true, token, expiresIn: Math.floor(SESSION_TTL_MS / 1000), meta: metaInfo() });
  }

  function handleAdminLogout(req, res) {
    const header = String(req.headers['authorization'] || '');
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    if (token) state.sessions.delete(token);
    sendJson(res, 200, { ok: true });
  }

  function handleAdminState(req, res) {
    requireAdmin(req);
    sendJson(res, 200, { ok: true, content: state.content, meta: metaInfo() });
  }

  function validateBaseVersion(body) {
    const baseVersion = Number(body.baseVersion);
    if (!Number.isInteger(baseVersion) || baseVersion !== state.content.version) {
      const err = new HttpError(409, 'Контент уже был изменён в другой вкладке или другим администратором. Загрузите актуальную версию и повторите сохранение.');
      err.content = state.content;
      err.version = state.content.version;
      return err;
    }
    return null;
  }

  async function handleAdminContentSave(req, res) {
    requireAdmin(req);
    const body = await readBody(req, CONTENT_BODY_LIMIT, true);
    const conflict = validateBaseVersion(body);
    if (conflict) throw conflict;
    if (!body.content || typeof body.content !== 'object' || Array.isArray(body.content)) throw new HttpError(400, 'Некорректный формат контента');
    let normalized;
    try {
      normalized = M.normalizeContent(body.content, { strict: true });
    } catch (err) {
      if (err instanceof M.ValidationError) throw new HttpError(400, err.message, err.field);
      throw err;
    }
    normalized.version = state.content.version + 1;
    normalized.updatedAt = new Date().toISOString();
    state.content = normalized;
    await saveContent();
    log(`[admin] Контент сохранён · версия ${normalized.version} · животных: ${normalized.animals.length}, категорий: ${normalized.categories.length}`);
    sendJson(res, 200, { ok: true, version: normalized.version, updatedAt: normalized.updatedAt, content: normalized, meta: metaInfo() });
  }

  async function handleAdminReset(req, res) {
    requireAdmin(req);
    const body = await readBody(req, JSON_BODY_LIMIT, true);
    const conflict = validateBaseVersion(body);
    if (conflict) throw conflict;
    const normalized = M.normalizeContent(defaults(), { strict: true });
    normalized.version = state.content.version + 1;
    normalized.updatedAt = new Date().toISOString();
    state.content = normalized;
    await saveContent();
    log(`[admin] Контент сброшен к демо-данным · версия ${normalized.version}`);
    sendJson(res, 200, { ok: true, version: normalized.version, updatedAt: normalized.updatedAt, content: normalized, meta: metaInfo() });
  }

  async function handleAdminUpload(req, res) {
    requireAdmin(req);
    const body = await readBody(req, UPLOAD_BODY_LIMIT, true);
    const dataUrl = typeof body.dataUrl === 'string' ? body.dataUrl : '';
    const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=\s]+)$/.exec(dataUrl);
    if (!match) throw new HttpError(400, 'Поддерживаются изображения PNG, JPEG и WebP');
    const mime = match[1];
    let buffer;
    try { buffer = Buffer.from(match[2].replace(/\s+/g, ''), 'base64'); } catch (err) { buffer = null; }
    if (!buffer || buffer.length < 16) throw new HttpError(400, 'Пустой или повреждённый файл изображения');
    if (buffer.length > MAX_IMAGE_BYTES) throw new HttpError(413, 'Изображение больше 4 МБ даже после сжатия');
    const isPng = buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    const isJpeg = buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
    const isWebp = buffer.length > 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
    const actual = mime === 'png' ? isPng : mime === 'jpeg' ? isJpeg : isWebp;
    if (!actual) throw new HttpError(400, 'Содержимое файла не похоже на изображение');
    const ext = mime === 'jpeg' ? 'jpg' : mime;
    const name = `${crypto.createHash('sha256').update(buffer).digest('hex').slice(0, 24)}.${ext}`;
    const dest = path.join(state.uploadsDir, name);
    try { await fsp.access(dest); } catch (err) { await fsp.writeFile(dest, buffer); }
    log(`[admin] Загружено изображение ${name} (${Math.round(buffer.length / 1024)} КБ)`);
    sendJson(res, 200, { ok: true, url: `/uploads/${name}`, size: buffer.length });
  }

  async function handleApi(req, res, url) {
    const pathname = url.pathname;
    const method = req.method || 'GET';

    if (pathname === '/api/health' && method === 'GET') {
      sendJson(res, 200, { ok: true, service: 'zooglazov', version: state.content ? state.content.version : null, defaultPasswordInUse: config.usingDefaultPassword });
      return;
    }
    if (pathname === '/api/content') {
      if (method !== 'GET') { sendJson(res, 405, { ok: false, error: 'Метод не поддерживается' }, { Allow: 'GET' }); return; }
      sendJson(res, 200, { ok: true, content: M.publicContent(state.content) });
      return;
    }
    if (pathname === '/api/admin/login') {
      if (method !== 'POST') { sendJson(res, 405, { ok: false, error: 'Метод не поддерживается' }, { Allow: 'POST' }); return; }
      await handleAdminLogin(req, res);
      return;
    }
    if (pathname === '/api/admin/logout') {
      if (method !== 'POST') { sendJson(res, 405, { ok: false, error: 'Метод не поддерживается' }, { Allow: 'POST' }); return; }
      handleAdminLogout(req, res);
      return;
    }
    if (pathname === '/api/admin/state') {
      if (method !== 'GET') { sendJson(res, 405, { ok: false, error: 'Метод не поддерживается' }, { Allow: 'GET' }); return; }
      handleAdminState(req, res);
      return;
    }
    if (pathname === '/api/admin/content') {
      if (method !== 'PUT') { sendJson(res, 405, { ok: false, error: 'Метод не поддерживается' }, { Allow: 'PUT' }); return; }
      await handleAdminContentSave(req, res);
      return;
    }
    if (pathname === '/api/admin/reset') {
      if (method !== 'POST') { sendJson(res, 405, { ok: false, error: 'Метод не поддерживается' }, { Allow: 'POST' }); return; }
      await handleAdminReset(req, res);
      return;
    }
    if (pathname === '/api/admin/upload') {
      if (method !== 'POST') { sendJson(res, 405, { ok: false, error: 'Метод не поддерживается' }, { Allow: 'POST' }); return; }
      await handleAdminUpload(req, res);
      return;
    }
    sendJson(res, 404, { ok: false, error: 'Метод API не найден' });
  }

  /* ----- статика ----- */
  async function serveFile(req, res, filePath, cacheControl) {
    let stat;
    try { stat = await fsp.stat(filePath); } catch (err) { sendText(req, res, 404, 'Файл не найден'); return; }
    if (!stat.isFile()) { sendText(req, res, 404, 'Файл не найден'); return; }
    const ext = path.extname(filePath).toLowerCase();
    const headers = securityHeaders({
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Content-Length': stat.size,
      'Cache-Control': cacheControl || 'no-cache'
    });
    res.writeHead(200, headers);
    if (req.method === 'HEAD') { res.end(); return; }
    await new Promise((resolve, reject) => {
      const stream = fs.createReadStream(filePath);
      stream.on('error', reject);
      stream.on('end', resolve);
      stream.pipe(res);
    });
  }

  function resolveStaticFile(pathname) {
    let decoded;
    try { decoded = decodeURIComponent(pathname); } catch (err) { return null; }
    if (decoded.includes('\0') || decoded.includes('\\')) return null;
    const normalized = path.posix.normalize(decoded);
    if (!normalized.startsWith('/assets/')) return null;
    if (normalized.split('/').some((part) => part === '..' || part.startsWith('.'))) return null;
    const filePath = path.resolve(ROOT, '.' + normalized);
    const assetsRoot = path.resolve(ROOT, 'assets') + path.sep;
    if (!filePath.startsWith(assetsRoot)) return null;
    return filePath;
  }

  async function handleRequest(req, res) {
    let url;
    try {
      url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    } catch (err) {
      sendText(req, res, 400, 'Некорректный запрос');
      return;
    }
    const pathname = url.pathname;
    const method = req.method || 'GET';

    try {
      if (pathname.startsWith('/api/')) {
        await handleApi(req, res, url);
        return;
      }

      if (method !== 'GET' && method !== 'HEAD') {
        sendText(req, res, 405, 'Метод не поддерживается', { Allow: 'GET, HEAD' });
        return;
      }

      if (pathname === '/robots.txt') {
        const base = baseUrl(req);
        sendText(req, res, 200, ['User-agent: *', 'Disallow: /admin', 'Disallow: /api/', 'Disallow: /uploads/', 'Allow: /', '', `Sitemap: ${base}/sitemap.xml`, ''].join('\n'));
        return;
      }
      if (pathname === '/sitemap.xml') {
        const xml = buildSitemap(req);
        res.writeHead(200, securityHeaders({ 'Content-Type': 'application/xml; charset=utf-8', 'Content-Length': Buffer.byteLength(xml), 'Cache-Control': 'no-store' }));
        res.end(method === 'HEAD' ? undefined : xml);
        return;
      }

      if (pathname === '/admin' || pathname === '/admin/' || pathname === '/admin.html') {
        sendHtml(req, res, state.adminTemplate, 200, { 'X-Robots-Tag': 'noindex, nofollow' });
        return;
      }

      const uploadMatch = /^\/uploads\/([a-f0-9]{16,64}\.(?:png|jpg|webp))$/.exec(pathname);
      if (uploadMatch) {
        await serveFile(req, res, path.join(state.uploadsDir, uploadMatch[1]), 'public, max-age=2592000, immutable');
        return;
      }

      if (pathname === '/favicon.svg') {
        await serveFile(req, res, path.join(ROOT, 'favicon.svg'), 'public, max-age=86400');
        return;
      }

      if (pathname.startsWith('/assets/')) {
        const filePath = resolveStaticFile(pathname);
        if (!filePath) { sendText(req, res, 404, 'Файл не найден'); return; }
        const ext = path.extname(filePath).toLowerCase();
        let cache = 'no-cache';
        if (ext === '.woff2') cache = 'public, max-age=604800';
        else if (ext === '.webp' || ext === '.png' || ext === '.jpg' || ext === '.svg') cache = 'public, max-age=86400';
        await serveFile(req, res, filePath, cache);
        return;
      }

      // защищаем данные и исходники от прямого доступа
      if (pathname.startsWith('/data/') || pathname.startsWith('/shared/') || pathname.startsWith('/tests/')) {
        sendHtml(req, res, '<!doctype html><html lang="ru"><meta charset="utf-8"><title>404</title><body><h1>404 — страница не найдена</h1></body></html>', 404);
        return;
      }

      const looksLikePage = !/\.[A-Za-z0-9]{1,6}$/.test(pathname);
      if (looksLikePage) {
        const rendered = renderIndex(req, pathname);
        const headers = {};
        if (!rendered.known) headers['X-Robots-Tag'] = 'noindex';
        sendHtml(req, res, rendered.html, rendered.status, headers);
        return;
      }

      sendText(req, res, 404, 'Файл не найден');
    } catch (err) {
      if (res.headersSent) { try { res.end(); } catch (e) { /* ignore */ } return; }
      if (err instanceof HttpError) {
        const payload = { ok: false, error: err.message };
        if (err.field) payload.field = err.field;
        if (err.status === 409 && err.content) {
          payload.content = err.content;
          payload.version = err.version;
        }
        sendJson(res, err.status, payload, err.status === 413 ? { Connection: 'close' } : undefined);
        return;
      }
      if (err instanceof M.ValidationError) {
        sendJson(res, 400, { ok: false, error: err.message, field: err.field || undefined });
        return;
      }
      console.error('[server] Необработанная ошибка:', err && err.stack ? err.stack : err);
      sendJson(res, 500, { ok: false, error: 'Внутренняя ошибка сервера. Попробуйте ещё раз.' });
    }
  }

  const server = http.createServer((req, res) => { handleRequest(req, res); });

  return {
    server, init, config, state, handleRequest,
    internals: { routeMeta, buildSitemap, renderIndex, metaInfo }
  };
}

async function start() {
  const app = createApp();
  await app.init();
  const { server, config } = app;
  server.listen(config.port, config.host, () => {
    console.log('');
    console.log('  Братец Кролик — всё о животных · сервер запущен');
    console.log(`  Сайт:          http://localhost:${config.port}/`);
    console.log(`  Админ-панель:  http://localhost:${config.port}/admin${config.usingDefaultPassword ? '  (демо-пароль: ' + DEFAULT_PASSWORD + ')' : ''}`);
    console.log(`  Данные:        ${config.dataDir}`);
    console.log('');
  });
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') console.error(`Порт ${config.port} уже занят. Укажите другой PORT в .env или запустите: PORT=3001 node server.js`);
    else console.error('Ошибка сервера:', err.message);
    process.exitCode = 1;
  });
  return app;
}

if (require.main === module) {
  start().catch((err) => { console.error(err); process.exitCode = 1; });
}

module.exports = { createApp, start, DEFAULT_PASSWORD };
