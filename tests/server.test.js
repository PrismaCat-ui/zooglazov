'use strict';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fsp = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { createApp } = require('../server.js');

const PASSWORD = 'test-secret';
const PNG_1X1 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

let app;
let base;
let dataDir;
let token;

async function request(pathname, opts) {
  const o = opts || {};
  const headers = Object.assign({ Accept: 'application/json' }, o.headers || {});
  if (o.token) headers.Authorization = 'Bearer ' + o.token;
  let body;
  if (o.body !== undefined) {
    if (typeof o.body === 'string') body = o.body;
    else { headers['Content-Type'] = 'application/json'; body = JSON.stringify(o.body); }
  }
  const res = await fetch(base + pathname, { method: o.method || 'GET', headers, body });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch (err) { /* not json */ }
  return { status: res.status, headers: res.headers, text, json };
}

async function login(password) {
  return request('/api/admin/login', { method: 'POST', body: { password: password === undefined ? PASSWORD : password } });
}

before(async () => {
  dataDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'zooglazov-test-'));
  app = createApp({ dataDir, adminPassword: PASSWORD, port: 0, quiet: true, log: false, siteUrl: 'https://zooglazov.test' });
  await app.init();
  await new Promise((resolve) => app.server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${app.server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => app.server.close(resolve));
  await fsp.rm(dataDir, { recursive: true, force: true });
});

test('health, публичный контент и SEO-файлы', async () => {
  const health = await request('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.json.ok, true);
  assert.equal(health.json.service, 'zooglazov');
  assert.equal(health.json.defaultPasswordInUse, false);

  const content = await request('/api/content');
  assert.equal(content.status, 200);
  assert.equal(content.json.content.animals.length, 19);
  assert.equal(content.json.content.categories.length, 6);
  assert.ok(content.json.content.animals.every((a) => a.status === 'published'));
  assert.equal(content.json.content.settings.brandName, 'Братец Кролик');
  assert.match(content.headers.get('content-security-policy'), /default-src 'self'/);
  assert.equal(content.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(content.headers.get('cache-control'), 'no-store');

  const robots = await request('/robots.txt');
  assert.equal(robots.status, 200);
  assert.match(robots.text, /Disallow: \/admin/);
  assert.match(robots.text, /Sitemap: https:\/\/zooglazov\.test\/sitemap\.xml/);

  const sitemap = await request('/sitemap.xml');
  assert.equal(sitemap.status, 200);
  assert.match(sitemap.text, /<loc>https:\/\/zooglazov\.test\/animals\/krolik-dekorativnyj<\/loc>/);
  assert.match(sitemap.text, /<loc>https:\/\/zooglazov\.test\/pick<\/loc>/);

  const home = await request('/');
  assert.equal(home.status, 200);
  assert.match(home.text, /<title>Братец Кролик — всё о животных<\/title>/);
  assert.match(home.text, /<link rel="canonical" href="https:\/\/zooglazov\.test\/">/);
  assert.match(home.text, /property="og:image" content="https:\/\/zooglazov\.test\/assets\/img\/hero-rabbit\.webp"/);

  const animalPage = await request('/animals/meyn-kun');
  assert.equal(animalPage.status, 200);
  assert.match(animalPage.text, /Мейн-кун/);
  assert.match(animalPage.text, /og:type" content="article"/);
  const missing = await request('/animals/net-takogo');
  assert.equal(missing.status, 404);
  assert.match(missing.text, /Страница не найдена/);
});

test('админ-API защищён сессией, вход и выход работают', async () => {
  assert.equal((await request('/api/admin/state')).status, 401);
  assert.equal((await request('/api/admin/state', { token: 'bad-token' })).status, 401);
  assert.equal((await request('/api/admin/content', { method: 'PUT', body: { baseVersion: 1, content: {} } })).status, 401);
  assert.equal((await request('/api/admin/upload', { method: 'POST', body: { dataUrl: 'x' } })).status, 401);
  assert.equal((await request('/api/admin/reset', { method: 'POST', body: { baseVersion: 1 } })).status, 401);

  const wrong = await login('not-the-password');
  assert.equal(wrong.status, 401);
  assert.match(wrong.json.error, /Неверный пароль/);

  const ok = await login();
  assert.equal(ok.status, 200);
  assert.equal(ok.json.ok, true);
  assert.match(ok.json.token, /^[a-f0-9]{64}$/);
  assert.equal(ok.json.meta.defaultPasswordInUse, false);
  assert.ok(Array.isArray(ok.json.meta.careIcons) && ok.json.meta.careIcons.length >= 4);
  assert.deepEqual(ok.json.meta.categoryColors.map((c) => c.id).slice(0, 3), ['coral', 'amber', 'leaf']);

  const state = await request('/api/admin/state', { token: ok.json.token });
  assert.equal(state.status, 200);
  assert.equal(state.json.content.animals.length, 19);
  assert.equal(state.json.content.version, 1);

  const out = await request('/api/admin/logout', { method: 'POST', token: ok.json.token });
  assert.equal(out.status, 200);
  assert.equal((await request('/api/admin/state', { token: ok.json.token })).status, 401);
});

test('сохранение контента: черновик, публикация, конфликт версий и валидация', async () => {
  const auth = await login();
  token = auth.json.token;
  let state = (await request('/api/admin/state', { token })).json.content;
  assert.equal(state.version, 1);

  const next = JSON.parse(JSON.stringify(state));
  next.animals.unshift({
    id: 'test-capybara', name: 'Капибара', latin: 'Hydrochoerus hydrochaeris', categoryId: 'exotic',
    tagline: 'Спокойный гигант', description: 'Подробное описание капибары. '.repeat(8), image: 'javascript:alert(1)',
    status: 'draft', facts: { lifespan: '8–10 лет', difficulty: 'Средняя' }, tags: ['спокойная', 'спокойная', 'для семьи']
  });
  const saved = await request('/api/admin/content', { method: 'PUT', token, body: { baseVersion: 1, content: next } });
  assert.equal(saved.status, 200);
  assert.equal(saved.json.version, 2);
  const draft = saved.json.content.animals.find((a) => a.id === 'test-capybara');
  assert.equal(draft.status, 'draft');
  assert.equal(draft.slug, 'kapibara');
  assert.equal(draft.image, '');
  assert.deepEqual(draft.tags, ['спокойная', 'для семьи']);

  // черновик не виден публично и по прямой ссылке
  assert.equal((await request('/api/content')).json.content.animals.length, 19);
  assert.equal((await request('/animals/kapibara')).status, 404);

  // публикуем
  const pubNext = JSON.parse(JSON.stringify(saved.json.content));
  const target = pubNext.animals.find((a) => a.id === 'test-capybara');
  target.status = 'published';
  target.image = '/assets/img/animals/aksolotl.webp';
  target.tagline = 'Спокойный и общительный гигант';
  const published = await request('/api/admin/content', { method: 'PUT', token, body: { baseVersion: 2, content: pubNext } });
  assert.equal(published.status, 200);
  assert.equal(published.json.version, 3);
  assert.equal(published.json.content.animals.find((a) => a.id === 'test-capybara').status, 'published');
  const pubContent = await request('/api/content');
  assert.equal(pubContent.json.content.animals.length, 20);
  assert.equal(pubContent.json.content.animals[0].slug, 'kapibara');
  const page = await request('/animals/kapibara');
  assert.equal(page.status, 200);
  assert.match(page.text, /Капибара/);
  assert.match((await request('/sitemap.xml')).text, /\/animals\/kapibara<\/loc>/);

  // устаревшая версия — 409 с актуальным контентом
  const stale = await request('/api/admin/content', { method: 'PUT', token, body: { baseVersion: 1, content: state } });
  assert.equal(stale.status, 409);
  assert.equal(stale.json.version, 3);
  assert.equal(stale.json.content.version, 3);
  assert.match(stale.json.error, /изменён/);
  assert.equal((await request('/api/admin/state', { token })).json.content.version, 3);

  // ошибки валидации
  const current = (await request('/api/admin/state', { token })).json.content;
  const noName = JSON.parse(JSON.stringify(current));
  noName.animals.push({ id: 'bad-one', name: '   ', categoryId: 'cats' });
  const r1 = await request('/api/admin/content', { method: 'PUT', token, body: { baseVersion: 3, content: noName } });
  assert.equal(r1.status, 400);
  assert.equal(r1.json.field, 'name');

  const badCat = JSON.parse(JSON.stringify(current));
  badCat.animals.push({ id: 'bad-two', name: 'Некто', categoryId: 'nope' });
  const r2 = await request('/api/admin/content', { method: 'PUT', token, body: { baseVersion: 3, content: badCat } });
  assert.equal(r2.status, 400);
  assert.equal(r2.json.field, 'categoryId');

  const withoutExotic = JSON.parse(JSON.stringify(current));
  withoutExotic.categories = withoutExotic.categories.filter((c) => c.id !== 'exotic');
  const r3 = await request('/api/admin/content', { method: 'PUT', token, body: { baseVersion: 3, content: withoutExotic } });
  assert.equal(r3.status, 400);
  assert.equal(r3.json.field, 'categoryId');
  assert.equal((await request('/api/admin/state', { token })).json.content.version, 3);

  // некорректные тела запросов
  assert.equal((await request('/api/admin/content', { method: 'PUT', token, body: '{сломанный json', headers: { 'Content-Type': 'application/json' } })).status, 400);
  assert.equal((await request('/api/admin/content', { method: 'PUT', token, body: { baseVersion: 3, content: [] } })).status, 400);
  assert.equal((await request('/api/admin/content', { method: 'PUT', token, body: JSON.stringify({ baseVersion: 3, content: current }), headers: { 'Content-Type': 'text/plain' } })).status, 415);
});

test('загрузка изображений: сигнатура, тип и выдача файла', async () => {
  const ok = await request('/api/admin/upload', { method: 'POST', token, body: { dataUrl: 'data:image/png;base64,' + PNG_1X1 } });
  assert.equal(ok.status, 200);
  assert.match(ok.json.url, /^\/uploads\/[a-f0-9]{24}\.png$/);
  const file = await fetch(base + ok.json.url);
  assert.equal(file.status, 200);
  assert.equal(file.headers.get('content-type'), 'image/png');
  assert.match(file.headers.get('cache-control'), /immutable/);
  assert.deepEqual(Buffer.from(await file.arrayBuffer()), Buffer.from(PNG_1X1, 'base64'));

  const wrongSig = await request('/api/admin/upload', { method: 'POST', token, body: { dataUrl: 'data:image/jpeg;base64,' + PNG_1X1 } });
  assert.equal(wrongSig.status, 400);
  const wrongType = await request('/api/admin/upload', { method: 'POST', token, body: { dataUrl: 'data:text/html;base64,' + Buffer.from('<script>alert(1)</script>').toString('base64') } });
  assert.equal(wrongType.status, 400);
  const empty = await request('/api/admin/upload', { method: 'POST', token, body: { dataUrl: 'data:image/png;base64,AAAA' } });
  assert.equal(empty.status, 400);
  const missing = await request('/api/admin/upload', { method: 'POST', token, body: {} });
  assert.equal(missing.status, 400);
});

test('сброс к демо-контенту и сохранность данных между запусками', async () => {
  const before = (await request('/api/admin/state', { token })).json.content;
  const stale = await request('/api/admin/reset', { method: 'POST', token, body: { baseVersion: 1 } });
  assert.equal(stale.status, 409);
  const res = await request('/api/admin/reset', { method: 'POST', token, body: { baseVersion: before.version } });
  assert.equal(res.status, 200);
  assert.equal(res.json.content.animals.length, 19);
  assert.equal(res.json.content.categories.length, 6);
  assert.equal(res.json.content.settings.heroEyebrow, 'Энциклопедия питомцев от «Братца Кролика»');
  assert.ok(res.json.content.animals.every((a) => a.id !== 'test-capybara'));
  assert.equal(res.json.version, before.version + 1);

  // второй экземпляр приложения читает те же данные с диска
  const second = createApp({ dataDir, adminPassword: PASSWORD, port: 0, quiet: true, log: false });
  await second.init();
  assert.equal(second.state.content.version, res.json.version);
  assert.equal(second.state.content.animals.length, 19);
  assert.equal(second.state.content.updatedAt, res.json.updatedAt);
});

test('статика, админка и запрет доступа к данным и исходникам', async () => {
  const admin = await request('/admin');
  assert.equal(admin.status, 200);
  assert.equal(admin.headers.get('x-robots-tag'), 'noindex, nofollow');
  assert.match(admin.text, /Панель управления — Братец Кролик/);
  assert.match(admin.text, /assets\/js\/admin\.js/);

  const asset = await fetch(base + '/assets/img/hero-rabbit.webp');
  assert.equal(asset.status, 200);
  assert.equal(asset.headers.get('content-type'), 'image/webp');
  const font = await fetch(base + '/assets/fonts/golos-cyrillic.woff2');
  assert.equal(font.status, 200);
  assert.equal(font.headers.get('content-type'), 'font/woff2');

  for (const secret of ['/data/content.json', '/shared/defaults.js', '/shared/model.js', '/server.js', '/tests/server.test.js', '/assets/%2e%2e/server.js', '/assets/../package.json', '/package.json', '/.env']) {
    const r = await request(secret);
    assert.equal(r.status, 404, `закрытый путь ${secret} должен отдавать 404 (получено ${r.status})`);
    assert.ok(!r.text.includes('"animals"') && !r.text.includes('createApp'), `содержимое ${secret} не раскрывается`);
  }

  assert.equal((await request('/api/content', { method: 'POST', body: {} })).status, 405);
  assert.equal((await request('/api/admin/content')).status, 405);
  assert.equal((await request('/api/unknown')).status, 404);
  assert.equal((await request('/no-such-page')).status, 404);
  const postPage = await request('/', { method: 'POST', body: 'x' });
  assert.equal(postPage.status, 405);
});

test('ограничение попыток входа', async () => {
  let last;
  for (let i = 0; i < 9; i++) last = await login('wrong-' + i);
  assert.equal(last.status, 429);
  assert.match(last.json.error, /Слишком много попыток/);
  assert.ok(Number(last.headers.get('retry-after')) > 0);
  // действующая сессия администратора продолжает работать
  assert.equal((await request('/api/admin/state', { token })).status, 200);
});
