/*
 * Статическая демо-версия API для GitHub Pages.
 * Перехватывает запросы к /api/* и работает без Node.js-сервера:
 *  - контент читается из опубликованного JSON (textdb.online) или из data/content.json;
 *  - изменения из админ-панели публикуются в textdb.online и становятся видны всем;
 *  - загруженные фото сохраняются как data:-URL внутри контента;
 *  - вход в админ-панель — демо-пароль bunny-demo (защита только от случайных правок).
 * Для полноценной защиты и хранения фото на диске используйте Node.js-сервер (server.js).
 */
(function () {
  'use strict';
  if (window.__ZOO_STATIC_API__) return;
  window.__ZOO_STATIC_API__ = true;

  const CFG = window.ZOO_STATIC_CONFIG || {};
  const M = window.ZooModel;
  if (!M) { console.error('ZooModel не загружен'); return; }

  const ORIG_FETCH = window.fetch.bind(window);
  const CHUNK_SIZE = 140000;
  const REMOTE_BASE = CFG.remoteBase || 'https://textdb.online/';
  const REMOTE_KEY = CFG.remoteKey || '';
  const DEMO_PASSWORD = CFG.demoPassword || 'bunny-demo';
  const BUNDLED_URL = new URL('data/content.json', location.href).href;

  function json(status, data) {
    return new Response(JSON.stringify(data), {
      status: status,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
    });
  }
  function fail(status, error, extra) {
    return json(status, Object.assign({ ok: false, error: error }, extra || {}));
  }
  function nowIso() { return new Date().toISOString(); }

  async function fetchWithTimeout(url, options, timeoutMs) {
    const controller = new AbortController();
    const timer = setTimeout(function () { controller.abort(); }, timeoutMs || 7000);
    try {
      return await ORIG_FETCH(url, Object.assign({}, options || {}, { signal: controller.signal }));
    } finally {
      clearTimeout(timer);
    }
  }

  async function fetchBundled() {
    const res = await fetchWithTimeout(BUNDLED_URL + '?t=' + Date.now(), { cache: 'no-store' }, 8000);
    if (!res.ok) throw new Error('Не удалось загрузить данные сайта');
    const raw = await res.json();
    return M.normalizeContent(raw, { strict: true });
  }

  async function fetchRemote(timeoutMs) {
    if (!REMOTE_KEY) throw new Error('Ключ публикации не настроен');
    const base = REMOTE_BASE + encodeURIComponent(REMOTE_KEY);
    const limit = timeoutMs || 6500;
    const metaRes = await fetchWithTimeout(base + '?t=' + Date.now(), { cache: 'no-store' }, limit);
    if (!metaRes.ok) throw new Error('Сервис публикации ответил ошибкой ' + metaRes.status);
    let meta = null;
    try { meta = await metaRes.json(); } catch (err) { meta = null; }
    if (!meta || typeof meta !== 'object') throw new Error('Пустой ответ сервиса публикации');

    let raw = null;
    if (meta.chunks && meta.gen) {
      const count = Math.max(1, Math.min(120, Number(meta.chunks) || 1));
      const parts = await Promise.all(Array.from({ length: count }, function (_, index) {
        return fetchWithTimeout(base + '-' + encodeURIComponent(meta.gen) + '-' + (index + 1) + '?t=' + Date.now(), { cache: 'no-store' }, limit)
          .then(function (res) {
            if (!res.ok) throw new Error('Не удалось загрузить часть опубликованного контента');
            return res.text();
          });
      }));
      raw = JSON.parse(parts.join(''));
    } else if (Array.isArray(meta.animals) && Array.isArray(meta.categories) && meta.settings) {
      raw = meta;
    } else {
      throw new Error('Публикация ещё не создана');
    }
    return M.normalizeContent(raw, { strict: true });
  }

  async function postRecord(key, value, timeoutMs) {
    const res = await fetchWithTimeout(
      REMOTE_BASE + 'update/?key=' + encodeURIComponent(key),
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'value=' + encodeURIComponent(value)
      },
      timeoutMs || 45000
    );
    let data = null;
    try { data = await res.json(); } catch (err) { data = null; }
    if (!res.ok || !data || data.status !== 1) throw new Error('Сервис публикации не принял данные');
  }

  async function publishRemote(content) {
    const text = JSON.stringify(content);
    const gen = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const chunks = [];
    for (let i = 0; i < text.length; i += CHUNK_SIZE) chunks.push(text.slice(i, i + CHUNK_SIZE));
    for (let i = 0; i < chunks.length; i += 1) {
      await postRecord(REMOTE_KEY + '-' + gen + '-' + (i + 1), chunks[i], 45000);
    }
    const meta = {
      v: 1, gen: gen, chunks: chunks.length,
      updatedAt: content.updatedAt || nowIso(),
      size: text.length, version: content.version
    };
    await postRecord(REMOTE_KEY, JSON.stringify(meta), 30000);
    return meta;
  }

  async function loadPublished() {
    try { return await fetchRemote(4500); }
    catch (err) { return await fetchBundled(); }
  }
  async function loadForAdmin() {
    try { return await fetchRemote(9000); }
    catch (err) { return await fetchBundled(); }
  }

  function metaFor(content) {
    return Object.assign({}, M.adminMeta(), {
      defaultPasswordInUse: true,
      demoMode: true,
      version: content.version,
      updatedAt: content.updatedAt
    });
  }

  function hasBearer(init) {
    const h = new Headers((init && init.headers) || {});
    const auth = h.get('Authorization') || '';
    return /^Bearer\s+[A-Za-z0-9_-]{8,}$/.test(auth);
  }
  function readJsonBody(init) {
    if (!init || typeof init.body !== 'string' || !init.body) return {};
    try {
      const parsed = JSON.parse(init.body);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (err) {
      throw new Error('Некорректный JSON');
    }
  }

  function makeToken() {
    let out = '';
    const arr = new Uint8Array(24);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(arr);
    else for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
    for (let i = 0; i < arr.length; i++) out += arr[i].toString(16).padStart(2, '0');
    return out;
  }

  async function handleUpload(init) {
    const body = readJsonBody(init);
    const dataUrl = typeof body.dataUrl === 'string' ? body.dataUrl : '';
    const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=\s]+)$/.exec(dataUrl);
    if (!match) return fail(400, 'Поддерживаются изображения PNG, JPEG и WebP');
    const base64 = match[2].replace(/\s+/g, '');
    if (base64.length > 11 * 1024 * 1024) return fail(413, 'Изображение больше 8 МБ даже после сжатия');
    let bin;
    try { bin = atob(base64); } catch (err) { return fail(400, 'Повреждённые данные изображения'); }
    if (bin.length < 16) return fail(400, 'Пустой или повреждённый файл изображения');
    const b = function (i) { return bin.charCodeAt(i); };
    const isPng = b(0) === 0x89 && b(1) === 0x50 && b(2) === 0x4e && b(3) === 0x47;
    const isJpeg = b(0) === 0xff && b(1) === 0xd8 && b(2) === 0xff;
    const isWebp = bin.slice(0, 4) === 'RIFF' && bin.slice(8, 12) === 'WEBP';
    const actual = match[1] === 'png' ? isPng : match[1] === 'jpeg' ? isJpeg : isWebp;
    if (!actual) return fail(400, 'Содержимое файла не похоже на изображение');
    return json(200, { ok: true, url: dataUrl, size: bin.length });
  }

  async function handleApi(action, method, init) {
    if (action === 'health') {
      return json(200, { ok: true, service: 'zooglazov', version: null, defaultPasswordInUse: true, demoMode: true });
    }

    if (action === 'content') {
      if (method !== 'GET') return json(405, { ok: false, error: 'Метод не поддерживается' });
      const content = await loadPublished();
      return json(200, { ok: true, content: M.publicContent(content) });
    }

    if (action === 'admin/login') {
      if (method !== 'POST') return json(405, { ok: false, error: 'Метод не поддерживается' });
      const body = readJsonBody(init);
      const password = typeof body.password === 'string' ? body.password : '';
      if (!password || password !== DEMO_PASSWORD) {
        return fail(401, 'Неверный пароль. В демо-версии на GitHub Pages используется пароль ' + DEMO_PASSWORD + '.');
      }
      const content = await loadForAdmin();
      return json(200, { ok: true, token: makeToken(), expiresIn: 43200, meta: metaFor(content) });
    }

    if (action === 'admin/logout') return json(200, { ok: true });

    if (!hasBearer(init)) return fail(401, 'Требуется вход в панель управления');

    if (action === 'admin/state') {
      if (method !== 'GET') return json(405, { ok: false, error: 'Метод не поддерживается' });
      try {
        const content = await loadForAdmin();
        return json(200, { ok: true, content: content, meta: metaFor(content) });
      } catch (err) {
        return fail(500, 'Не удалось загрузить контент: ' + (err.message || 'ошибка'));
      }
    }

    if (action === 'admin/upload') {
      if (method !== 'POST') return json(405, { ok: false, error: 'Метод не поддерживается' });
      try { return await handleUpload(init); } catch (err) { return fail(400, err.message || 'Некорректный запрос'); }
    }

    if (action === 'admin/content' || action === 'admin/reset') {
      if (method !== (action === 'admin/content' ? 'PUT' : 'POST')) return json(405, { ok: false, error: 'Метод не поддерживается' });
      let current;
      try { current = await loadForAdmin(); } catch (err) { return fail(500, err.message || 'Не удалось загрузить контент'); }
      const body = readJsonBody(init);
      const baseVersion = Number(body.baseVersion);
      if (!Number.isInteger(baseVersion) || baseVersion !== current.version) {
        return fail(409, 'Контент уже был изменён в другой вкладке или другим администратором. Загружена актуальная версия — обновите страницу.', { content: current, version: current.version });
      }
      let normalized;
      try {
        if (action === 'admin/reset') {
          normalized = await fetchBundled();
        } else {
          if (!body.content || typeof body.content !== 'object' || Array.isArray(body.content)) return fail(400, 'Некорректный формат контента');
          normalized = M.normalizeContent(body.content, { strict: true });
        }
      } catch (err) {
        if (err instanceof M.ValidationError) return fail(400, err.message, { field: err.field || undefined });
        return fail(400, err.message || 'Не удалось проверить контент');
      }
      normalized.version = current.version + 1;
      normalized.updatedAt = nowIso();
      try {
        await publishRemote(normalized);
      } catch (err) {
        return fail(502, 'Не удалось опубликовать изменения: сервис публикации временно недоступен. Попробуйте сохранить ещё раз через минуту.');
      }
      return json(200, { ok: true, version: normalized.version, updatedAt: normalized.updatedAt, content: normalized, meta: metaFor(normalized) });
    }

    return fail(404, 'Метод API не найден');
  }

  window.fetch = function (input, init) {
    const rawUrl = typeof input === 'string' ? input : (input && input.url) || '';
    let pathname = '';
    try { pathname = new URL(rawUrl, location.href).pathname; } catch (err) { pathname = ''; }
    const match = /^\/api\/(health|content|admin\/(?:login|logout|state|content|upload|reset))$/.exec(pathname);
    if (!match) return ORIG_FETCH(input, init);
    const method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
    return handleApi(match[1], method, init || {}).catch(function (err) {
      return fail(500, err && err.message ? err.message : 'Ошибка демо-API');
    });
  };
})();
