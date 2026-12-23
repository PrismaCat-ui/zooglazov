/* Братец Кролик — всё о животных · публичный SPA */
(() => {
  'use strict';

  const ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/>',
    'arrow-right': '<path d="M4 12h16M13 5l7 7-7 7"/>',
    'arrow-left': '<path d="M20 12H4M11 5l-7 7 7 7"/>',
    'arrow-up-right': '<path d="M7 17 17 7M8 7h9v9"/>',
    'arrow-down': '<path d="M12 4v16M5 13l7 7 7-7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    paw: '<circle cx="6.3" cy="10.2" r="1.7"/><circle cx="10.2" cy="6.3" r="1.7"/><circle cx="14.6" cy="6.3" r="1.7"/><circle cx="18.5" cy="10.2" r="1.7"/><path d="M12 11.3c-3 0-5.6 2.5-5.6 5.1 0 1.7 1.3 2.7 2.9 2.7 1.1 0 1.8-.4 2.7-.4s1.6.4 2.7.4c1.6 0 2.9-1 2.9-2.7 0-2.6-2.6-5.1-5.6-5.1Z"/>',
    home: '<path d="M3 10.8 12 3l9 7.8"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>',
    food: '<path d="M4 12h16l-1.6 6.2a2 2 0 0 1-1.9 1.4H7.5a2 2 0 0 1-1.9-1.4L4 12Z"/><path d="M3 12h18"/><path d="M9.5 8.5c0-1.6 1-2.1 1-3.7M14.5 8.5c0-1.6 1-2.1 1-3.7"/>',
    brush: '<path d="M14.5 4.5 19.5 9.5 10 19a2.1 2.1 0 0 1-3 0l-2-2a2.1 2.1 0 0 1 0-3l9.5-9.5Z"/><path d="m12.5 6.5 5 5"/><path d="M4 20.5h4"/>',
    activity: '<path d="M13 2 5 13h6l-1 9 8-11h-6l1-9Z"/>',
    bolt: '<path d="M13 2 5 13h6l-1 9 8-11h-6l1-9Z"/>',
    heart: '<path d="M20.8 5.6a5 5 0 0 0-7.1 0L12 7.3l-1.7-1.7a5 5 0 0 0-7.1 7.1L12 21l8.8-8.3a5 5 0 0 0 0-7.1Z"/>',
    drop: '<path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/>',
    shield: '<path d="M12 3 4.5 6v5.5c0 4.4 3 8.1 7.5 9.5 4.5-1.4 7.5-5.1 7.5-9.5V6L12 3Z"/><path d="m9 12 2 2 4-4"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M2.8 20c.4-3.3 2.8-5.4 6.2-5.4s5.8 2.1 6.2 5.4"/><path d="M16 5.2a3 3 0 0 1 0 5.7M18 14.8c2 .7 3.2 2.5 3.5 5.2"/>',
    phone: '<path d="M6.6 3h2.8l1.4 4.2-2 1.3a12 12 0 0 0 6.7 6.7l1.3-2L21 14.6v2.8A2.6 2.6 0 0 1 18.4 20 15.4 15.4 0 0 1 4 5.6 2.6 2.6 0 0 1 6.6 3Z"/>',
    'map-pin': '<path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
    vk: '<path d="M4 7.5h3.1c.4 2.8 1.8 4.9 3.2 5.8V7.5h2.9v4.7c1.2-.2 2.3-1.5 2.9-3.2h2.9c-.5 2.2-1.7 3.8-2.7 4.5 1 .6 2.4 2.3 3 4.1h-3.2c-.6-1.6-1.7-2.9-3-3.3v3.3H10c-3.6 0-6-3.4-6-8.6Z" fill="currentColor" stroke="none"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    star: '<path d="M12 2c.6 5.6 4.4 9.4 10 10-5.6.6-9.4 4.4-10 10-.6-5.6-4.4-9.4-10-10 5.6-.6 9.4-4.4 10-10Z" fill="currentColor" stroke="none"/>',
    size: '<path d="M3 12h18M3 12l4-4M3 12l4 4M21 12l-4-4M21 12l-4 4"/>',
    weight: '<path d="M5 20h14l1.7-10H3.3L5 20Z"/><path d="M8.5 10a3.5 3.5 0 0 1 7 0"/><path d="M12 6.5V4.8"/><circle cx="12" cy="3.8" r="1.1"/>',
    noise: '<path d="M4 9.5v5h3.5l4.5 3.8V5.7L7.5 9.5H4Z"/><path d="M15.5 9.2a4 4 0 0 1 0 5.6M18.3 6.4a8 8 0 0 1 0 11.2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8v.2"/>'
  };

  const DIFFICULTY_ORDER = { 'Низкая': 1, 'Средняя': 2, 'Высокая': 3 };
  const DIFFICULTY_LABEL = { 'Низкая': 'Уход: простой', 'Средняя': 'Уход: средний', 'Высокая': 'Уход: сложный' };
  const DIFFICULTY_OPTION = { 'Низкая': 'Низкая — просто', 'Средняя': 'Средняя', 'Высокая': 'Высокая' };
  const CARE_FALLBACK_ICONS = ['home', 'food', 'brush', 'activity', 'heart', 'drop', 'sun', 'shield', 'users', 'paw'];

  const STATIC_MODE = Boolean(window.__ZOO_STATIC__);
  const STATIC_BASE = (window.ZOO_STATIC_CONFIG && window.ZOO_STATIC_CONFIG.base) || '';

  const state = {
    content: null,
    catalog: { q: '', category: 'all', difficulty: 'all', sort: 'popular' },
    quiz: { step: 0, answers: {}, done: false }
  };

  function currentLocation() {
    if (STATIC_MODE) {
      const raw = location.hash.startsWith('#/') ? location.hash.slice(1) : '/';
      const qi = raw.indexOf('?');
      return { path: qi >= 0 ? raw.slice(0, qi) : raw, search: qi >= 0 ? raw.slice(qi) : '' };
    }
    return { path: location.pathname, search: location.search };
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  function icon(name, size = 18, cls = '') {
    const body = ICONS[name] || ICONS.paw;
    return `<svg class="icon ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  function plural(n, forms) {
    const abs = Math.abs(n) % 100;
    const last = abs % 10;
    if (abs > 10 && abs < 20) return forms[2];
    if (last > 1 && last < 5) return forms[1];
    if (last === 1) return forms[0];
    return forms[2];
  }

  function phoneHref(phone) {
    return 'tel:' + String(phone || '').replace(/[^+\d]/g, '');
  }

  function mapHref(query) {
    return 'https://yandex.ru/maps/?text=' + encodeURIComponent(query || '');
  }

  function csrfSafe(url) {
    return typeof url === 'string' && (/^(https?:\/\/|\/)/i.test(url));
  }

  function settings() { return state.content.settings; }
  function categories() { return state.content.categories; }
  function categoryById(id) { return categories().find((c) => c.id === id) || categories()[0] || { id: '', name: 'Животные', emoji: '🐾', color: 'leaf' }; }
  function publishedAnimals() { return state.content.animals.filter((a) => a.status === 'published'); }
  function animalBySlug(slug) { return publishedAnimals().find((a) => a.slug === slug); }
  function featuredAnimals() {
    const all = publishedAnimals();
    const featured = all.filter((a) => a.featured);
    const rest = all.filter((a) => !a.featured);
    return featured.concat(rest).slice(0, 6);
  }
  function levelClass(difficulty) {
    if (difficulty === 'Низкая') return 'level-dot';
    if (difficulty === 'Высокая') return 'level-dot level-dot--high';
    return 'level-dot level-dot--medium';
  }
  function paragraphs(text) {
    return String(text || '').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean)
      .map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
  }

  /* ---------- SEO / мета ---------- */
  function setMetaProp(selector, attr, value) {
    const el = document.head.querySelector(selector);
    if (el && value != null) el.setAttribute(attr, value);
  }
  function updateMeta({ title, description, image, type }) {
    document.title = title;
    setMetaProp('meta[name="description"]', 'content', description);
    setMetaProp('meta[property="og:title"]', 'content', title);
    setMetaProp('meta[property="og:description"]', 'content', description);
    setMetaProp('meta[property="og:url"]', 'content', location.href);
    setMetaProp('meta[name="twitter:title"]', 'content', title);
    setMetaProp('meta[name="twitter:description"]', 'content', description);
    if (type) setMetaProp('meta[property="og:type"]', 'content', type);
    if (image) {
      const abs = /^https?:\/\//i.test(image) ? image : location.origin + image;
      setMetaProp('meta[property="og:image"]', 'content', abs);
      setMetaProp('meta[name="twitter:image"]', 'content', abs);
    }
    const canonical = document.head.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', STATIC_MODE ? location.origin + STATIC_BASE + '/' : location.origin + location.pathname);
  }

  /* ---------- карточки ---------- */
  function animalCard(a, opts) {
    const o = opts || {};
    const cat = categoryById(a.categoryId);
    const tags = (a.tags || []).slice(0, 3).map((t) => `<span class="tag">${esc(t)}</span>`).join('');
    const media = a.image
      ? `<img src="${esc(a.image)}" alt="${esc(a.imageAlt || a.name)}" loading="lazy">`
      : `<div class="animal-card__placeholder" aria-hidden="true">${esc(cat.emoji)}</div>`;
    return `<article class="animal-card cat-${esc(cat.color)}">
      <a class="animal-card__link" href="#/animals/${esc(a.slug)}" data-link aria-label="${esc(a.name)} — открыть карточку">
        <div class="animal-card__media">
          ${media}
          <div class="animal-card__badges">
            <span class="badge badge--cat">${esc(cat.emoji)} ${esc(cat.name)}</span>
            ${o.showFeaturedBadge && a.featured ? `<span class="badge badge--featured">${icon('star', 12)} Выбор редакции</span>` : ''}
          </div>
          <span class="animal-card__arrow">${icon('arrow-up-right', 18)}</span>
        </div>
        <div class="animal-card__body">
          <h3 class="animal-card__title">${esc(a.name)}</h3>
          ${a.latin ? `<p class="animal-card__latin">${esc(a.latin)}</p>` : ''}
          <p class="animal-card__tagline">${esc(a.tagline || '')}</p>
          ${tags ? `<div class="tags">${tags}</div>` : ''}
          <div class="animal-card__foot">
            <span class="animal-card__meta">${icon('clock', 15)} ${esc(a.facts.lifespan || '—')}</span>
            <span class="animal-card__level"><i class="${levelClass(a.facts.difficulty)}"></i>${esc(DIFFICULTY_LABEL[a.facts.difficulty] || 'Уход')}</span>
          </div>
        </div>
      </a>
    </article>`;
  }

  /* ---------- оболочка ---------- */
  function logoHTML(light) {
    const s = settings();
    return `<a class="logo${light ? ' logo--light' : ''}" href="#/" data-link aria-label="${esc(s.brandName)} — на главную">
      <span class="logo__mark"><img src="/zooglazov/favicon.svg" width="46" height="46" alt=""></span>
      <span class="logo__text"><span class="logo__name">${esc(s.brandName)}</span><span class="logo__tag">${esc(s.brandTagline)}</span></span>
    </a>`;
  }

  function headerHTML() {
    return `<header class="header" id="header">
      <div class="container header__inner">
        ${logoHTML(false)}
        <nav class="nav" aria-label="Основная навигация">
          <a class="nav__link" href="#/" data-link data-nav="/">Главная</a>
          <a class="nav__link" href="#/animals" data-link data-nav="/animals">Животные</a>
          <a class="nav__link" href="#/pick" data-link data-nav="/pick">Подбор питомца</a>
          <a class="nav__link" href="#/stores" data-link data-nav="/stores">Магазины</a>
        </nav>
        <div class="header__actions">
          <a class="header__search" href="#/animals" data-link aria-label="Поиск по животным">${icon('search', 19)}</a>
          <a class="btn btn--dark header__cta" href="#/stores" data-link>Наши магазины ${icon('arrow-right', 16)}</a>
          <button class="burger" type="button" aria-label="Открыть меню" aria-expanded="false" aria-controls="mobile-menu"><span></span><span></span><span></span></button>
        </div>
      </div>
      <div class="mobile-menu" id="mobile-menu" hidden>
        <a class="mobile-menu__link" href="#/" data-link data-nav="/">Главная ${icon('arrow-up-right', 17)}</a>
        <a class="mobile-menu__link" href="#/animals" data-link data-nav="/animals">Животные ${icon('arrow-up-right', 17)}</a>
        <a class="mobile-menu__link" href="#/pick" data-link data-nav="/pick">Подбор питомца ${icon('arrow-up-right', 17)}</a>
        <a class="mobile-menu__link" href="#/stores" data-link data-nav="/stores">Магазины ${icon('arrow-up-right', 17)}</a>
        <div class="mobile-menu__foot">
          <a class="btn btn--dark btn--block" href="tel:${esc(phoneHref(settings().phone))}">${icon('phone', 17)} ${esc(settings().phone)}</a>
          <a class="mobile-menu__phone" href="${esc(settings().vkUrl)}" target="_blank" rel="noopener">Мы во ВКонтакте ${icon('arrow-up-right', 15)}</a>
        </div>
      </div>
    </header>`;
  }

  function footerHTML() {
    const s = settings();
    const cats = categories().slice(0, 6).map((c) => `<a href="#/animals?category=${esc(c.id)}" data-link>${esc(c.emoji)} ${esc(c.name)}</a>`).join('');
    const stores = (s.stores || []).map((st) => `<p>${esc(st.address || st.name)}${st.phone ? ` · <a href="tel:${esc(phoneHref(st.phone))}">${esc(st.phone)}</a>` : ''}</p>`).join('');
    return `<footer class="footer">
      <div class="container">
        <div class="footer__top">
          <div class="footer__col footer__col--brand">
            ${logoHTML(true)}
            <p class="footer__about">${esc(s.heroEyebrow)}. Помогаем узнать питомца получше и выбрать того, кто подойдёт именно вам.</p>
          </div>
          <div class="footer__col">
            <h4>Разделы</h4>
            <a href="#/" data-link>Главная</a>
            <a href="#/animals" data-link>Все животные</a>
            <a href="#/pick" data-link>Подбор питомца</a>
            <a href="#/stores" data-link>Магазины</a>
          </div>
          <div class="footer__col">
            <h4>Категории</h4>
            ${cats}
          </div>
          <div class="footer__col">
            <h4>Контакты</h4>
            ${stores}
            <a href="${esc(s.vkUrl)}" target="_blank" rel="noopener">Сообщество ВКонтакте ${icon('arrow-up-right', 13)}</a>
          </div>
        </div>
        <div class="footer__bottom">
          <span>© ${new Date().getFullYear()} ${esc(s.brandName)} · ${esc(s.footerNote)}</span>
          <span>Фото: Unsplash · <a href="/zooglazov/admin.html">Панель управления</a></span>
        </div>
      </div>
    </footer>`;
  }

  function updateNav(path) {
    const key = path === '/' ? '/' : '/' + path.split('/').filter(Boolean)[0];
    document.querySelectorAll('[data-nav]').forEach((el) => {
      const active = el.dataset.nav === key;
      el.classList.toggle('is-active', active);
      if (active) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current');
    });
  }

  function toggleMenu(force) {
    const menu = document.getElementById('mobile-menu');
    const btn = document.querySelector('.burger');
    if (!menu || !btn) return;
    const open = force === undefined ? menu.hidden : Boolean(force);
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    document.body.classList.toggle('menu-open', open);
  }

  /* ---------- главная ---------- */
  function renderHome() {
    const s = settings();
    const animals = publishedAnimals();
    const cats = categories();
    const feat = featuredAnimals();
    const storeCount = (s.stores || []).length;
    const countByCat = {};
    animals.forEach((a) => { countByCat[a.categoryId] = (countByCat[a.categoryId] || 0) + 1; });

    const catCards = cats.map((c) => {
      const n = countByCat[c.id] || 0;
      return `<a class="cat-card cat-${esc(c.color)}" href="#/animals?category=${esc(c.id)}" data-link>
        <span class="cat-card__watermark" aria-hidden="true">${esc(c.emoji)}</span>
        <span class="cat-card__emoji" aria-hidden="true">${esc(c.emoji)}</span>
        <span class="cat-card__body"><span class="cat-card__name">${esc(c.name)}</span><span class="cat-card__desc">${esc(c.description || '')}</span></span>
        <span class="cat-card__foot"><span class="cat-card__count">${n} ${plural(n, ['карточка', 'карточки', 'карточек'])}</span><span class="cat-card__arrow">${icon('arrow-up-right', 18)}</span></span>
      </a>`;
    }).join('');

    const featuredHTML = feat.map((a) => animalCard(a)).join('');

    const marqueeItems = ['Кошки', 'Собаки', 'Кролики', 'Птицы', 'Рыбы', 'Экзотика'];
    const marqueeGroup = `<div class="marquee__group">${marqueeItems.map((t) => `<span class="marquee__item">${t} ${icon('star', 13)}</span>`).join('')}</div>`;

    const storesRows = (s.stores || []).slice(0, 3).map((st, i) => `<a class="store-row" href="#/stores" data-link>
      <span class="store-row__num">${String(i + 1).padStart(2, '0')}</span>
      <span class="store-row__info"><strong>${esc(st.address || st.name)}</strong><span>${esc(st.hours || st.name)}</span></span>
      <span class="store-row__phone">${esc(st.phone || '')}</span>
    </a>`).join('');

    const rules = [
      { cls: 'cat-coral', icon: 'clock', title: 'Оцените время и бюджет', text: 'Прогулки, уборка, корм и ветеринар — это не разово, а каждый день на 10–20 лет вперёд.' },
      { cls: 'cat-leaf', icon: 'home', title: 'Проверьте жильё', text: 'Хватит ли места для вольера или комплекса? Согласны ли домочадцы? Нет ли аллергии у кого-то из семьи?' },
      { cls: 'cat-sky', icon: 'heart', title: 'Найдите врача заранее', text: 'Узнайте, есть ли в городе ветеринар, который работает с нужным видом животного, и сколько стоит осмотр.' },
      { cls: 'cat-amber', icon: 'shield', title: 'Запаситесь терпением', text: 'Первые недели — адаптация, ошибки и обучение. Питомец не обязан сразу стать идеальным.' }
    ];
    const rulesHTML = rules.map((r, i) => `<article class="rule-card ${r.cls}">
      <span class="rule-card__num">${String(i + 1).padStart(2, '0')}</span>
      <span class="rule-card__icon">${icon(r.icon, 22)}</span>
      <h3>${esc(r.title)}</h3>
      <p>${esc(r.text)}</p>
    </article>`).join('');

    return `<div class="home">
      <section class="hero">
        <div class="container hero__inner">
          <div class="hero__content">
            <div class="eyebrow"><span class="eyebrow__dot"></span>${esc(s.heroEyebrow)}</div>
            <h1 class="hero__title">${esc(s.heroTitle)} <span class="hero__accent">${esc(s.heroAccent)}</span></h1>
            <p class="hero__lead">${esc(s.heroText)}</p>
            <form class="hero-search" data-form="hero-search" role="search">
              <span class="hero-search__icon">${icon('search', 20)}</span>
              <input type="search" name="q" placeholder="Кого ищете?" aria-label="Поиск животного" autocomplete="off">
              <button class="btn btn--pink" type="submit">Найти ${icon('arrow-right', 17)}</button>
            </form>
            <div class="hero__chips">
              <span>Популярное:</span>
              <a href="#/animals?q=кролик" data-link>кролик</a>
              <a href="#/animals?q=кошка" data-link>кошка</a>
              <a href="#/animals?q=попугай" data-link>попугай</a>
              <a href="#/animals?category=ekzotika" data-link>экзотика</a>
            </div>
            <div class="hero__stats">
              <div class="hero__stat"><strong>${animals.length}</strong><span>${plural(animals.length, ['карточка', 'карточки', 'карточек'])} о питомцах</span></div>
              <div class="hero__stat"><strong>${cats.length}</strong><span>${plural(cats.length, ['категория', 'категории', 'категорий'])} животных</span></div>
              <div class="hero__stat"><strong>${storeCount}</strong><span>${plural(storeCount, ['магазин', 'магазина', 'магазинов'])} в Глазове</span></div>
            </div>
          </div>
          <div class="hero__art">
            <div class="hero-blob" aria-hidden="true"></div>
            <figure class="hero-photo"><img src="/zooglazov/assets/img/hero-rabbit.webp" alt="Декоративный кролик крупным планом" width="376" height="496"></figure>
            <div class="hero-float hero-float--cat">
              <img src="/zooglazov/assets/img/hero-cat.webp" alt="" width="52" height="52">
              <div><span>Кошка домашняя</span><small>12–18 лет рядом</small></div>
            </div>
            <div class="hero-float hero-float--dog">
              <img src="/zooglazov/assets/img/hero-corgi.webp" alt="" width="48" height="48">
              <div><span>Для новичков</span><small>${animals.length} понятных гидов</small></div>
            </div>
            <div class="hero-sticker" aria-hidden="true">${icon('star', 20)}<strong>выбираем<br>с любовью</strong></div>
            <span class="hero-art__spark hero-art__spark--1" aria-hidden="true">${icon('star', 30)}</span>
            <span class="hero-art__spark hero-art__spark--2" aria-hidden="true">${icon('star', 26)}</span>
          </div>
        </div>
      </section>

      <div class="marquee" aria-hidden="true"><div class="marquee__track">${marqueeGroup}${marqueeGroup}</div></div>

      <section class="section">
        <div class="container">
          <div class="section-head">
            <div><p class="kicker">Навигатор</p><h2 class="h2">Кто поселится у вас дома?</h2></div>
            <p class="section-head__note">Выберите категорию — покажем питомцев, их характер и особенности ухода в понятных карточках.</p>
          </div>
          <div class="cat-grid">${catCards}</div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="panel">
            <div class="section-head">
              <div><p class="kicker kicker--pink">Выбор редакции</p><h2 class="h2">С чего начать знакомство</h2></div>
              <a class="link-more" href="#/animals" data-link>Все животные ${icon('arrow-right', 16)}</a>
            </div>
            <div class="animal-grid">${featuredHTML}</div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="quiz-cta">
            <div class="quiz-cta__text">
              <p class="kicker kicker--lime">Подбор за минуту</p>
              <h2>Не знаете, кого выбрать?</h2>
              <p>Ответьте на четыре простых вопроса о своём образе жизни — мы подскажем двух питомцев, которые подойдут именно вам.</p>
              <a class="btn btn--lime" href="#/pick" data-link>Подобрать питомца ${icon('arrow-right', 17)}</a>
            </div>
            <div class="quiz-cta__art" aria-hidden="true">
              <div class="quiz-polaroid quiz-polaroid--1"><img src="/zooglazov/assets/img/animals/meyn-kun-2.webp" alt=""><span>Мурчит</span></div>
              <div class="quiz-polaroid quiz-polaroid--2"><img src="/zooglazov/assets/img/animals/krolik-2.webp" alt=""><span>Прыгает</span></div>
              <div class="quiz-polaroid quiz-polaroid--3"><img src="/zooglazov/assets/img/animals/eublefar.webp" alt=""><span>Удивляет</span></div>
              <div class="quiz-badge"><strong>4</strong><span>вопроса</span></div>
            </div>
          </div>
        </div>
      </section>

      <section class="section" id="care">
        <div class="container">
          <div class="section-head">
            <div><p class="kicker">Памятка</p><h2 class="h2">Прежде чем завести питомца</h2></div>
            <p class="section-head__note">Четыре вопроса, которые стоит честно задать себе до покупки, а не после.</p>
          </div>
          <div class="rules-grid">${rulesHTML}</div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="stores-panel">
            <div class="stores-panel__intro">
              <p class="kicker">Мы рядом</p>
              <h2>Приходите знакомиться и задавать вопросы</h2>
              <p>В магазинах «${esc(s.brandName)}» в Глазове поможем выбрать питомца, подберём корм и всё необходимое для ухода.</p>
              <div class="stores-panel__actions">
                <a class="btn btn--dark" href="tel:${esc(phoneHref(s.phone))}">${icon('phone', 17)} ${esc(s.phone)}</a>
                <a class="btn btn--vk" href="${esc(s.vkUrl)}" target="_blank" rel="noopener">${icon('vk', 18)} Мы во ВКонтакте</a>
              </div>
            </div>
            <div class="stores-panel__list">
              ${storesRows || '<p style="color:var(--muted)">Адреса магазинов скоро появятся.</p>'}
            </div>
          </div>
        </div>
      </section>
    </div>`;
  }

  /* ---------- каталог ---------- */
  function normalizeCatalogFromUrl() {
    const p = new URLSearchParams(currentLocation().search);
    const rawCat = p.get('category') || 'all';
    const foundCat = categories().find((c) => c.id === rawCat || c.slug === rawCat);
    const difficulty = ['Низкая', 'Средняя', 'Высокая'].includes(p.get('difficulty')) ? p.get('difficulty') : 'all';
    const sort = ['popular', 'name', 'easy'].includes(p.get('sort')) ? p.get('sort') : 'popular';
    return {
      q: (p.get('q') || '').slice(0, 80),
      category: foundCat ? foundCat.id : 'all',
      difficulty,
      sort
    };
  }

  function filterCatalog() {
    let list = publishedAnimals();
    const { q, category, difficulty, sort } = state.catalog;
    if (category !== 'all') list = list.filter((a) => a.categoryId === category);
    if (difficulty !== 'all') list = list.filter((a) => a.facts.difficulty === difficulty);
    const needle = q.trim().toLowerCase();
    if (needle) {
      list = list.filter((a) => {
        const cat = categoryById(a.categoryId);
        return [a.name, a.latin, a.tagline, a.description, cat.name, (a.tags || []).join(' ')].join(' ').toLowerCase().includes(needle);
      });
    }
    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    else if (sort === 'easy') {
      list.sort((a, b) => (DIFFICULTY_ORDER[a.facts.difficulty] || 2) - (DIFFICULTY_ORDER[b.facts.difficulty] || 2) || a.name.localeCompare(b.name, 'ru'));
    } else {
      list.sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return list;
  }

  function hasActiveCatalogFilters() {
    const c = state.catalog;
    return Boolean(c.q.trim()) || c.category !== 'all' || c.difficulty !== 'all' || c.sort !== 'popular';
  }

  function syncCatalogUrl() {
    const c = state.catalog;
    const p = new URLSearchParams();
    if (c.q.trim()) p.set('q', c.q.trim());
    if (c.category !== 'all') p.set('category', c.category);
    if (c.difficulty !== 'all') p.set('difficulty', c.difficulty);
    if (c.sort !== 'popular') p.set('sort', c.sort);
    const qs = p.toString();
    if (STATIC_MODE) history.replaceState({}, '', '#/animals' + (qs ? '?' + qs : ''));
    else history.replaceState({}, '', '/animals' + (qs ? '?' + qs : ''));
  }

  function renderCatalog() {
    state.catalog = normalizeCatalogFromUrl();
    const c = state.catalog;
    const animals = publishedAnimals();
    const countByCat = {};
    animals.forEach((a) => { countByCat[a.categoryId] = (countByCat[a.categoryId] || 0) + 1; });
    const chipHTML = [
      `<button class="chip" type="button" data-cat="all" aria-pressed="false">Все <span class="chip__count">${animals.length}</span></button>`,
      ...categories().map((cat) => `<button class="chip" type="button" data-cat="${esc(cat.id)}" aria-pressed="false">${esc(cat.emoji)} ${esc(cat.name)} <span class="chip__count">${countByCat[cat.id] || 0}</span></button>`)
    ].join('');

    return `<div class="catalog-page">
      <div class="page-top"><div class="container"><nav class="breadcrumbs" aria-label="Хлебные крошки"><a href="#/" data-link>Главная</a><span class="breadcrumbs__sep">/</span><span class="breadcrumbs__current">Животные</span></nav></div></div>
      <div class="container">
        <div class="page-hero cat-leaf">
          <span class="page-hero__watermark" aria-hidden="true">🐾</span>
          <div class="page-hero__inner">
            <div>
              <p class="kicker">Каталог знаний</p>
              <h1>Животные</h1>
              <p class="lead">Характер, уход, питание и честные ожидания — выбирайте питомца по карточке, а не по картинке.</p>
            </div>
            <div class="page-hero__deco" aria-hidden="true">🐾</div>
          </div>
        </div>
        <form class="filters" id="catalog-filters" role="search" aria-label="Фильтры каталога" autocomplete="off">
          <div class="filters__row">
            <label class="search-field">
              ${icon('search', 20)}
              <input id="catalog-search" type="search" placeholder="Поиск по названию, породе или привычкам" aria-label="Поиск по животным" value="${esc(c.q)}" maxlength="80">
            </label>
            <label class="select-field">
              <span>Сложность ухода</span>
              <select id="catalog-difficulty" aria-label="Сложность ухода">
                <option value="all">Любая</option>
                ${['Низкая', 'Средняя', 'Высокая'].map((d) => `<option value="${d}"${c.difficulty === d ? ' selected' : ''}>${DIFFICULTY_OPTION[d]}</option>`).join('')}
              </select>
            </label>
            <label class="select-field">
              <span>Сортировка</span>
              <select id="catalog-sort" aria-label="Сортировка">
                <option value="popular"${c.sort === 'popular' ? ' selected' : ''}>Сначала популярные</option>
                <option value="name"${c.sort === 'name' ? ' selected' : ''}>По алфавиту</option>
                <option value="easy"${c.sort === 'easy' ? ' selected' : ''}>Сначала простые в уходе</option>
              </select>
            </label>
          </div>
          <div class="chips" id="catalog-chips">${chipHTML}</div>
        </form>
        <div class="catalog__meta">
          <span id="catalog-count" aria-live="polite"></span>
          <button class="text-btn" type="button" id="catalog-reset" hidden>Сбросить фильтры</button>
        </div>
        <div class="animal-grid" id="catalog-grid"></div>
        <div class="catalog__empty" id="catalog-empty" hidden>
          <div class="catalog__empty-emoji">🐰</div>
          <h3>Никого не нашли</h3>
          <p>Попробуйте изменить запрос или сбросить фильтры — наверняка кто-то подходящий уже ждёт в каталоге.</p>
          <button class="btn btn--dark" type="button" id="catalog-empty-reset">Сбросить фильтры</button>
        </div>
      </div>
    </div>`;
  }

  function updateCatalogResults() {
    const grid = document.getElementById('catalog-grid');
    if (!grid) return;
    const c = state.catalog;
    const all = publishedAnimals();
    const list = filterCatalog();

    document.querySelectorAll('#catalog-chips .chip').forEach((chip) => {
      const active = chip.dataset.cat === c.category;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', String(active));
    });

    grid.innerHTML = list.map((a) => animalCard(a, { showFeaturedBadge: true })).join('');
    const empty = document.getElementById('catalog-empty');
    empty.hidden = list.length > 0;
    grid.hidden = list.length === 0;

    const count = document.getElementById('catalog-count');
    const filtered = Boolean(c.q.trim()) || c.category !== 'all' || c.difficulty !== 'all';
    if (filtered) {
      count.innerHTML = `Найдено: <strong>${list.length}</strong> ${plural(list.length, ['питомец', 'питомца', 'питомцев'])} из ${all.length}`;
    } else {
      count.innerHTML = `<strong>${all.length}</strong> ${plural(all.length, ['карточка', 'карточки', 'карточек'])} — выбирайте и читайте внимательно`;
    }
    document.getElementById('catalog-reset').hidden = !hasActiveCatalogFilters();
    syncCatalogUrl();
  }

  function bindCatalog() {
    const search = document.getElementById('catalog-search');
    const difficulty = document.getElementById('catalog-difficulty');
    const sort = document.getElementById('catalog-sort');
    const chips = document.getElementById('catalog-chips');
    const reset = document.getElementById('catalog-reset');
    const emptyReset = document.getElementById('catalog-empty-reset');
    const form = document.getElementById('catalog-filters');
    if (form) form.addEventListener('submit', (e) => e.preventDefault());

    search.addEventListener('input', () => { state.catalog.q = search.value; updateCatalogResults(); });
    difficulty.addEventListener('change', () => { state.catalog.difficulty = difficulty.value; updateCatalogResults(); });
    sort.addEventListener('change', () => { state.catalog.sort = sort.value; updateCatalogResults(); });
    chips.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      state.catalog.category = chip.dataset.cat || 'all';
      updateCatalogResults();
    });
    const doReset = () => {
      state.catalog = { q: '', category: 'all', difficulty: 'all', sort: 'popular' };
      search.value = '';
      difficulty.value = 'all';
      sort.value = 'popular';
      updateCatalogResults();
      search.focus();
    };
    reset.addEventListener('click', doReset);
    emptyReset.addEventListener('click', doReset);

    updateCatalogResults();
  }

  /* ---------- карточка животного ---------- */
  function renderDetail(slug) {
    const a = animalBySlug(slug);
    if (!a) { renderNotFound(); return false; }
    const cat = categoryById(a.categoryId);
    const s = settings();
    const images = [a.image, ...(a.gallery || [])].filter(Boolean);
    const facts = a.facts || {};
    const factItems = [
      ['clock', 'Срок жизни', facts.lifespan],
      ['size', 'Размер', facts.size],
      ['weight', 'Вес', facts.weight],
      ['paw', 'Сложность ухода', facts.difficulty],
      ['bolt', 'Активность', facts.activity],
      ['noise', 'Шумность', facts.noise]
    ];
    const factsHTML = factItems.map(([ic, label, value]) => `<div class="fact"><span class="fact__icon">${icon(ic, 19)}</span><div><small>${esc(label)}</small><strong>${esc(value || '—')}</strong></div></div>`).join('');

    const mainMedia = a.image
      ? `<img id="detail-main-image" src="${esc(a.image)}" alt="${esc(a.imageAlt || a.name)}" width="900" height="680">`
      : `<div class="detail-hero__placeholder" id="detail-main-placeholder" aria-hidden="true">${esc(cat.emoji)}</div>`;
    const galleryHTML = images.length > 1 ? `<div class="detail-gallery" role="group" aria-label="Фотографии питомца">
      ${images.map((src, i) => `<button class="detail-thumb${i === 0 ? ' is-active' : ''}" type="button" data-src="${esc(src)}" aria-label="Фото ${i + 1}"><img src="${esc(src)}" alt="" loading="lazy"></button>`).join('')}
    </div>` : '';

    const characterHTML = (a.character || []).length ? `<section>
      <h2 class="detail-h2">Характер и поведение</h2>
      <ul class="trait-grid">${a.character.map((t) => `<li>${icon('paw', 17)}<span>${esc(t)}</span></li>`).join('')}</ul>
    </section>` : '';

    const careBlocks = (a.care || []).filter((c) => c.title || c.text);
    const careHTML = (careBlocks.length || a.health) ? `<section>
      <h2 class="detail-h2">Уход и содержание</h2>
      ${careBlocks.length ? `<div class="care-grid">${careBlocks.map((c, i) => `<article class="care-card">
        <div class="care-card__head"><span class="care-card__icon">${icon(c.icon || CARE_FALLBACK_ICONS[i % CARE_FALLBACK_ICONS.length], 21)}</span><h3>${esc(c.title || 'Важно')}</h3></div>
        <p>${esc(c.text || '')}</p>
      </article>`).join('')}</div>` : ''}
      ${a.health ? `<div class="health-note"><span class="health-note__icon">${icon('heart', 21)}</span><div><h3>Здоровье и профилактика</h3><p>${esc(a.health)}</p></div></div>` : ''}
    </section>` : '';

    const factsListHTML = (a.factsList || []).length ? `<section class="facts-box">
      <h2 class="detail-h2">Интересные факты</h2>
      <ol class="facts-list">${a.factsList.map((f) => `<li><span>${esc(f)}</span></li>`).join('')}</ol>
    </section>` : '';

    const hasFit = (a.suitable || []).length || (a.notSuitable || []).length;
    const fitSingle = !(a.suitable || []).length || !(a.notSuitable || []).length;
    const fitHTML = hasFit ? `<section>
      <h2 class="detail-h2">Кому подойдёт этот питомец</h2>
      <div class="fit-grid${fitSingle ? ' fit-grid--one' : ''}">
        ${(a.suitable || []).length ? `<div class="fit-card fit-card--yes"><h3>${icon('check', 19)} Подойдёт, если вы</h3><ul>${a.suitable.map((t) => `<li>${icon('check', 15)}<span>${esc(t)}</span></li>`).join('')}</ul></div>` : ''}
        ${(a.notSuitable || []).length ? `<div class="fit-card fit-card--no"><h3>${icon('x', 18)} Лучше не стоит, если вы</h3><ul>${a.notSuitable.map((t) => `<li>${icon('x', 14)}<span>${esc(t)}</span></li>`).join('')}</ul></div>` : ''}
      </div>
    </section>` : '';

    const checklistHTML = (a.checklist || []).length ? `<div class="aside-card checklist-card" id="checklist">
      <h3>Что понадобится</h3>
      <p class="aside-card__sub">Чек-лист для первого похода в зоомагазин</p>
      <ul class="checklist">${a.checklist.map((t) => `<li><span class="checklist__mark">${icon('check', 13)}</span><span>${esc(t)}</span></li>`).join('')}</ul>
      <p class="checklist__note">Часть пунктов зависит от породы и возраста — уточните у консультанта в магазине.</p>
    </div>` : '';

    const sameCat = publishedAnimals().filter((x) => x.categoryId === a.categoryId && x.id !== a.id);
    const others = publishedAnimals().filter((x) => x.categoryId !== a.categoryId && x.id !== a.id);
    const similar = sameCat.concat(others).slice(0, 3);
    const similarHTML = similar.length ? `<section class="similar">
      <div class="container">
        <div class="section-head">
          <div><p class="kicker">Смотрите также</p><h2 class="h2">Похожие питомцы</h2></div>
          <a class="link-more" href="#/animals?category=${esc(cat.id)}" data-link>Все из категории «${esc(cat.name)}» ${icon('arrow-right', 16)}</a>
        </div>
        <div class="animal-grid">${similar.map((x) => animalCard(x)).join('')}</div>
      </div>
    </section>` : '';

    const title = a.seoTitle ? `${a.seoTitle} — ${s.brandName}` : `${a.name}: характер, уход и содержание — ${s.brandName}`;
    const description = a.seoDescription || a.tagline || s.seoDescription;
    updateMeta({ title, description, image: a.image, type: 'article' });

    document.getElementById('main').innerHTML = `<div class="detail-page">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Хлебные крошки">
          <a href="#/" data-link>Главная</a><span class="breadcrumbs__sep">/</span>
          <a href="#/animals" data-link>Животные</a><span class="breadcrumbs__sep">/</span>
          <a href="#/animals?category=${esc(cat.id)}" data-link>${esc(cat.name)}</a><span class="breadcrumbs__sep">/</span>
          <span class="breadcrumbs__current">${esc(a.name)}</span>
        </nav>
        <section class="detail-hero cat-${esc(cat.color)}">
          <div class="detail-hero__text">
            <div class="detail-hero__badges">
              <span class="pill pill--cat">${esc(cat.emoji)} ${esc(cat.name)}</span>
              ${a.featured ? `<span class="pill pill--featured">${icon('star', 12)} Выбор редакции</span>` : ''}
            </div>
            <h1>${esc(a.name)}</h1>
            ${a.latin ? `<p class="detail-hero__latin">${esc(a.latin)}</p>` : ''}
            <p class="detail-hero__tagline">${esc(a.tagline || '')}</p>
            ${(a.tags || []).length ? `<div class="tags detail-hero__tags">${a.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : ''}
            <div class="detail-hero__actions">
              <a class="btn btn--dark" href="${(a.checklist || []).length ? '#checklist' : '#about'}">${icon('arrow-down', 17)} Что понадобится</a>
              <a class="btn btn--ghost" href="#/stores" data-link>${icon('map-pin', 17)} Адреса магазинов</a>
            </div>
          </div>
          <div class="detail-hero__media">
            <figure class="detail-hero__photo">${mainMedia}</figure>
            <div class="detail-hero__stat detail-hero__stat--1"><span class="stat-icon">${icon('clock', 18)}</span><div><small>Живёт рядом</small><strong>${esc(facts.lifespan || '—')}</strong></div></div>
            <div class="detail-hero__stat detail-hero__stat--2"><span class="stat-icon">${icon('paw', 18)}</span><div><small>Сложность ухода</small><strong>${esc(facts.difficulty || '—')}</strong></div></div>
          </div>
        </section>
        ${galleryHTML}
        <div class="facts-bar">${factsHTML}</div>
        <div class="detail-body">
          <div class="detail-main">
            <section id="about">
              <h2 class="detail-h2">О виде</h2>
              <div class="prose">${paragraphs(a.description) || '<p>Описание скоро появится.</p>'}</div>
            </section>
            ${characterHTML}
            ${careHTML}
            ${factsListHTML}
            ${fitHTML}
          </div>
          <aside class="detail-aside">
            ${checklistHTML}
            <div class="aside-card aside-cta">
              <span class="aside-cta__emoji" aria-hidden="true">🐰</span>
              <h3>Соберём всё для питомца?</h3>
              <p>Приходите в «${esc(s.brandName)}» — подскажем, что выбрать для вашего питомца, и поможем с первых дней.</p>
              <a class="btn btn--lime btn--block" href="tel:${esc(phoneHref(s.phone))}">${icon('phone', 17)} ${esc(s.phone)}</a>
              <a class="aside-cta__link" href="#/stores" data-link>Адреса магазинов ${icon('arrow-right', 15)}</a>
            </div>
          </aside>
        </div>
      </div>
      ${similarHTML}
    </div>`;

    const gallery = document.querySelector('.detail-gallery');
    if (gallery) {
      gallery.addEventListener('click', (e) => {
        const btn = e.target.closest('.detail-thumb');
        if (!btn) return;
        const img = document.getElementById('detail-main-image');
        if (!img) return;
        img.src = btn.dataset.src;
        img.alt = a.imageAlt || a.name;
        gallery.querySelectorAll('.detail-thumb').forEach((b) => b.classList.toggle('is-active', b === btn));
      });
    }
    return true;
  }

  /* ---------- подбор питомца ---------- */
  function quizQuestions() {
    const catOptions = categories().map((c) => ({ value: c.id, emoji: c.emoji, label: c.name }));
    return [
      {
        id: 'experience', title: 'Какой у вас опыт с животными?', hint: 'Честный ответ поможет точнее подобрать питомца.',
        options: [
          { value: 'first', emoji: '🌱', label: 'Это мой первый питомец' },
          { value: 'some', emoji: '🙂', label: 'Небольшой опыт уже был' },
          { value: 'pro', emoji: '😎', label: 'Я опытный владелец' }
        ]
      },
      {
        id: 'time', title: 'Сколько времени готовы уделять питомцу?', hint: 'Каждый день, без выходных и отпусков.',
        options: [
          { value: 'little', emoji: '⏳', label: 'Минимум — 30–40 минут в день' },
          { value: 'medium', emoji: '🕰️', label: '1–2 часа в день' },
          { value: 'lots', emoji: '⚡', label: 'Много — хочу активного друга' }
        ]
      },
      {
        id: 'vibe', title: 'Какая атмосфера дома вам ближе?', hint: 'Шумность и активность питомца сильно влияют на быт.',
        options: [
          { value: 'quiet', emoji: '🌙', label: 'Тишина, покой и размеренность' },
          { value: 'active', emoji: '🎾', label: 'Игры, прогулки и движняк' },
          { value: 'social', emoji: '🎉', label: 'Ярко, шумно, эмоционально' }
        ]
      },
      {
        id: 'who', title: 'Кто вам ближе по духу?', hint: 'Можно выбрать категорию или довериться нашей подборке.', layout: 'grid',
        options: [{ value: 'any', emoji: '✨', label: 'Покажите лучшее из всех' }].concat(catOptions)
      }
    ];
  }

  const QUIZ_SCORES = {
    diff: {
      first: { 'Низкая': 3, 'Средняя': 1, 'Высокая': -2.5 },
      some: { 'Низкая': 2, 'Средняя': 2.5, 'Высокая': 0.5 },
      pro: { 'Низкая': 1, 'Средняя': 2, 'Высокая': 3 }
    },
    time: {
      little: { diff: { 'Низкая': 3, 'Средняя': 0, 'Высокая': -3 }, act: { 'Спокойная': 1, 'Умеренная': 1.5, 'Высокая': -1 } },
      medium: { diff: { 'Низкая': 1.5, 'Средняя': 2.5, 'Высокая': 0.5 }, act: { 'Спокойная': 1, 'Умеренная': 2, 'Высокая': 1.5 } },
      lots: { diff: { 'Низкая': 0.5, 'Средняя': 1.5, 'Высокая': 2.5 }, act: { 'Спокойная': 0.5, 'Умеренная': 1.5, 'Высокая': 3 } }
    },
    vibe: {
      quiet: { noise: { 'Тихая': 3, 'Умеренная': 1, 'Громкая': -2.5 }, act: { 'Спокойная': 1.5, 'Умеренная': 0.5, 'Высокая': -1 } },
      active: { noise: { 'Тихая': 0.5, 'Умеренная': 1, 'Громкая': 0 }, act: { 'Спокойная': 0, 'Умеренная': 2, 'Высокая': 3 } },
      social: { noise: { 'Тихая': 0, 'Умеренная': 1.5, 'Громкая': 2.5 }, act: { 'Спокойная': 0, 'Умеренная': 1, 'Высокая': 1.5 } }
    }
  };

  function recommendations(answers) {
    const exp = QUIZ_SCORES.diff[answers.experience] || QUIZ_SCORES.diff.first;
    const tm = QUIZ_SCORES.time[answers.time] || QUIZ_SCORES.time.medium;
    const vb = QUIZ_SCORES.vibe[answers.vibe] || QUIZ_SCORES.vibe.quiet;
    const who = answers.who || 'any';
    const all = publishedAnimals();
    const scored = all.map((a, index) => {
      const f = a.facts;
      let score = 0;
      score += exp[f.difficulty] || 0;
      score += tm.diff[f.difficulty] || 0;
      score += tm.act[f.activity] || 0;
      score += vb.noise[f.noise] || 0;
      score += vb.act[f.activity] || 0;
      score += who === 'any' ? 0.75 : (a.categoryId === who ? 4 : -0.25);
      if (a.featured) score += 0.2;
      const percent = Math.max(58, Math.min(98, Math.round(66 + score * 2.4)));
      return { animal: a, score, percent, index };
    });
    scored.sort((x, y) => y.score - x.score || Number(y.animal.featured) - Number(x.animal.featured) || x.index - y.index);
    return scored.slice(0, 2);
  }

  function reasonsFor(a) {
    const f = a.facts;
    const out = [];
    if (f.difficulty === 'Низкая') out.push('Простой уход');
    else if (f.difficulty === 'Средняя') out.push('Уход средней сложности');
    else out.push('Нужен опыт');
    if (f.activity === 'Спокойная') out.push('Спокойный характер');
    else if (f.activity === 'Умеренная') out.push('Умеренная активность');
    else out.push('Много энергии');
    if (f.noise === 'Тихая') out.push('Тихий питомец');
    else if (f.noise === 'Громкая') out.push('Бывает громко');
    if (f.lifespan) out.push(f.lifespan);
    return out.slice(0, 4);
  }

  function renderQuiz() {
    const el = document.getElementById('quiz');
    if (!el) return;
    const qs = quizQuestions();
    if (state.quiz.done) {
      const recs = recommendations(state.quiz.answers);
      const cards = recs.map(({ animal: a, percent }) => {
        const cat = categoryById(a.categoryId);
        return `<article class="rec-card cat-${esc(cat.color)}">
          <a class="rec-card__img" href="#/animals/${esc(a.slug)}" data-link aria-label="${esc(a.name)}">
            ${a.image ? `<img src="${esc(a.image)}" alt="${esc(a.imageAlt || a.name)}" loading="lazy">` : `<span class="rec-card__placeholder">${esc(cat.emoji)}</span>`}
          </a>
          <div class="rec-card__info">
            <div class="rec-card__top"><span class="rec-card__match">${icon('star', 12)} Совпадение ${percent}%</span><span class="rec-card__cat">${esc(cat.emoji)} ${esc(cat.name)}</span></div>
            <h3>${esc(a.name)}</h3>
            <p>${esc(a.tagline || '')}</p>
            <div class="rec-card__reasons">${reasonsFor(a).map((r) => `<span class="rec-reason">${icon('check', 11)} ${esc(r)}</span>`).join('')}</div>
            <a class="rec-card__link" href="#/animals/${esc(a.slug)}" data-link>Открыть карточку ${icon('arrow-right', 15)}</a>
          </div>
        </article>`;
      }).join('');
      el.innerHTML = `<div class="quiz-result">
        <div class="quiz-result__head">
          <span class="quiz-result__emoji" aria-hidden="true">🎉</span>
          <div><h2>Кажется, у нас есть совпадение!</h2><p>Мы выбрали двух питомцев, которые лучше всего подходят под ваши ответы. Изучите карточки — и прислушайтесь к себе.</p></div>
        </div>
        <div class="quiz-result__list">${cards}</div>
        <div class="quiz-result__actions">
          <button class="btn btn--ghost" type="button" data-quiz-restart>${icon('arrow-left', 16)} Пройти заново</button>
          <a class="btn btn--dark" href="#/animals" data-link>Смотреть всех животных ${icon('arrow-right', 16)}</a>
        </div>
      </div>`;
      return;
    }
    const q = qs[state.quiz.step];
    const step = state.quiz.step + 1;
    const percent = Math.round((step / qs.length) * 100);
    el.innerHTML = `<div class="quiz__top"><span>Вопрос ${step} из ${qs.length}</span><span>${percent}%</span></div>
      <div class="quiz__progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}" aria-label="Прогресс подбора"><div class="quiz__progress-fill" style="width:${percent}%"></div></div>
      <div class="quiz__body">
        <h2 class="quiz__question">${esc(q.title)}</h2>
        <p class="quiz__hint">${esc(q.hint)}</p>
        <div class="quiz__options${q.layout === 'grid' ? ' quiz__options--grid' : ''}">
          ${q.options.map((o) => `<button class="quiz-option" type="button" data-quiz-value="${esc(o.value)}"><span class="quiz-option__emoji" aria-hidden="true">${esc(o.emoji)}</span><span>${esc(o.label)}</span><span class="quiz-option__arrow">${icon('arrow-right', 17)}</span></button>`).join('')}
        </div>
      </div>
      <div class="quiz__nav">
        <button class="quiz__back" type="button" data-quiz-back${state.quiz.step === 0 ? ' hidden' : ''}>${icon('arrow-left', 16)} Назад</button>
        <span class="quiz__step-note">Без регистрации и звонков</span>
      </div>`;
  }

  function renderPick() {
    state.quiz = { step: 0, answers: {}, done: false };
    const s = settings();
    updateMeta({
      title: `Подобрать питомца — ${s.brandName}`,
      description: 'Ответьте на четыре простых вопроса — и мы подскажем, какие животные подойдут именно вам.',
      image: '/zooglazov/assets/img/hero-rabbit.webp',
      type: 'website'
    });
    const memoYes = [
      'Готовы ли вы к расходам на корм, уход и ветеринара каждый месяц?',
      'Есть ли у вас 1–2 часа в день на общение и уход?',
      'Согласны ли все домочадцы с появлением питомца?',
      'Можете ли обеспечить безопасное место и защиту окон?',
      'Знаете ли вы, какой ветеринар работает с выбранным видом?'
    ];
    const memoNo = [
      'Покупать питомца под влиянием эмоций или «потому что скучно»',
      'Дарить животное без согласия и подготовки будущего владельца',
      'Верить в «гипоаллергенных» кошек и собак — аллергены остаются',
      'Выбирать по милому видео, не прочитав про уход и сложности',
      'Заводить питомца, если через месяц вы уезжаете или переезжаете'
    ];
    return `<div class="pick-page">
      <div class="page-top"><div class="container"><nav class="breadcrumbs" aria-label="Хлебные крошки"><a href="#/" data-link>Главная</a><span class="breadcrumbs__sep">/</span><span class="breadcrumbs__current">Подбор питомца</span></nav></div></div>
      <div class="container">
        <div class="page-hero cat-violet">
          <span class="page-hero__watermark" aria-hidden="true">✨</span>
          <div class="page-hero__inner">
            <div>
              <p class="kicker">Подбор за минуту</p>
              <h1>Кто вам подойдёт?</h1>
              <p class="lead">Четыре вопроса о вашем опыте, времени и атмосфере дома — и мы покажем двух питомцев, с которых стоит начать знакомство.</p>
            </div>
            <div class="page-hero__deco" aria-hidden="true">✨</div>
          </div>
        </div>
        <div class="pick-layout">
          <section class="quiz" id="quiz" aria-live="polite"></section>
          <aside class="pick-aside">
            <div class="aside-card">
              <h3>Как это работает</h3>
              <p class="aside-card__sub">Без тестов на «идеального хозяина» — просто честная подсказка.</p>
              <ol class="how-list">
                <li><span class="how-list__num">1</span><span>Отвечаете на 4 вопроса о себе и своём ритме жизни.</span></li>
                <li><span class="how-list__num">2</span><span>Мы сравниваем ответы с особенностями всех питомцев из каталога.</span></li>
                <li><span class="how-list__num">3</span><span>Показываем двух кандидатов и объясняем, почему они подходят.</span></li>
              </ol>
            </div>
            <div class="aside-card aside-cta">
              <span class="aside-cta__emoji" aria-hidden="true">🐰</span>
              <h3>Хотите обсудить выбор?</h3>
              <p>Приходите в «${esc(s.brandName)}» или позвоните — расскажем о питомце честно и без давления.</p>
              <a class="btn btn--lime btn--block" href="tel:${esc(phoneHref(s.phone))}">${icon('phone', 17)} ${esc(s.phone)}</a>
              <a class="aside-cta__link" href="#/stores" data-link>Адреса магазинов ${icon('arrow-right', 15)}</a>
            </div>
          </aside>
        </div>
        <div class="pick-memo">
          <div class="pick-memo__col pick-memo__col--yes">
            <h2>${icon('check', 22)} Спросите себя</h2>
            <ul>${memoYes.map((t) => `<li>${icon('check', 15)}<span>${esc(t)}</span></li>`).join('')}</ul>
          </div>
          <div class="pick-memo__col pick-memo__col--no">
            <h2>${icon('x', 21)} Красные флаги</h2>
            <ul>${memoNo.map((t) => `<li>${icon('x', 14)}<span>${esc(t)}</span></li>`).join('')}</ul>
          </div>
        </div>
      </div>
    </div>`;
  }

  function bindPick() {
    const quiz = document.getElementById('quiz');
    if (!quiz) return;
    renderQuiz();
    quiz.addEventListener('click', (e) => {
      const restart = e.target.closest('[data-quiz-restart]');
      if (restart) {
        state.quiz = { step: 0, answers: {}, done: false };
        renderQuiz();
        return;
      }
      const back = e.target.closest('[data-quiz-back]');
      if (back) {
        if (state.quiz.step > 0) state.quiz.step -= 1;
        renderQuiz();
        return;
      }
      const option = e.target.closest('[data-quiz-value]');
      if (!option) return;
      const qs = quizQuestions();
      const current = qs[state.quiz.step];
      if (!current) return;
      state.quiz.answers[current.id] = option.dataset.quizValue;
      if (state.quiz.step >= qs.length - 1) state.quiz.done = true;
      else state.quiz.step += 1;
      renderQuiz();
      const rect = quiz.getBoundingClientRect();
      if (rect.top < 70) quiz.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* ---------- магазины ---------- */
  function renderStores() {
    const s = settings();
    updateMeta({
      title: `Магазины в Глазове — ${s.brandName}`,
      description: `Адреса, телефоны и режим работы зоомагазинов «${s.brandName}» в Глазове.`,
      image: '/zooglazov/assets/img/hero-rabbit.webp',
      type: 'website'
    });
    const colors = ['coral', 'leaf', 'sky', 'amber', 'violet', 'indigo'];
    const emojis = ['🐾', '🐰', '🐱', '🐶', '🦜', '🐠'];
    const stores = (s.stores || []).map((st, i) => {
      const color = colors[i % colors.length];
      const phone = st.phone ? `<a class="btn btn--dark btn--block" href="tel:${esc(phoneHref(st.phone))}">${icon('phone', 17)} ${esc(st.phone)}</a>` : '';
      const mapUrl = mapHref(st.mapQuery || (st.address ? `${st.address}, Глазов` : st.name));
      return `<article class="store-card cat-${color}">
        <span class="store-card__watermark" aria-hidden="true">${emojis[i % emojis.length]}</span>
        <div class="store-card__top"><span class="store-card__num">МАГАЗИН ${String(i + 1).padStart(2, '0')}</span><span class="store-card__emoji" aria-hidden="true">${emojis[i % emojis.length]}</span></div>
        <p class="store-card__name">${esc(st.name)}</p>
        <h2>${esc(st.address || 'Адрес уточняется')}</h2>
        ${st.hours ? `<p class="store-card__hours">${icon('clock', 17)} ${esc(st.hours)}</p>` : ''}
        <div class="store-card__spacer"></div>
        ${phone}
        <a class="store-card__map" href="${esc(mapUrl)}" target="_blank" rel="noopener">Проложить маршрут ${icon('arrow-up-right', 15)}</a>
      </article>`;
    }).join('');

    return `<div class="stores-page-wrap">
      <div class="page-top"><div class="container"><nav class="breadcrumbs" aria-label="Хлебные крошки"><a href="#/" data-link>Главная</a><span class="breadcrumbs__sep">/</span><span class="breadcrumbs__current">Магазины</span></nav></div></div>
      <div class="container">
        <div class="page-hero cat-amber">
          <span class="page-hero__watermark" aria-hidden="true">📍</span>
          <div class="page-hero__inner">
            <div>
              <p class="kicker">Мы рядом</p>
              <h1>Наши магазины в Глазове</h1>
              <p class="lead">Приходите за советом и всем необходимым для питомца. Мы любим животных и поможем выбрать без давления.</p>
            </div>
            <div class="page-hero__deco" aria-hidden="true">📍</div>
          </div>
        </div>
        <div class="stores-page">
          ${stores || '<div class="catalog__empty" style="grid-column:1/-1"><div class="catalog__empty-emoji">🐰</div><h3>Адреса скоро появятся</h3><p>Загляните чуть позже или напишите нам во ВКонтакте.</p></div>'}
        </div>
        <div class="stores-extra">
          <div>
            <p class="kicker kicker--lime">Будем на связи</p>
            <h2>Не знаете, с чего начать?</h2>
            <p>Напишите нам во ВКонтакте или позвоните — подскажем по выбору питомца, корма и ухода. А если удобнее лично, ждём в гости.</p>
            <div class="stores-extra__actions">
              <a class="btn btn--lime" href="tel:${esc(phoneHref(s.phone))}">${icon('phone', 17)} ${esc(s.phone)}</a>
              <a class="btn btn--vk" href="${esc(s.vkUrl)}" target="_blank" rel="noopener">${icon('vk', 18)} Написать во ВКонтакте</a>
            </div>
          </div>
          <ul class="stores-extra__list">
            <li class="stores-extra__item"><span class="checklist__mark">${icon('check', 13)}</span><span>Поможем выбрать питомца под ваш образ жизни</span></li>
            <li class="stores-extra__item"><span class="checklist__mark">${icon('check', 13)}</span><span>Подберём корм, уход и всё для первого дня</span></li>
            <li class="stores-extra__item"><span class="checklist__mark">${icon('check', 13)}</span><span>Ответим на вопросы простыми словами</span></li>
          </ul>
        </div>
      </div>
    </div>`;
  }

  /* ---------- 404 ---------- */
  function renderNotFound() {
    const s = settings();
    updateMeta({ title: `Страница не найдена — ${s.brandName}`, description: 'Запрашиваемая страница не найдена.', type: 'website' });
    document.getElementById('main').innerHTML = `<section class="notfound">
      <div class="container">
        <div class="notfound__box">
          <div class="notfound__emoji" aria-hidden="true">🐰</div>
          <p class="kicker" style="justify-content:center">Ошибка 404</p>
          <h1>Эта страничка убежала…</h1>
          <p>Возможно, ссылка устарела или в адресе опечатка. Но у нас есть много других интересных карточек о животных!</p>
          <div class="notfound__actions">
            <a class="btn btn--dark" href="#/" data-link>На главную</a>
            <a class="btn btn--ghost" href="#/animals" data-link>К животным ${icon('arrow-right', 16)}</a>
          </div>
        </div>
      </div>
    </section>`;
    return true;
  }

  /* ---------- роутер ---------- */
  function renderRoute(opts) {
    const o = opts || {};
    const path = currentLocation().path.replace(/\/+$/, '') || '/';
    const main = document.getElementById('main');
    if (!main) return;
    toggleMenu(false);
    updateNav(path);
    let rendered = true;

    if (path === '/') {
      const s = settings();
      updateMeta({ title: s.seoTitle || `${s.brandName} — ${s.brandTagline}`, description: s.seoDescription || s.heroText, image: '/zooglazov/assets/img/hero-rabbit.webp', type: 'website' });
      main.innerHTML = renderHome();
    } else if (path === '/animals') {
      updateMeta({ title: `Животные — ${settings().brandName}`, description: 'Подробные карточки домашних животных: характер, уход, питание, здоровье и советы по выбору.', image: '/zooglazov/assets/img/hero-rabbit.webp', type: 'website' });
      main.innerHTML = renderCatalog();
      bindCatalog();
    } else if (path.startsWith('/animals/')) {
      let slug = '';
      try { slug = decodeURIComponent(path.slice('/animals/'.length)); } catch (err) { slug = ''; }
      if (!slug || slug.includes('/')) { rendered = false; renderNotFound(); }
      else rendered = renderDetail(slug);
    } else if (path === '/pick') {
      main.innerHTML = renderPick();
      bindPick();
    } else if (path === '/stores') {
      main.innerHTML = renderStores();
    } else {
      rendered = false;
      renderNotFound();
    }

    updateNav(path);
    if (o.scroll !== false) {
      if (!STATIC_MODE && location.hash) {
        const target = document.getElementById(location.hash.slice(1));
        if (target) target.scrollIntoView({ behavior: 'auto', block: 'start' });
        else window.scrollTo(0, 0);
      } else {
        window.scrollTo(0, 0);
      }
    }
    return rendered;
  }

  function navigate(url) {
    if (STATIC_MODE) {
      const target = new URL(url, 'http://local.invalid');
      const next = '#' + target.pathname + target.search + (target.hash || '');
      if (location.hash === next || (!location.hash && next === '#/')) renderRoute({ scroll: true });
      else location.hash = next;
      return;
    }
    const target = new URL(url, location.href);
    if (target.origin !== location.origin) { location.href = url; return; }
    const next = target.pathname + target.search + target.hash;
    if (next === location.pathname + location.search + location.hash) {
      renderRoute({ scroll: !target.hash });
      return;
    }
    history.pushState({}, '', next);
    renderRoute({ scroll: true });
  }

  /* ---------- глобальные обработчики ---------- */
  function bindGlobal() {
    document.addEventListener('click', (e) => {
      if (STATIC_MODE) {
        const anchor = e.target.closest('a[href]');
        const raw = anchor && anchor.getAttribute('href');
        if (anchor && raw && raw.startsWith('#') && !raw.startsWith('#/')) {
          if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          const target = document.getElementById(raw.slice(1));
          if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
          return;
        }
      }
      const a = e.target.closest('a[data-link]');
      if (!a) return;
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target === '_blank' || a.hasAttribute('download')) return;
      if (STATIC_MODE) {
        const raw = a.getAttribute('href') || '';
        if (raw.startsWith('#/')) {
          e.preventDefault();
          toggleMenu(false);
          if (location.hash === raw) renderRoute({ scroll: true });
          else location.hash = raw;
        } else if (raw.startsWith('/') && !raw.startsWith('//')) {
          e.preventDefault();
          toggleMenu(false);
          navigate(raw);
        }
        return;
      }
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      e.preventDefault();
      toggleMenu(false);
      navigate(url.pathname + url.search + url.hash);
    });

    document.addEventListener('submit', (e) => {
      const form = e.target.closest('form[data-form]');
      if (!form) return;
      if (form.dataset.form === 'hero-search') {
        e.preventDefault();
        const input = form.querySelector('input[name="q"]');
        const q = input ? input.value.trim() : '';
        navigate('/animals' + (q ? '?q=' + encodeURIComponent(q) : ''));
      }
    });

    const header = document.getElementById('header');
    if (header) {
      header.addEventListener('click', (e) => {
        const burger = e.target.closest('.burger');
        if (burger) { toggleMenu(); }
      });
    }
    document.addEventListener('click', (e) => {
      if (!document.body.classList.contains('menu-open')) return;
      if (e.target.closest('#header')) return;
      toggleMenu(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && document.body.classList.contains('menu-open')) toggleMenu(false);
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 920) toggleMenu(false);
    });
    if (STATIC_MODE) window.addEventListener('hashchange', () => renderRoute({ scroll: true }));
    else window.addEventListener('popstate', () => renderRoute({ scroll: false }));
  }

  function showBootError(message) {
    const app = document.getElementById('app');
    app.innerHTML = `<div class="boot-error">
      <img src="/zooglazov/favicon.svg" width="64" height="64" alt="" style="margin:0 auto 14px;border-radius:18px">
      <h1>Не удалось загрузить сайт</h1>
      <p>${esc(message || 'Проверьте соединение с интернетом и попробуйте ещё раз.')}</p>
      <button class="btn btn--dark" type="button" id="boot-retry">Попробовать снова</button>
    </div>`;
    const retry = document.getElementById('boot-retry');
    if (retry) retry.addEventListener('click', () => init());
  }

  async function init() {
    try {
      const res = await fetch('/api/content', { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error('Сервер вернул ошибку ' + res.status);
      const data = await res.json();
      if (!data || !data.ok || !data.content) throw new Error('Некорректный ответ сервера');
      state.content = data.content;
    } catch (err) {
      showBootError(err && err.message ? 'Не получилось связаться с сервером. ' + err.message : '');
      return;
    }

    const app = document.getElementById('app');
    app.innerHTML = `<div class="site">${headerHTML()}<main id="main" class="main" tabindex="-1"></main>${footerHTML()}</div>`;
    bindGlobal();
    renderRoute({ scroll: STATIC_MODE || !location.hash });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
