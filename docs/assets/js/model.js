/*
 * Общая модель контента сайта «Братец Кролик — всё о животных».
 * Работает и в Node.js (require), и в браузере (window.ZooModel) —
 * используется сервером, тестами, статической сборкой для GitHub Pages.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('node:crypto'));
  } else {
    root.ZooModel = factory(null);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (nodeCrypto) {
'use strict';

function randomHex(bytes) {
  if (nodeCrypto && typeof nodeCrypto.randomBytes === 'function') return nodeCrypto.randomBytes(bytes).toString('hex');
  const arr = new Uint8Array(bytes);
  if (typeof crypto !== 'undefined' && crypto && typeof crypto.getRandomValues === 'function') crypto.getRandomValues(arr);
  else for (let i = 0; i < bytes; i++) arr[i] = Math.floor(Math.random() * 256);
  let out = '';
  for (let i = 0; i < bytes; i++) out += arr[i].toString(16).padStart(2, '0');
  return out;
}

const CATEGORY_COLORS = [
  { id: 'coral', label: 'Апельсин' },
  { id: 'amber', label: 'Лимон' },
  { id: 'leaf', label: 'Бирюза' },
  { id: 'sky', label: 'Небо' },
  { id: 'indigo', label: 'Кобальт' },
  { id: 'violet', label: 'Сирень' },
  { id: 'rose', label: 'Фуксия' },
  { id: 'teal', label: 'Аква' }
];
const CATEGORY_COLOR_IDS = CATEGORY_COLORS.map((c) => c.id);

const DIFFICULTIES = ['Низкая', 'Средняя', 'Высокая'];
const ACTIVITIES = ['Спокойная', 'Умеренная', 'Высокая'];
const NOISE_LEVELS = ['Тихая', 'Умеренная', 'Громкая'];

const CARE_ICONS = [
  { id: 'home', label: 'Жильё' },
  { id: 'food', label: 'Питание' },
  { id: 'brush', label: 'Уход и гигиена' },
  { id: 'activity', label: 'Активность и игры' },
  { id: 'heart', label: 'Здоровье' },
  { id: 'drop', label: 'Вода' },
  { id: 'sun', label: 'Свет и тепло' },
  { id: 'shield', label: 'Безопасность' },
  { id: 'users', label: 'Общение' }
];
const CARE_ICON_IDS = CARE_ICONS.map((i) => i.id);

const ANIMAL_STATUSES = [
  { id: 'draft', label: 'Черновик' },
  { id: 'published', label: 'Опубликовано' }
];

class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = 'ValidationError';
    this.field = field || null;
  }
}

/* ---------- базовые очистители ---------- */
function isObj(v) {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
}

function primitiveString(value) {
  return (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') ? String(value) : '';
}

function cleanText(value, max) {
  const s = primitiveString(value)
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return max && s.length > max ? s.slice(0, max).trim() : s;
}

function cleanMultiline(value, max) {
  let s = primitiveString(value)
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  if (max && s.length > max) s = s.slice(0, max).trim();
  return s;
}

const URL_MAX = 600;

function cleanUrl(value, opts) {
  const allowRelative = !opts || opts.relative !== false;
  const s = String(value == null ? '' : value).trim();
  if (!s || s.length > URL_MAX) return '';
  if (/[\s<>"'`\\]/.test(s)) return '';
  if (/^https?:\/\/[A-Za-z0-9\u0400-\u04ff._~:/?#[\]@!$&'()*+,;=%-]+$/i.test(s)) {
    try {
      const parsed = new URL(s);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') return s;
    } catch (err) { return ''; }
    return '';
  }
  if (allowRelative && /^\/(?!\/)[A-Za-z0-9_\-./%]+$/.test(s)) return s;
  return '';
}

function cleanImage(value) {
  const s = String(value == null ? '' : value).trim();
  // data:-URL изображения допустимы для статической демо-версии (загрузка без сервера)
  if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s) && s.length <= 9 * 1024 * 1024) return s;
  return cleanUrl(s, { relative: true });
}

function cleanBool(value) {
  return value === true || value === 1 || value === '1' || value === 'true' || value === 'on';
}

function cleanList(value, maxItems, maxLen, opts) {
  if (!Array.isArray(value)) return [];
  const out = [];
  const seen = new Set();
  const unique = !opts || opts.unique !== false;
  for (const item of value) {
    const s = (opts && opts.multiline ? cleanMultiline(item, maxLen) : cleanText(item, maxLen));
    if (!s) continue;
    const key = s.toLowerCase();
    if (unique && seen.has(key)) continue;
    seen.add(key);
    out.push(s);
    if (out.length >= maxItems) break;
  }
  return out;
}

/* ---------- транслитерация и slug ---------- */
const TRANSLIT = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'j',
  к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f',
  х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya'
};

function slugify(value, fallback) {
  const s = primitiveString(value).toLowerCase();
  let out = '';
  for (const ch of s) {
    if (Object.prototype.hasOwnProperty.call(TRANSLIT, ch)) out += TRANSLIT[ch];
    else if (/[a-z0-9]/.test(ch)) out += ch;
    else out += '-';
  }
  out = out.replace(/-+/g, '-').replace(/^-+|-+$/g, '').slice(0, 72).replace(/-+$/g, '');
  return out || fallback || 'animal';
}

function uniqueSlug(base, taken, maxLen) {
  const limit = maxLen || 70;
  let slug = base.slice(0, limit).replace(/-+$/g, '') || 'animal';
  if (!taken.has(slug)) return slug;
  let n = 2;
  while (n < 1000) {
    const suffix = `-${n}`;
    const candidate = `${slug.slice(0, limit - suffix.length).replace(/-+$/g, '')}${suffix}`;
    if (!taken.has(candidate)) return candidate;
    n += 1;
  }
  return `${slug.slice(0, limit - 7)}-${randomHex(2)}`;
}

function makeId(prefix, taken) {
  for (let i = 0; i < 20; i++) {
    const id = `${prefix}-${randomHex(4)}`;
    if (!taken.has(id)) return id;
  }
  return `${prefix}-${Date.now().toString(36)}`;
}

function validId(value) {
  return typeof value === 'string' && /^[a-z0-9][a-z0-9-]{1,48}$/.test(value);
}

function isoNow(now) {
  const d = now ? new Date(now) : new Date();
  return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

/* ---------- нормализация ---------- */
const DEFAULT_SETTINGS = {
  brandName: 'Братец Кролик',
  brandTagline: 'всё о животных',
  heroEyebrow: 'Энциклопедия питомцев от «Братца Кролика»',
  heroTitle: 'Всё о животных —',
  heroAccent: 'просто и с любовью',
  heroText: 'Характер, уход, питание и честные ожидания — в понятных карточках. Помогаем выбрать питомца, с которым вам будет хорошо.',
  phone: '+7 (912) 444-50-62',
  vkUrl: 'https://vk.ru/zooglazov',
  seoTitle: 'Братец Кролик — всё о животных',
  seoDescription: 'Понятная энциклопедия домашних животных от зоомагазинов «Братец Кролик» в Глазове: характер, уход, питание и советы по выбору питомца.',
  footerNote: 'Сделано с любовью к животным в Глазове',
  stores: [
    { name: 'Магазин № 1', address: 'ул. Кирова, 10в', phone: '+7 (912) 444-50-62', hours: 'Ежедневно, 09:00–20:00', mapQuery: 'Глазов, улица Кирова, 10в' },
    { name: 'Магазин № 2', address: 'ул. Кирова, 72а', phone: '+7 (912) 444-39-12', hours: 'Ежедневно, 09:00–20:00', mapQuery: 'Глазов, улица Кирова, 72а' },
    { name: 'Магазин «Братец Кролик»', address: 'ул. Калинина, 2а', phone: '+7 (912) 014-10-72', hours: 'Ежедневно, 09:00–20:00', mapQuery: 'Глазов, улица Калинина, 2а' }
  ]
};

function normalizeStore(raw, taken, index) {
  if (!isObj(raw)) return null;
  const name = cleanText(raw.name, 80);
  const address = cleanText(raw.address, 160);
  if (!name && !address) return null;
  return {
    id: validId(raw.id) && !taken.has(raw.id) ? raw.id : makeId('store', taken),
    name: name || `Магазин № ${index + 1}`,
    address,
    phone: cleanText(raw.phone, 40),
    hours: cleanText(raw.hours, 100),
    mapQuery: cleanText(raw.mapQuery, 180) || (address ? `${address}, Глазов` : '')
  };
}

function normalizeSettings(raw) {
  const s = isObj(raw) ? raw : {};
  const base = DEFAULT_SETTINGS;
  const storesRaw = Array.isArray(s.stores) ? s.stores : base.stores;
  const taken = new Set();
  const stores = [];
  for (let i = 0; i < storesRaw.length && stores.length < 6; i++) {
    const store = normalizeStore(storesRaw[i], taken, stores.length);
    if (store) { taken.add(store.id); stores.push(store); }
  }
  const vk = cleanUrl(s.vkUrl, { relative: false });
  return {
    brandName: cleanText(s.brandName, 80) || base.brandName,
    brandTagline: cleanText(s.brandTagline, 80) || base.brandTagline,
    heroEyebrow: cleanText(s.heroEyebrow, 120) || base.heroEyebrow,
    heroTitle: cleanText(s.heroTitle, 120) || base.heroTitle,
    heroAccent: cleanText(s.heroAccent, 80) || base.heroAccent,
    heroText: cleanMultiline(s.heroText, 500) || base.heroText,
    phone: cleanText(s.phone, 40) || base.phone,
    vkUrl: vk || base.vkUrl,
    seoTitle: cleanText(s.seoTitle, 80) || base.seoTitle,
    seoDescription: cleanText(s.seoDescription, 300) || base.seoDescription,
    footerNote: cleanText(s.footerNote, 200) || base.footerNote,
    stores
  };
}

function normalizeCategory(raw, takenIds, takenSlugs) {
  if (!isObj(raw)) return null;
  const name = cleanText(raw.name, 60);
  if (!name) return null;
  const baseSlug = slugify(raw.slug || name, 'category');
  const slug = uniqueSlug(baseSlug, takenSlugs, 40);
  let id = validId(raw.id) && !takenIds.has(raw.id) ? raw.id : null;
  if (!id) {
    const fromSlug = slugify(raw.slug || name, 'category').slice(0, 40).replace(/-+$/g, '');
    id = (!takenIds.has(fromSlug) && validId(fromSlug)) ? fromSlug : makeId('cat', takenIds);
  }
  return {
    id,
    slug,
    name,
    emoji: cleanText(raw.emoji, 8) || '🐾',
    color: CATEGORY_COLOR_IDS.includes(raw.color) ? raw.color : 'leaf',
    description: cleanText(raw.description, 200)
  };
}

function normalizeFacts(raw) {
  const f = isObj(raw) ? raw : {};
  return {
    lifespan: cleanText(f.lifespan, 40),
    size: cleanText(f.size, 60),
    weight: cleanText(f.weight, 50),
    difficulty: DIFFICULTIES.includes(f.difficulty) ? f.difficulty : 'Средняя',
    activity: ACTIVITIES.includes(f.activity) ? f.activity : 'Умеренная',
    noise: NOISE_LEVELS.includes(f.noise) ? f.noise : 'Умеренная'
  };
}

function normalizeCare(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const item of raw) {
    if (!isObj(item)) continue;
    const title = cleanText(item.title, 60);
    const text = cleanMultiline(item.text, 1200);
    if (!title && !text) continue;
    out.push({
      icon: CARE_ICON_IDS.includes(item.icon) ? item.icon : 'paw',
      title,
      text
    });
    if (out.length >= 8) break;
  }
  return out;
}

function normalizeAnimal(raw, ctx) {
  const strict = Boolean(ctx && ctx.strict);
  const now = ctx && ctx.now;
  const categoryIds = (ctx && ctx.categoryIds) || new Set();
  if (!isObj(raw)) {
    if (strict) throw new ValidationError('Некорректный формат карточки животного', 'animals');
    return null;
  }
  const name = cleanText(raw.name, 80);
  if (!name) {
    if (strict) throw new ValidationError('Укажите название животного', 'name');
    return null;
  }
  let categoryId = cleanText(raw.categoryId, 60);
  if (!categoryIds.has(categoryId)) {
    if (strict) throw new ValidationError(`Выберите категорию для карточки «${name}»`, 'categoryId');
    categoryId = '';
  }
  if (!categoryId) {
    if (strict) throw new ValidationError(`Выберите категорию для карточки «${name}»`, 'categoryId');
    return null;
  }
  const baseSlug = slugify(raw.slug || name, 'animal');
  const image = cleanImage(raw.image);
  const gallery = [];
  if (Array.isArray(raw.gallery)) {
    for (const g of raw.gallery) {
      const u = cleanImage(g);
      if (u && u !== image && !gallery.includes(u)) gallery.push(u);
      if (gallery.length >= 4) break;
    }
  }
  const createdAt = cleanText(raw.createdAt, 40) || isoNow(now);
  const updatedAt = cleanText(raw.updatedAt, 40) || createdAt;
  const takenIds = (ctx && ctx.takenIds) || new Set();
  return {
    id: validId(raw.id) ? raw.id : makeId('a', takenIds),
    slug: baseSlug,
    name,
    latin: cleanText(raw.latin, 100),
    categoryId,
    tagline: cleanText(raw.tagline, 240),
    description: cleanMultiline(raw.description, 8000),
    image,
    gallery,
    imageAlt: cleanText(raw.imageAlt, 160),
    status: raw.status === 'published' ? 'published' : 'draft',
    featured: cleanBool(raw.featured),
    tags: cleanList(raw.tags, 8, 30),
    facts: normalizeFacts(raw.facts),
    character: cleanList(raw.character, 10, 160),
    care: normalizeCare(raw.care),
    health: cleanMultiline(raw.health, 2000),
    suitable: cleanList(raw.suitable, 8, 180),
    notSuitable: cleanList(raw.notSuitable, 8, 180),
    factsList: cleanList(raw.factsList, 10, 260, { unique: false }),
    checklist: cleanList(raw.checklist, 12, 140),
    seoTitle: cleanText(raw.seoTitle, 80),
    seoDescription: cleanText(raw.seoDescription, 200),
    createdAt,
    updatedAt
  };
}

function normalizeContent(raw, opts) {
  const strict = Boolean(opts && opts.strict);
  const now = opts && opts.now;
  if (!isObj(raw)) throw new ValidationError('Некорректный формат контента');
  if (raw.categories !== undefined && !Array.isArray(raw.categories)) throw new ValidationError('Некорректный список категорий', 'categories');
  if (raw.animals !== undefined && !Array.isArray(raw.animals)) throw new ValidationError('Некорректный список животных', 'animals');

  const settings = normalizeSettings(raw.settings);

  const categories = [];
  const takenCatIds = new Set();
  const takenCatSlugs = new Set();
  for (const rawCat of Array.isArray(raw.categories) ? raw.categories : []) {
    const cat = normalizeCategory(rawCat, takenCatIds, takenCatSlugs);
    if (!cat) continue;
    takenCatIds.add(cat.id);
    takenCatSlugs.add(cat.slug);
    categories.push(cat);
    if (categories.length >= 24) break;
  }
  if (strict && categories.length === 0) throw new ValidationError('Добавьте хотя бы одну категорию', 'categories');

  const categoryIds = new Set(categories.map((c) => c.id));
  const animals = [];
  const takenIds = new Set();
  const takenSlugs = new Set();
  const rawAnimals = Array.isArray(raw.animals) ? raw.animals : [];
  for (const rawAnimal of rawAnimals) {
    let candidate = rawAnimal;
    if (isObj(rawAnimal)) {
      // при нестрогой загрузке старых данных подставляем первую категорию, чтобы не потерять карточку
      if (!strict && categoryIds.size > 0 && !categoryIds.has(cleanText(rawAnimal.categoryId, 60))) {
        candidate = Object.assign({}, rawAnimal, { categoryId: categories[0].id });
      }
      if (isObj(candidate) && validId(candidate.id) && takenIds.has(candidate.id)) {
        candidate = Object.assign({}, candidate, { id: '' });
      }
    }
    const animal = normalizeAnimal(candidate, { strict, now, categoryIds, takenIds });
    if (!animal) continue;
    takenIds.add(animal.id);
    animal.slug = uniqueSlug(animal.slug, takenSlugs, 72);
    takenSlugs.add(animal.slug);
    animals.push(animal);
    if (animals.length >= 200) break;
  }

  return {
    version: Number.isInteger(raw.version) && raw.version > 0 ? raw.version : 1,
    updatedAt: cleanText(raw.updatedAt, 40) || isoNow(now),
    settings,
    categories,
    animals
  };
}

function publicContent(content) {
  return {
    version: content.version,
    updatedAt: content.updatedAt,
    settings: content.settings,
    categories: content.categories,
    animals: content.animals.filter((a) => a.status === 'published')
  };
}

function adminMeta() {
  return {
    careIcons: CARE_ICONS,
    categoryColors: CATEGORY_COLORS,
    difficulties: DIFFICULTIES,
    activities: ACTIVITIES,
    noiseLevels: NOISE_LEVELS,
    statuses: ANIMAL_STATUSES
  };
}

return {
  CATEGORY_COLORS,
  CATEGORY_COLOR_IDS,
  DIFFICULTIES,
  ACTIVITIES,
  NOISE_LEVELS,
  CARE_ICONS,
  CARE_ICON_IDS,
  ANIMAL_STATUSES,
  DEFAULT_SETTINGS,
  ValidationError,
  isObj,
  cleanText,
  cleanMultiline,
  cleanUrl,
  cleanImage,
  cleanBool,
  cleanList,
  slugify,
  uniqueSlug,
  validId,
  normalizeSettings,
  normalizeCategory,
  normalizeAnimal,
  normalizeContent,
  publicContent,
  adminMeta
};
});
