'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const defaults = require('../shared/defaults.js');
const M = require('../shared/model.js');

test('демо-контент проходит строгую нормализацию', () => {
  const c = M.normalizeContent(defaults(), { strict: true, now: '2026-01-01T00:00:00.000Z' });
  assert.equal(c.categories.length, 6);
  assert.equal(c.animals.length, 19);
  assert.equal(c.animals.filter((a) => a.status === 'published').length, 19);
  assert.equal(c.animals.filter((a) => a.featured).length, 6);
  assert.equal(new Set(c.categories.map((x) => x.id)).size, 6);
  assert.equal(new Set(c.categories.map((x) => x.slug)).size, 6);
  assert.equal(new Set(c.animals.map((x) => x.id)).size, 19);
  assert.equal(new Set(c.animals.map((x) => x.slug)).size, 19);
  for (const a of c.animals) {
    assert.ok(a.name.length > 2, 'название заполнено');
    assert.ok(a.tagline.length >= 20, `краткое описание: ${a.name}`);
    assert.ok(a.description.length >= 200, `описание: ${a.name}`);
    assert.ok(a.image.startsWith('/assets/img/animals/'), `фото: ${a.name}`);
    assert.ok(a.facts.lifespan && a.facts.size && a.facts.weight, `факты: ${a.name}`);
    assert.ok(a.character.length >= 3, `характер: ${a.name}`);
    assert.ok(a.care.length >= 4, `блоки ухода: ${a.name}`);
    assert.ok(a.health.length >= 40, `здоровье: ${a.name}`);
    assert.ok(a.suitable.length >= 2 && a.notSuitable.length >= 2, `кому подойдёт: ${a.name}`);
    assert.ok(a.factsList.length >= 3, `факты: ${a.name}`);
    assert.ok(a.checklist.length >= 5, `чек-лист: ${a.name}`);
    assert.ok(a.seoTitle && a.seoDescription, `SEO: ${a.name}`);
  }
  const storeCount = c.settings.stores.length;
  assert.equal(storeCount, 3);
  assert.equal(c.settings.vkUrl, 'https://vk.ru/zooglazov');
});

test('транслитерация и уникальные slug', () => {
  assert.equal(M.slugify('Кролик декоративный'), 'krolik-dekorativnyj');
  assert.equal(M.slugify('Вельш-корги пемброк'), 'velsh-korgi-pembrok');
  assert.equal(M.slugify('Ёжик и щука'), 'ezhik-i-schuka');
  assert.equal(M.slugify('!!!', 'animal'), 'animal');
  assert.equal(M.uniqueSlug('kot', new Set(['kot'])), 'kot-2');
  assert.equal(M.uniqueSlug('kot', new Set(['kot', 'kot-2'])), 'kot-3');
  assert.equal(M.uniqueSlug('a'.repeat(80), new Set(['a'.repeat(70)]), 70).length <= 70, true);
});

test('нормализация очищает опасные и лишние данные', () => {
  const raw = defaults();
  raw.categories = raw.categories.slice(0, 2);
  raw.animals = [{
    id: 'BAD ID!',
    name: '  Тестовый   питомец\u0000  ',
    categoryId: raw.categories[0].id,
    slug: 'Тестовый питомец',
    image: 'javascript:alert(1)',
    gallery: ['/uploads/aaaa.webp', '/uploads/aaaa.webp', 'data:text/html,evil', '/assets/img/a.webp'],
    status: 'super-published',
    featured: 'true',
    tags: ['Тег', 'тег', '  ', 'x'.repeat(100), 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'],
    facts: { lifespan: 15, size: '10 см', weight: '1 кг', difficulty: 'Суперсложная', activity: '', noise: 'Очень громкая' },
    character: ['Черта', 'черта', '  ', 'Ещё одна'],
    care: [{ icon: 'hacker', title: 'Жильё', text: 'Текст' }, { icon: 'home', title: '', text: '' }, 'bad', { icon: 'food', title: 'Питание', text: 'Еда' }],
    checklist: Array.from({ length: 30 }, (_, i) => `Пункт ${i}`),
    factsList: ['Факт', 'Факт', 'Другой факт'],
    seoTitle: 's'.repeat(200),
    seoDescription: 'd'.repeat(500),
    createdAt: ''
  }];
  let c;
  assert.doesNotThrow(() => { c = M.normalizeContent(raw, { strict: true, now: '2026-01-02T03:04:05.000Z' }); });
  const a = c.animals[0];
  assert.equal(c.animals.length, 1);
  assert.equal(a.name, 'Тестовый питомец');
  assert.match(a.id, /^a-[0-9a-f]{8}$/);
  assert.equal(a.slug, 'testovyj-pitomec');
  assert.equal(a.image, '');
  assert.deepEqual(a.gallery, ['/uploads/aaaa.webp', '/assets/img/a.webp']);
  assert.equal(a.status, 'draft');
  assert.equal(a.featured, true);
  assert.deepEqual(a.tags, ['Тег', 'x'.repeat(30), 'a', 'b', 'c', 'd', 'e', 'f']);
  assert.equal(a.facts.lifespan, '15');
  assert.equal(a.facts.difficulty, 'Средняя');
  assert.equal(a.facts.activity, 'Умеренная');
  assert.equal(a.facts.noise, 'Умеренная');
  assert.deepEqual(a.character, ['Черта', 'Ещё одна']);
  assert.equal(a.care.length, 2);
  assert.equal(a.care[0].icon, 'paw');
  assert.equal(a.checklist.length, 12);
  assert.deepEqual(a.factsList, ['Факт', 'Факт', 'Другой факт']);
  assert.equal(a.seoTitle.length, 80);
  assert.equal(a.seoDescription.length, 200);
  assert.equal(a.createdAt, '2026-01-02T03:04:05.000Z');
  assert.equal(M.cleanImage('data:image/webp;base64,AAAA'), 'data:image/webp;base64,AAAA');
  assert.equal(M.cleanImage('data:text/html;base64,AAAA'), '');
  assert.equal(M.cleanImage('javascript:alert(1)'), '');
});

test('строгая валидация отклоняет карточки без названия и категории', () => {
  const raw = defaults();
  raw.animals = [{ name: '   ', categoryId: 'cats' }];
  assert.throws(() => M.normalizeContent(raw, { strict: true }), (err) => err instanceof M.ValidationError && err.field === 'name');
  const raw2 = defaults();
  raw2.animals = [{ name: 'Кто-то', categoryId: 'unknown' }];
  assert.throws(() => M.normalizeContent(raw2, { strict: true }), (err) => err instanceof M.ValidationError && err.field === 'categoryId');
  const raw3 = defaults();
  raw3.categories = [];
  raw3.animals = [];
  assert.throws(() => M.normalizeContent(raw3, { strict: true }), (err) => err instanceof M.ValidationError && err.field === 'categories');
  assert.throws(() => M.normalizeContent(null, { strict: true }), M.ValidationError);
  assert.throws(() => M.normalizeContent({ categories: 'нет', animals: [] }, { strict: true }), M.ValidationError);
});

test('дубли slug и id разрешаются, черновики скрыты из публичного контента', () => {
  const raw = defaults();
  raw.categories.push({ id: 'cats', slug: 'koshki', name: 'Ещё кошки', emoji: '🐈', color: 'unknown-color' });
  raw.animals = [
    { id: 'one', name: 'Кот', categoryId: 'cats', slug: 'kot', status: 'published' },
    { id: 'two', name: 'Кот второй', categoryId: 'cats', slug: 'kot', status: 'draft' },
    { id: 'one', name: 'Кот третий', categoryId: 'none', slug: 'Кот', status: 'published' }
  ];
  const c = M.normalizeContent(raw, { strict: false, now: '2026-01-01T00:00:00.000Z' });
  assert.equal(c.animals.length, 3);
  assert.equal(new Set(c.animals.map((a) => a.id)).size, 3);
  assert.deepEqual(c.animals.map((a) => a.slug), ['kot', 'kot-2', 'kot-3']);
  assert.equal(c.animals[2].categoryId, 'cats');
  const pub = M.publicContent(c);
  assert.equal(pub.animals.length, 2);
  assert.ok(pub.animals.every((a) => a.status === 'published'));
  const extraCat = c.categories.find((x) => x.name === 'Ещё кошки');
  assert.notEqual(extraCat.id, 'cats');
  assert.notEqual(extraCat.slug, 'koshki');
  assert.equal(extraCat.color, 'leaf');
});

test('настройки: ссылки, магазины и значения по умолчанию', () => {
  const s = M.normalizeSettings({
    brandName: '  Тест  ',
    vkUrl: 'javascript:alert(1)',
    phone: '',
    heroTitle: '',
    stores: [
      { name: 'Первый', address: 'ул. Ленина, 1', phone: '+7 900 000-00-00', hours: '10–19', mapQuery: '' },
      { name: '', address: '' },
      ...Array.from({ length: 10 }, (_, i) => ({ name: `Магазин ${i}`, address: `Адрес ${i}` }))
    ]
  });
  assert.equal(s.brandName, 'Тест');
  assert.equal(s.vkUrl, M.DEFAULT_SETTINGS.vkUrl);
  assert.equal(s.phone, M.DEFAULT_SETTINGS.phone);
  assert.equal(s.heroTitle, M.DEFAULT_SETTINGS.heroTitle);
  assert.equal(s.stores.length, 6);
  assert.equal(new Set(s.stores.map((x) => x.id)).size, 6);
  assert.equal(s.stores[0].mapQuery, 'ул. Ленина, 1, Глазов');
  const empty = M.normalizeSettings({ stores: [] });
  assert.equal(empty.stores.length, 0);
  const https = M.normalizeSettings({ vkUrl: 'https://vk.com/zooglazov' });
  assert.equal(https.vkUrl, 'https://vk.com/zooglazov');
});
