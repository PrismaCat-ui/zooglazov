/* Братец Кролик — всё о животных · панель управления */
(() => {
  'use strict';

  const TOKEN_KEY = 'zooglazov_admin_token';
  const TAB_TITLES = { main: 'Основное', content: 'Описание и характер', care: 'Уход и факты', media: 'Медиа и SEO' };
  const LIST_CONFIG = {
    character: { label: 'черту характера', max: 10, len: 160, placeholder: 'Например: любит играть с удочкой' },
    suitable: { label: 'пункт «Подойдёт»', max: 8, len: 180, placeholder: 'Тем, кто готов гулять каждый день' },
    notSuitable: { label: 'пункт «Не стоит»', max: 8, len: 180, placeholder: 'Тем, кто не готов к шерсти в доме' },
    factsList: { label: 'факт', max: 10, len: 260, placeholder: 'Интересный факт, который удивит читателя' },
    checklist: { label: 'пункт чек-листа', max: 12, len: 140, placeholder: 'Например: просторный вольер' }
  };
  const EMOJI_PICKS = ['🐱', '🐶', '🐰', '🦜', '🐠', '🦎', '🐢', '🐹', '🦔', '🐴', '🐑', '🐝', '🦅', '🐸', '🐍', '🐾'];
  const ICONS = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
    paw: '<circle cx="6.3" cy="10.2" r="1.7"/><circle cx="10.2" cy="6.3" r="1.7"/><circle cx="14.6" cy="6.3" r="1.7"/><circle cx="18.5" cy="10.2" r="1.7"/><path d="M12 11.3c-3 0-5.6 2.5-5.6 5.1 0 1.7 1.3 2.7 2.9 2.7 1.1 0 1.8-.4 2.7-.4s1.6.4 2.7.4c1.6 0 2.9-1 2.9-2.7 0-2.6-2.6-5.1-5.6-5.1Z"/>',
    folder: '<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2.2h7a2 2 0 0 1 2 2v7.8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V7.5Z"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
    archive: '<path d="M4 7.5h16v3H4zM5.5 10.5v8a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5v-8M9.5 14.5h5"/><path d="M6 4.5h12a2 2 0 0 1 2 2v1H4v-1a2 2 0 0 1 2-2Z"/>',
    external: '<path d="M7 17 17 7M8 7h9v9"/>',
    logout: '<path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M9 12h11M17 8l4 4-4 4"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    'chevron-left': '<path d="m14 6-6 6 6 6"/>',
    'chevron-right': '<path d="m10 6 6 6-6 6"/>',
    'arrow-up': '<path d="M12 19V5M6 11l6-6 6 6"/>',
    'arrow-down': '<path d="M12 5v14M6 13l6 6 6-6"/>',
    'arrow-right': '<path d="M4 12h16M13 5l7 7-7 7"/>',
    edit: '<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z"/><path d="m13.5 7.5 3 3"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8"/>',
    trash: '<path d="M4 7h16M9 7V4.8h6V7M6.5 7l.9 12.2a2 2 0 0 0 2 1.8h5.2a2 2 0 0 0 2-1.8L17.5 7M10 11v6M14 11v6"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
    'eye-off': '<path d="m3 3 18 18M10.6 6.1A10.9 10.9 0 0 1 12 6c6 0 9.5 6 9.5 6a17 17 0 0 1-2.4 3.2M6.3 7.5A16.6 16.6 0 0 0 2.5 12S6 18 12 18c1.2 0 2.3-.2 3.3-.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="m4.5 17 4.8-4.5a2 2 0 0 1 2.7 0l3.1 3 1.6-1.4a2 2 0 0 1 2.6 0l1.2 1.1"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>',
    star: '<path d="M12 2c.6 5.6 4.4 9.4 10 10-5.6.6-9.4 4.4-10 10-.6-5.6-4.4-9.4-10-10 5.6-.6 9.4-4.4 10-10Z" fill="currentColor" stroke="none"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    alert: '<path d="M12 3.5 2.8 19.5h18.4L12 3.5Z"/><path d="M12 9.5v4.5M12 17v.2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8v.2"/>',
    phone: '<path d="M6.6 3h2.8l1.4 4.2-2 1.3a12 12 0 0 0 6.7 6.7l1.3-2L21 14.6v2.8A2.6 2.6 0 0 1 18.4 20 15.4 15.4 0 0 1 4 5.6 2.6 2.6 0 0 1 6.6 3Z"/>',
    save: '<path d="M5 4h11l4 4v12H5V4Z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 6.3M20 5v6h-6"/>',
    sparkles: '<path d="M12 3c.4 3.8 3 6.4 6.8 6.8-3.8.4-6.4 3-6.8 6.8-.4-3.8-3-6.4-6.8-6.8C9 9.4 11.6 6.8 12 3Z"/><path d="M19 15c.2 1.7 1.3 2.8 3 3-1.7.2-2.8 1.3-3 3-.2-1.7-1.3-2.8-3-3 1.7-.2 2.8-1.3 3-3Z"/>',
    shield: '<path d="M12 3 4.5 6v5.5c0 4.4 3 8.1 7.5 9.5 4.5-1.4 7.5-5.1 7.5-9.5V6L12 3Z"/><path d="m9 12 2 2 4-4"/>',
    file: '<path d="M6 3h8l4 4v14H6V3Z"/><path d="M14 3v4h4M9 13h6M9 17h4"/>',
    download: '<path d="M12 4v12M7 11l5 5 5-5M5 20h14"/>',
    history: '<path d="M3 12a9 9 0 1 0 2.7-6.4L3 8.2M3 4v4.5h4.5"/><path d="M12 7.5V12l3 2"/>'
  };

  const A = {
    token: localStorage.getItem(TOKEN_KEY) || '',
    content: null,
    meta: null,
    page: 'login',
    busy: false,
    defaultPasswordInUse: false,
    loginError: '',
    loginInfo: '',
    modal: null,
    modalBusy: false,
    toasts: [],
    editor: null,
    settingsDraft: null,
    settingsDirty: false,
    filters: { q: '', category: 'all', status: 'all', sort: 'order' },
    pendingNav: null,
    animalsBusy: false,
    sidebarOpen: false
  };

  /* ---------- утилиты ---------- */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }
  function icon(name, size = 18) {
    return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
  }
  function clone(v) { return JSON.parse(JSON.stringify(v)); }
  function plural(n, forms) {
    const abs = Math.abs(n) % 100, last = abs % 10;
    if (abs > 10 && abs < 20) return forms[2];
    if (last > 1 && last < 5) return forms[1];
    if (last === 1) return forms[0];
    return forms[2];
  }
  function genId(prefix) {
    const bytes = new Uint8Array(4);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(bytes);
    else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    return `${prefix}-${Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('')}`;
  }
  const TRANSLIT = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'j', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' };
  function slugifyRu(value) {
    let out = '';
    for (const ch of String(value || '').toLowerCase()) {
      if (Object.prototype.hasOwnProperty.call(TRANSLIT, ch)) out += TRANSLIT[ch];
      else if (/[a-z0-9]/.test(ch)) out += ch;
      else out += '-';
    }
    return out.replace(/-+/g, '-').replace(/^-+|-+$/g, '').slice(0, 72).replace(/-+$/g, '');
  }
  function formatDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }) + ', ' + d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  }
  function timeAgo(iso) {
    if (!iso) return 'давно';
    const t = new Date(iso).getTime();
    if (Number.isNaN(t)) return 'давно';
    const diff = Math.max(0, Date.now() - t);
    const min = Math.floor(diff / 60000);
    if (min < 1) return 'только что';
    if (min < 60) return `${min} ${plural(min, ['минуту', 'минуты', 'минут'])} назад`;
    const h = Math.floor(min / 60);
    if (h < 24) return `${h} ${plural(h, ['час', 'часа', 'часов'])} назад`;
    const d = Math.floor(h / 24);
    if (d === 1) return 'вчера';
    if (d < 7) return `${d} ${plural(d, ['день', 'дня', 'дней'])} назад`;
    return new Date(t).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
  }
  function catById(id) { return (A.content.categories || []).find((c) => c.id === id) || (A.content.categories || [])[0] || { id: '', name: 'Без категории', emoji: '🐾', color: 'leaf' }; }
  function countByCategory(id) { return A.content.animals.filter((a) => a.categoryId === id).length; }
  function isDirty() {
    if (A.page === 'editor' && A.editor) return Boolean(A.editor.dirty);
    if (A.page === 'settings') return Boolean(A.settingsDirty);
    return false;
  }

  /* ---------- API ---------- */
  async function api(url, opts) {
    const o = opts || {};
    const method = o.method || 'GET';
    const headers = { Accept: 'application/json' };
    if (o.body !== undefined) headers['Content-Type'] = 'application/json';
    if (o.auth !== false && A.token) headers.Authorization = 'Bearer ' + A.token;
    let res;
    try {
      res = await fetch(url, { method, headers, body: o.body !== undefined ? JSON.stringify(o.body) : undefined });
    } catch (err) {
      const e = new Error('Нет связи с сервером. Проверьте подключение и попробуйте ещё раз.');
      e.network = true;
      throw e;
    }
    let data = null;
    try { data = await res.json(); } catch (err) { data = null; }
    if (res.status === 401) {
      const e = new Error((data && data.error) || 'Требуется вход в панель управления');
      e.status = 401;
      if (o.auth !== false && !o.noSessionHandler) handleSessionExpired();
      throw e;
    }
    if (!res.ok || !data || data.ok === false) {
      const e = new Error((data && data.error) || `Ошибка сервера (${res.status})`);
      e.status = res.status;
      e.data = data;
      e.field = data && data.field;
      throw e;
    }
    return data;
  }

  /* ---------- тосты ---------- */
  function toast(text, type = 'success') {
    const id = Math.random().toString(36).slice(2);
    A.toasts.push({ id, text, type });
    renderToasts();
    setTimeout(() => {
      A.toasts = A.toasts.filter((t) => t.id !== id);
      renderToasts();
    }, 3800);
  }
  function renderToasts() {
    const root = $('#toast-root');
    if (!root) return;
    root.innerHTML = A.toasts.map((t) => `<div class="toast toast--${esc(t.type)}" role="status">${icon(t.type === 'error' ? 'alert' : t.type === 'info' ? 'info' : 'check', 17)}<span>${esc(t.text)}</span><button type="button" class="toast__close" data-toast-close="${esc(t.id)}" aria-label="Закрыть уведомление">${icon('x', 14)}</button></div>`).join('');
  }

  /* ---------- модальные окна ---------- */
  function openModal(config) {
    A.modal = Object.assign({ actions: [] }, config);
    A.modalBusy = false;
    document.body.classList.add('modal-open');
    renderModal();
    const modal = $('#modal-root .modal');
    if (modal) {
      const focusEl = modal.querySelector('[data-autofocus], input:not([type=hidden]):not([type=radio]), textarea, select');
      if (focusEl) setTimeout(() => { try { focusEl.focus({ preventScroll: true }); if (focusEl.select && focusEl.tagName === 'INPUT') focusEl.select(); } catch (e) { /* ignore */ } }, 30);
    }
  }
  function closeModal(force) {
    if (A.modalBusy && !force) return;
    A.modal = null;
    document.body.classList.remove('modal-open');
    renderModal();
  }
  function renderModal() {
    const root = $('#modal-root');
    if (!root) return;
    const m = A.modal;
    if (!m) { root.innerHTML = ''; return; }
    root.innerHTML = `<div class="modal-backdrop" data-modal-backdrop>
      <div class="modal${m.wide ? ' modal--wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal__head"><h2 id="modal-title">${esc(m.title)}</h2><button type="button" class="icon-btn" data-modal-close aria-label="Закрыть">${icon('x', 18)}</button></div>
        <div class="modal__body">${m.bodyHtml || ''}<div class="modal__error" id="modal-error" hidden></div></div>
        <div class="modal__foot">${(m.actions || []).map((a, i) => `<button type="button" class="btn-admin btn-admin--${esc(a.kind || 'ghost')}" data-modal-action="${i}">${esc(a.label)}</button>`).join('')}</div>
      </div>
    </div>`;
  }
  function modalError(text) {
    const el = $('#modal-error');
    if (!el) return false;
    if (text) { el.textContent = text; el.hidden = false; } else { el.hidden = true; el.textContent = ''; }
    return false;
  }
  function confirmDialog(opts) {
    openModal({
      title: opts.title,
      bodyHtml: opts.bodyHtml || '',
      actions: [
        { label: opts.cancelLabel || 'Отмена', kind: 'ghost', action: () => true },
        { label: opts.confirmLabel || 'Подтвердить', kind: opts.kind || 'primary', action: async () => { const res = await opts.onConfirm(); return res !== false; } }
      ]
    });
  }
  function openConflict(err) {
    const serverContent = err && err.data && err.data.content;
    if (!serverContent) { toast((err && err.message) || 'Контент уже изменён', 'error'); return; }
    openModal({
      title: 'Контент уже изменился',
      bodyHtml: `<p>Пока вы работали, сайт сохранили в другой вкладке или другим администратором. Чтобы не потерять правки, скопируйте важное из формы, затем загрузите свежую версию.</p>`,
      actions: [
        { label: 'Остаться', kind: 'ghost', action: () => true },
        { label: 'Загрузить свежую версию', kind: 'primary', action: () => {
          A.content = serverContent;
          A.meta = Object.assign({}, A.meta || {}, { version: serverContent.version, updatedAt: serverContent.updatedAt });
          if (A.page === 'editor' && A.editor) {
            const fresh = serverContent.animals.find((x) => x.id === A.editor.animalId);
            if (fresh) {
              A.editor.draft = clone(fresh);
              A.editor.savedSnapshot = JSON.stringify(clone(fresh));
              A.editor.dirty = false;
              A.editor.errors = {};
              A.editor.uploading = '';
            } else {
              A.page = 'animals';
              A.editor = null;
            }
          }
          if (A.page === 'settings') { A.settingsDraft = clone(serverContent.settings); A.settingsDirty = false; }
          renderPage({ keepScroll: true });
          toast('Загружена актуальная версия контента', 'info');
          return true;
        } }
      ]
    });
  }
  function handleMutationError(err) {
    if (err && err.status === 409) openConflict(err);
    else toast((err && err.message) || 'Не удалось сохранить изменения', 'error');
  }

  /* ---------- оболочка ---------- */
  function shellHTML() {
    const nav = [
      { id: 'overview', label: 'Обзор', icon: 'grid' },
      { id: 'animals', label: 'Животные', icon: 'paw', count: true },
      { id: 'categories', label: 'Категории', icon: 'folder' },
      { id: 'settings', label: 'Настройки сайта', icon: 'settings' },
      { id: 'backup', label: 'Резервная копия', icon: 'archive' }
    ];
    return `<div class="admin-shell">
      <div class="sidebar-backdrop" data-sidebar-close></div>
      <aside class="sidebar" id="sidebar" aria-label="Разделы панели управления">
        <div class="sidebar__brand">
          <a class="sidebar__logo" href="/zooglazov/" target="_blank" rel="noopener">
            <span class="sidebar__mark"><img src="/zooglazov/favicon.svg" width="40" height="40" alt=""></span>
            <span><strong>Братец Кролик</strong><small>панель управления</small></span>
          </a>
          <button type="button" class="icon-btn sidebar__close" data-sidebar-close aria-label="Закрыть меню">${icon('x', 18)}</button>
        </div>
        <nav class="side-nav">
          ${nav.map((n) => `<button type="button" class="side-nav__item" data-page="${n.id}">${icon(n.icon, 19)}<span>${n.label}</span>${n.count ? `<em class="side-nav__badge js-nav-count">${A.content.animals.length}</em>` : ''}</button>`).join('')}
        </nav>
        <div class="sidebar__bottom">
          <a class="sidebar__link" href="/zooglazov/" target="_blank" rel="noopener">${icon('external', 17)}<span>Открыть сайт</span></a>
          <button type="button" class="sidebar__link" data-action="logout">${icon('logout', 17)}<span>Выйти из панели</span></button>
          <div class="sidebar__user"><span class="sidebar__avatar">А</span><div><strong>Администратор</strong><small>${A.meta && A.meta.defaultPasswordInUse ? 'Демо-режим · GitHub Pages' : 'Сессия активна 12 часов'}</small></div></div>
        </div>
      </aside>
      <div class="admin-main">
        <header class="mobile-topbar">
          <button type="button" class="icon-btn" data-sidebar-open aria-label="Открыть меню">${icon('menu', 20)}</button>
          <span class="mobile-topbar__title">Панель управления</span>
          <a class="icon-btn" href="/zooglazov/" target="_blank" rel="noopener" aria-label="Открыть сайт">${icon('external', 18)}</a>
        </header>
        <main class="admin-content" id="admin-content" tabindex="-1"></main>
      </div>
    </div>`;
  }

  function sidebarOpen(open) {
    A.sidebarOpen = open;
    document.body.classList.toggle('sidebar-open', open);
  }

  function updateSidebar() {
    const active = A.page === 'editor' ? 'animals' : A.page;
    $$('.side-nav__item').forEach((el) => {
      const on = el.dataset.page === active;
      el.classList.toggle('is-active', on);
      if (on) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current');
    });
    const badge = $('.js-nav-count');
    if (badge) badge.textContent = A.content.animals.length;
  }

  function handleSessionExpired() {
    if (A.page === 'login') return;
    A.token = '';
    localStorage.removeItem(TOKEN_KEY);
    A.content = null;
    A.meta = null;
    A.page = 'login';
    A.modal = null;
    A.modalBusy = false;
    document.body.classList.remove('modal-open');
    A.loginInfo = '';
    A.loginError = 'Сессия истекла. Войдите снова, чтобы продолжить работу.';
    renderLogin();
  }

  async function doLogout() {
    try { await api('/api/admin/logout', { method: 'POST', auth: false }); } catch (err) { /* ignore */ }
    A.token = '';
    localStorage.removeItem(TOKEN_KEY);
    A.content = null;
    A.meta = null;
    A.page = 'login';
    A.editor = null;
    A.settingsDraft = null;
    A.settingsDirty = false;
    A.loginError = '';
    A.loginInfo = 'Вы вышли из панели управления.';
    renderLogin();
  }

  function requestNavigate(page, navOpts) {
    if (A.page === page && !navOpts) { sidebarOpen(false); return; }
    const go = () => {
      A.pendingNav = navOpts || null;
      A.page = page;
      if (page !== 'editor') A.editor = null;
      if (page !== 'settings') { A.settingsDraft = null; A.settingsDirty = false; }
      sidebarOpen(false);
      renderPage();
    };
    if (isDirty()) {
      openModal({
        title: 'Есть несохранённые изменения',
        bodyHtml: `<p>Если уйти сейчас, изменения в ${A.page === 'editor' ? 'карточке животного' : 'настройках сайта'} не сохранятся.</p>`,
        actions: [
          { label: 'Остаться', kind: 'ghost', action: () => true },
          { label: 'Уйти без сохранения', kind: 'danger', action: () => { A.settingsDirty = false; if (A.editor) A.editor.dirty = false; go(); return true; } }
        ]
      });
      return;
    }
    go();
  }

  /* ---------- вход ---------- */
  function loginHTML() {
    const err = A.loginError ? `<div class="login-alert login-alert--error">${icon('alert', 16)}<span>${esc(A.loginError)}</span></div>` : '';
    const info = A.loginInfo ? `<div class="login-alert login-alert--info">${icon('info', 16)}<span>${esc(A.loginInfo)}</span></div>` : '';
    return `<div class="login">
      <section class="login-art">
        <span class="login-art__blob" aria-hidden="true"></span>
        <div class="login-art__top">
          <a class="login-logo" href="/zooglazov/" target="_blank" rel="noopener">
            <span class="login-logo__mark"><img src="/zooglazov/favicon.svg" width="44" height="44" alt=""></span>
            <span><strong>Братец Кролик</strong><small>всё о животных</small></span>
          </a>
          <a class="login-back" href="/zooglazov/" target="_blank" rel="noopener">На сайт ${icon('external', 15)}</a>
        </div>
        <div class="login-art__body">
          <p class="login-kicker">Панель управления</p>
          <h1>Карточки животных, которые приятно создавать</h1>
          <p class="login-lead">Редактируйте тексты, загружайте фото, управляйте категориями и публикуйте материалы — всё в одном удобном месте.</p>
          <ul class="login-features">
            <li><span>${icon('check', 14)}</span>Удобный редактор с живым предпросмотром</li>
            <li><span>${icon('check', 14)}</span>Загрузка фото прямо из браузера</li>
            <li><span>${icon('check', 14)}</span>Черновики, публикация и порядок карточек</li>
            <li><span>${icon('check', 14)}</span>Резервная копия контента в один клик</li>
          </ul>
        </div>
        <div class="login-art__photo">
          <img src="/zooglazov/assets/img/hero-rabbit.webp" alt="Кролик крупным планом" loading="lazy">
          <div class="login-art__badge"><span class="login-art__badge-emoji">🐰</span><div><strong>${A.content ? A.content.animals.length : '19'} карточек</strong><small>уже на сайте</small></div></div>
        </div>
      </section>
      <section class="login-panel">
        <form class="login-form" id="login-form" novalidate>
          <span class="login-pill">${icon('shield', 14)} Вход администратора</span>
          <h2>С возвращением!</h2>
          <p class="login-form__sub">Введите пароль, чтобы продолжить работу с сайтом.</p>
          ${err}${info}
          <label class="f-group">
            <span class="f-label">Пароль</span>
            <div class="password-field">
              <input class="input" id="login-password" type="password" name="password" autocomplete="current-password" placeholder="Введите пароль" aria-label="Пароль администратора">
              <button type="button" class="password-toggle" id="login-toggle" aria-label="Показать пароль">${icon('eye', 18)}</button>
            </div>
          </label>
          <button type="submit" class="btn-admin btn-admin--primary btn-admin--lg btn-admin--block" id="login-submit">Войти в панель управления ${icon('arrow-right', 17)}</button>
          ${A.defaultPasswordInUse ? `<div class="login-demo"><span>Демо-режим: пароль <code>bunny-demo</code></span><button type="button" id="login-fill-demo">Подставить</button></div>` : ''}
          <p class="login-note">${icon('info', 14)} Демо-режим GitHub Pages: пароль <code>bunny-demo</code>, изменения публикуются для всех посетителей.</p>
        </form>
        <p class="login-footer">© ${new Date().getFullYear()} Братец Кролик · <a href="/zooglazov/" target="_blank" rel="noopener">Открыть сайт</a></p>
      </section>
    </div>`;
  }

  function renderLogin() {
    const root = $('#admin');
    root.innerHTML = loginHTML();
    renderModal();
    renderToasts();
    const form = $('#login-form');
    const pwd = $('#login-password');
    const submit = $('#login-submit');
    const toggle = $('#login-toggle');
    const fill = $('#login-fill-demo');
    if (toggle) toggle.addEventListener('click', () => { const show = pwd.type === 'password'; pwd.type = show ? 'text' : 'password'; toggle.innerHTML = icon(show ? 'eye-off' : 'eye', 18); toggle.setAttribute('aria-label', show ? 'Скрыть пароль' : 'Показать пароль'); pwd.focus(); });
    if (fill) fill.addEventListener('click', () => { pwd.value = 'bunny-demo'; pwd.focus(); });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (A.busy) return;
      const password = pwd.value;
      if (!password) { A.loginError = 'Введите пароль'; renderLogin(); const p = $('#login-password'); if (p) p.focus(); return; }
      A.busy = true;
      submit.disabled = true;
      submit.innerHTML = 'Проверяем пароль…';
      try {
        const res = await api('/api/admin/login', { method: 'POST', body: { password }, auth: false, noSessionHandler: true });
        A.token = res.token;
        localStorage.setItem(TOKEN_KEY, res.token);
        const state = await api('/api/admin/state', { noSessionHandler: true });
        A.content = state.content;
        A.meta = state.meta;
        A.page = 'overview';
        A.loginError = '';
        A.loginInfo = '';
        A.busy = false;
        A.filters = { q: '', category: 'all', status: 'all', sort: 'order' };
        renderApp();
      } catch (err) {
        A.busy = false;
        A.loginError = err.message || 'Не удалось войти';
        renderLogin();
        const p = $('#login-password');
        if (p) { p.focus(); p.select(); }
      }
    });
    if (pwd) setTimeout(() => { try { pwd.focus(); } catch (e) { /* ignore */ } }, 40);
  }

  /* ---------- приложение ---------- */
  function renderApp() {
    const root = $('#admin');
    root.innerHTML = shellHTML();
    bindShell();
    renderPage();
  }

  function bindShell() {
    const root = $('#admin .admin-shell');
    root.addEventListener('click', (e) => {
      const pageBtn = e.target.closest('[data-page]');
      if (pageBtn) { requestNavigate(pageBtn.dataset.page); return; }
      const openBtn = e.target.closest('[data-sidebar-open]');
      if (openBtn) { sidebarOpen(true); return; }
      const closeBtn = e.target.closest('[data-sidebar-close]');
      if (closeBtn) { sidebarOpen(false); return; }
      const logoutBtn = e.target.closest('[data-action="logout"]');
      if (logoutBtn) {
        if (isDirty()) {
          openModal({
            title: 'Выйти без сохранения?',
            bodyHtml: '<p>В форме есть несохранённые изменения. Если выйти сейчас, они пропадут.</p>',
            actions: [{ label: 'Остаться', kind: 'ghost', action: () => true }, { label: 'Выйти', kind: 'danger', action: async () => { await doLogout(); return true; } }]
          });
        } else doLogout();
        return;
      }
      const newBtn = e.target.closest('[data-new-animal]');
      if (newBtn) { openNewAnimal(); return; }
      const editBtn = e.target.closest('[data-edit-animal]');
      if (editBtn) { openEditor(editBtn.dataset.editAnimal); return; }
      const goto = e.target.closest('[data-goto]');
      if (goto) {
        let opts = null;
        try { opts = goto.dataset.gotoOpts ? JSON.parse(goto.dataset.gotoOpts) : null; } catch (err) { opts = null; }
        requestNavigate(goto.dataset.goto, opts);
      }
    });
  }

  const PAGE_TITLES = { overview: 'Обзор', animals: 'Животные', editor: 'Редактор карточки', categories: 'Категории', settings: 'Настройки сайта', backup: 'Резервная копия' };

  function renderPage(opts) {
    if (A.page === 'animals' && A.pendingNav) {
      const nav = A.pendingNav;
      if (nav.status) A.filters.status = nav.status;
      if (nav.category) A.filters.category = nav.category;
      if (nav.reset) A.filters = { q: '', category: 'all', status: 'all', sort: 'order' };
      A.pendingNav = null;
    }
    let html = '';
    if (A.page === 'overview') html = overviewHTML();
    else if (A.page === 'animals') html = animalsPageHTML();
    else if (A.page === 'editor') html = editorPageHTML();
    else if (A.page === 'categories') html = categoriesPageHTML();
    else if (A.page === 'settings') html = settingsPageHTML();
    else if (A.page === 'backup') html = backupPageHTML();
    const content = $('#admin-content');
    if (!content) return;
    content.onclick = null;
    content.innerHTML = html;
    updateSidebar();
    document.title = `${PAGE_TITLES[A.page] || 'Панель управления'} — Братец Кролик`;
    bindPage();
    if (!opts || !opts.keepScroll) window.scrollTo(0, 0);
  }

  function bindPage() {
    if (A.page === 'overview') bindOverview();
    else if (A.page === 'animals') bindAnimals();
    else if (A.page === 'editor') bindEditor();
    else if (A.page === 'categories') bindCategories();
    else if (A.page === 'settings') bindSettings();
    else if (A.page === 'backup') bindBackup();
  }

  /* ======================================================================
     ОБЗОР
     ====================================================================== */
  function overviewHTML() {
    const animals = A.content.animals;
    const published = animals.filter((a) => a.status === 'published');
    const drafts = animals.filter((a) => a.status === 'draft');
    const featured = animals.filter((a) => a.featured);
    const recent = animals.slice().sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt))).slice(0, 5);
    const maxCat = Math.max(1, ...A.content.categories.map((c) => countByCategory(c.id)));

    const stats = [
      { key: 'published', cls: 'stat-card--green', icon: 'eye', label: 'Опубликовано', value: published.length, sub: `из ${animals.length} ${plural(animals.length, ['карточки', 'карточек', 'карточек'])}`, opts: { status: 'published' } },
      { key: 'drafts', cls: 'stat-card--amber', icon: 'edit', label: 'Черновики', value: drafts.length, sub: 'видны только администратору', opts: { status: 'draft' } },
      { key: 'categories', cls: 'stat-card--violet', icon: 'folder', label: 'Категорий', value: A.content.categories.length, sub: 'помогают искать животных', page: 'categories' },
      { key: 'featured', cls: 'stat-card--pink', icon: 'star', label: 'На главной', value: featured.length, sub: 'отмечены «Выбором редакции»', opts: { status: 'all' } }
    ];

    const recentHTML = recent.length ? recent.map((a) => {
      const cat = catById(a.categoryId);
      return `<button type="button" class="recent-item" data-edit-animal="${esc(a.id)}">
        <span class="recent-item__thumb cat-${esc(cat.color)}">${a.image ? `<img src="${esc(a.image)}" alt="" loading="lazy">` : `<span>${esc(cat.emoji)}</span>`}</span>
        <span class="recent-item__info"><strong>${esc(a.name)}</strong><small>${esc(cat.name)} · изменено ${timeAgo(a.updatedAt)}</small></span>
        <span class="status-pill status-pill--${a.status === 'published' ? 'on' : 'draft'}">${a.status === 'published' ? 'Опубликовано' : 'Черновик'}</span>
        ${icon('chevron-right', 17)}
      </button>`;
    }).join('') : '<div class="empty-note">Карточек пока нет. Создайте первую — она появится здесь.</div>';

    const catBars = A.content.categories.map((c) => {
      const n = countByCategory(c.id);
      return `<div class="cat-bar cat-${esc(c.color)}">
        <div class="cat-bar__top"><span>${esc(c.emoji)} ${esc(c.name)}</span><strong>${n}</strong></div>
        <div class="cat-bar__track"><span style="width:${n ? Math.max(8, Math.round((n / maxCat) * 100)) : 0}%"></span></div>
      </div>`;
    }).join('');

    const avg = animals.length ? Math.round(animals.reduce((sum, a) => sum + completeness(a).percent, 0) / animals.length) : 0;

    return `<div class="page-head">
      <div>
        <p class="page-kicker">Обзор</p>
        <h1>Здравствуйте! <span class="page-head__emoji">👋</span></h1>
        <p class="page-sub">Всё готово к работе: на сайте ${published.length} ${plural(published.length, ['опубликованная карточка', 'опубликованные карточки', 'опубликованных карточек'])} и ${A.content.categories.length} ${plural(A.content.categories.length, ['категория', 'категории', 'категорий'])}.</p>
      </div>
      <div class="page-head__actions">
        <button type="button" class="btn-admin btn-admin--primary" data-new-animal>${icon('plus', 17)} Добавить животное</button>
      </div>
    </div>

    <section class="overview-hero">
      <div class="overview-hero__text">
        <p class="overview-hero__kicker">${icon('sparkles', 15)} Контент под вашим контролем</p>
        <h2>Расскажите о питомце так, чтобы его выбрали сердцем</h2>
        <p>Создайте карточку, загрузите фото и заполните блоки о характере и уходе. Черновик можно сохранить в любой момент, а опубликовать — когда будете готовы.</p>
        <div class="overview-hero__actions">
          <button type="button" class="btn-admin btn-admin--lime" data-new-animal>${icon('plus', 17)} Создать карточку</button>
          <a class="btn-admin btn-admin--ghost-light" href="/zooglazov/" target="_blank" rel="noopener">Открыть сайт ${icon('external', 15)}</a>
        </div>
      </div>
      <div class="overview-hero__art" aria-hidden="true">
        <div class="overview-hero__ring"></div>
        <img src="/zooglazov/assets/img/hero-rabbit.webp" alt="">
        <div class="overview-hero__chip">${icon('paw', 16)}<div><strong>${animals.length} ${plural(animals.length, ['карточка', 'карточки', 'карточек'])}</strong><small>средняя готовность ${avg}%</small></div></div>
      </div>
    </section>

    <div class="stats-grid">
      ${stats.map((s) => `<button type="button" class="stat-card ${s.cls}" ${s.page ? `data-goto="${s.page}"` : `data-goto="animals" data-goto-opts='${esc(JSON.stringify(s.opts))}'`}>
        <span class="stat-card__icon">${icon(s.icon, 21)}</span>
        <span class="stat-card__label">${esc(s.label)}</span>
        <strong class="stat-card__value">${s.value}</strong>
        <span class="stat-card__sub">${esc(s.sub)}</span>
        <span class="stat-card__arrow">${icon('arrow-right', 16)}</span>
      </button>`).join('')}
    </div>

    <div class="overview-grid">
      <section class="panel-card">
        <div class="panel-card__head"><div><h2>Последние изменения</h2><p>Карточки, которые редактировали недавно</p></div><button type="button" class="link-btn" data-goto="animals">Все животные ${icon('arrow-right', 14)}</button></div>
        <div class="recent-list">${recentHTML}</div>
      </section>
      <div class="overview-side">
        <section class="panel-card">
          <div class="panel-card__head"><div><h2>Карточки по категориям</h2><p>Сколько животных в каждом разделе</p></div></div>
          <div class="cat-bars">${catBars || '<div class="empty-note">Категорий пока нет.</div>'}</div>
        </section>
        <section class="tip-card">
          <span class="tip-card__icon">${icon('sparkles', 20)}</span>
          <h3>Совет редактора</h3>
          <p>Хорошая карточка отвечает на три вопроса: какой у питомца характер, что нужно для ухода и кому он подойдёт. Начните с краткого описания — его увидят первым.</p>
          <button type="button" class="btn-admin btn-admin--dark btn-admin--sm" data-new-animal>${icon('plus', 15)} Новая карточка</button>
        </section>
      </div>
    </div>`;
  }

  function bindOverview() {
    // действия обрабатываются глобальным делегированием в bindShell
  }

  /* ======================================================================
     СПИСОК ЖИВОТНЫХ
     ====================================================================== */
  function animalsPageHTML() {
    const f = A.filters;
    const cats = A.content.categories;
    return `<div class="page-head">
      <div>
        <p class="page-kicker">Контент</p>
        <h1>Животные <span class="count-badge js-total-count">${A.content.animals.length}</span></h1>
        <p class="page-sub">Карточки питомцев на сайте. Порядок в списке совпадает с порядком вывода в каталоге.</p>
      </div>
      <div class="page-head__actions">
        <button type="button" class="btn-admin btn-admin--primary" data-new-animal>${icon('plus', 17)} Добавить животное</button>
      </div>
    </div>
    <div class="toolbar" id="animals-toolbar">
      <label class="search-box">${icon('search', 18)}<input type="search" id="animals-search" placeholder="Найти по названию или латинскому имени" value="${esc(f.q)}" aria-label="Поиск животных" maxlength="80"></label>
      <label class="toolbar-select"><span>Категория</span><select id="animals-category"><option value="all">Все категории</option>${cats.map((c) => `<option value="${esc(c.id)}"${f.category === c.id ? ' selected' : ''}>${esc(c.emoji)} ${esc(c.name)}</option>`).join('')}</select></label>
      <label class="toolbar-select"><span>Сортировка</span><select id="animals-sort">
        <option value="order"${f.sort === 'order' ? ' selected' : ''}>По порядку на сайте</option>
        <option value="updated"${f.sort === 'updated' ? ' selected' : ''}>Сначала изменённые</option>
        <option value="name"${f.sort === 'name' ? ' selected' : ''}>По алфавиту</option>
      </select></label>
      <div class="toolbar-seg" id="animals-status" role="group" aria-label="Фильтр по статусу">
        <button type="button" data-status="all" class="${f.status === 'all' ? 'is-active' : ''}">Все</button>
        <button type="button" data-status="published" class="${f.status === 'published' ? 'is-active' : ''}">Опубликованные</button>
        <button type="button" data-status="draft" class="${f.status === 'draft' ? 'is-active' : ''}">Черновики</button>
      </div>
    </div>
    <div class="list-meta"><span id="animals-count"></span><button type="button" class="link-btn" id="animals-reset" hidden>Сбросить фильтры</button></div>
    <div class="alist" id="animals-list"></div>`;
  }

  function filteredAdminAnimals() {
    const f = A.filters;
    let list = A.content.animals.slice();
    if (f.category !== 'all') list = list.filter((a) => a.categoryId === f.category);
    if (f.status !== 'all') list = list.filter((a) => a.status === f.status);
    const q = f.q.trim().toLowerCase();
    if (q) list = list.filter((a) => [a.name, a.latin, a.tagline, (a.tags || []).join(' ')].join(' ').toLowerCase().includes(q));
    if (f.sort === 'updated') list.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
    else if (f.sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    return list;
  }

  function animalRowHTML(a, displayIndex) {
    const cat = catById(a.categoryId);
    const arr = A.content.animals;
    const orderIndex = arr.findIndex((x) => x.id === a.id);
    const isPub = a.status === 'published';
    return `<div class="alist__row cat-${esc(cat.color)}" data-id="${esc(a.id)}" tabindex="0" role="button" aria-label="Редактировать карточку ${esc(a.name)}">
      <div class="alist__main">
        <div class="alist__thumb">${a.image ? `<img src="${esc(a.image)}" alt="" loading="lazy">` : `<span>${esc(cat.emoji)}</span>`}</div>
        <div class="alist__title">
          <div class="alist__name">${esc(a.name)}${a.featured ? `<span class="star-badge" title="Выбор редакции">${icon('star', 11)}</span>` : ''}</div>
          <div class="alist__sub">${a.latin ? esc(a.latin) + ' · ' : ''}изменено ${timeAgo(a.updatedAt)}</div>
        </div>
      </div>
      <div class="alist__cat"><span class="cat-pill">${esc(cat.emoji)} ${esc(cat.name)}</span></div>
      <div class="alist__facts"><span>${esc(a.facts.lifespan || 'срок не указан')}</span><span class="alist__diff">${esc(a.facts.difficulty)}</span></div>
      <div class="alist__status"><button type="button" class="status-toggle${isPub ? ' is-on' : ''}" data-action="toggle-publish" data-id="${esc(a.id)}" title="${isPub ? 'Снять с публикации' : 'Опубликовать'}"><span></span>${isPub ? 'Опубликовано' : 'Черновик'}</button></div>
      <div class="alist__actions">
        <button type="button" class="icon-btn" data-action="move-animal" data-id="${esc(a.id)}" data-dir="-1" title="Поднять выше"${orderIndex <= 0 ? ' disabled' : ''}>${icon('arrow-up', 15)}</button>
        <button type="button" class="icon-btn" data-action="move-animal" data-id="${esc(a.id)}" data-dir="1" title="Опустить ниже"${orderIndex < 0 || orderIndex >= arr.length - 1 ? ' disabled' : ''}>${icon('arrow-down', 15)}</button>
        <button type="button" class="icon-btn" data-action="duplicate-animal" data-id="${esc(a.id)}" title="Дублировать">${icon('copy', 15)}</button>
        <button type="button" class="icon-btn icon-btn--danger" data-action="delete-animal" data-id="${esc(a.id)}" title="Удалить">${icon('trash', 15)}</button>
      </div>
    </div>`;
  }

  function refreshAnimalsList() {
    const listEl = $('#animals-list');
    if (!listEl) return;
    const list = filteredAdminAnimals();
    const total = A.content.animals.length;
    const f = A.filters;
    const active = Boolean(f.q.trim()) || f.category !== 'all' || f.status !== 'all' || f.sort !== 'order';
    const count = $('#animals-count');
    if (count) count.innerHTML = active ? `Показано <strong>${list.length}</strong> из ${total}` : `Всего <strong>${total}</strong> ${plural(total, ['карточка', 'карточки', 'карточек'])}`;
    const reset = $('#animals-reset');
    if (reset) reset.hidden = !active;
    const totalBadge = $('.js-total-count');
    if (totalBadge) totalBadge.textContent = total;

    if (!list.length) {
      const isFiltered = active;
      listEl.innerHTML = `<div class="empty-state">
        <div class="empty-state__emoji">${isFiltered ? '🔎' : '🐰'}</div>
        <h3>${isFiltered ? 'Ничего не найдено' : 'Пока нет ни одной карточки'}</h3>
        <p>${isFiltered ? 'Попробуйте изменить запрос или сбросить фильтры.' : 'Создайте первую карточку животного — она появится в каталоге и на главной.'}</p>
        ${isFiltered ? `<button type="button" class="btn-admin btn-admin--primary" id="animals-empty-reset">Сбросить фильтры</button>` : `<button type="button" class="btn-admin btn-admin--primary" data-new-animal>${icon('plus', 16)} Добавить животное</button>`}
      </div>`;
      const er = $('#animals-empty-reset');
      if (er) er.addEventListener('click', resetAnimalsFilters);
      return;
    }
    listEl.innerHTML = `<div class="alist__head"><span>Карточка</span><span class="alist__col-cat">Категория</span><span class="alist__col-facts">Факты</span><span>Статус</span><span class="alist__head-actions">Действия</span></div>${list.map(animalRowHTML).join('')}`;
  }

  function resetAnimalsFilters() {
    A.filters = { q: '', category: 'all', status: 'all', sort: 'order' };
    renderPage({ keepScroll: true });
  }

  function bindAnimals() {
    const search = $('#animals-search');
    const category = $('#animals-category');
    const sort = $('#animals-sort');
    const status = $('#animals-status');
    const reset = $('#animals-reset');
    const listEl = $('#animals-list');
    search.addEventListener('input', () => { A.filters.q = search.value; refreshAnimalsList(); });
    category.addEventListener('change', () => { A.filters.category = category.value; refreshAnimalsList(); });
    sort.addEventListener('change', () => { A.filters.sort = sort.value; refreshAnimalsList(); });
    status.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-status]');
      if (!btn) return;
      A.filters.status = btn.dataset.status;
      $$('button', status).forEach((b) => b.classList.toggle('is-active', b === btn));
      refreshAnimalsList();
    });
    reset.addEventListener('click', resetAnimalsFilters);
    listEl.addEventListener('click', (e) => {
      const actionBtn = e.target.closest('[data-action]');
      if (actionBtn) { e.stopPropagation(); handleAnimalRowAction(actionBtn.dataset.action, actionBtn.dataset.id, actionBtn.dataset.dir); return; }
      const row = e.target.closest('.alist__row');
      if (row) openEditor(row.dataset.id);
    });
    listEl.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const row = e.target.closest('.alist__row');
      if (row && e.target === row) { e.preventDefault(); openEditor(row.dataset.id); }
    });
    refreshAnimalsList();
  }

  function publishProblems(a) {
    const problems = [];
    if (!a.image) problems.push('главное фото');
    if (!String(a.tagline || '').trim()) problems.push('краткое описание');
    if (String(a.description || '').trim().length < 40) problems.push('подробное описание');
    return problems;
  }

  async function handleAnimalRowAction(action, id, dir) {
    if (A.animalsBusy) return;
    const animal = A.content.animals.find((a) => a.id === id);
    if (!animal) return;
    if (action === 'toggle-publish') {
      const nextStatus = animal.status === 'published' ? 'draft' : 'published';
      if (nextStatus === 'published') {
        const problems = publishProblems(animal);
        if (problems.length) { toast(`Нельзя опубликовать: добавьте ${problems.join(', ')}. Откройте карточку и заполните поля.`, 'error'); return; }
      }
      A.animalsBusy = true;
      try {
        const next = clone(A.content);
        const a = next.animals.find((x) => x.id === id);
        a.status = nextStatus;
        a.updatedAt = new Date().toISOString();
        await commitContent(next, nextStatus === 'published' ? `«${a.name}» опубликована` : `«${a.name}» скрыта в черновики`);
        refreshAnimalsList();
      } catch (err) { handleMutationError(err); } finally { A.animalsBusy = false; }
      return;
    }
    if (action === 'move-animal') {
      const d = Number(dir);
      const idx = A.content.animals.findIndex((a) => a.id === id);
      const j = idx + d;
      if (idx < 0 || j < 0 || j >= A.content.animals.length) return;
      A.animalsBusy = true;
      try {
        const next = clone(A.content);
        const tmp = next.animals[idx]; next.animals[idx] = next.animals[j]; next.animals[j] = tmp;
        await commitContent(next, null);
        refreshAnimalsList();
      } catch (err) { handleMutationError(err); } finally { A.animalsBusy = false; }
      return;
    }
    if (action === 'duplicate-animal') {
      A.animalsBusy = true;
      try {
        const next = clone(A.content);
        const idx = next.animals.findIndex((a) => a.id === id);
        const copy = clone(next.animals[idx]);
        const now = new Date().toISOString();
        copy.id = genId('a');
        copy.name = `${animal.name} (копия)`;
        copy.slug = '';
        copy.status = 'draft';
        copy.featured = false;
        copy.createdAt = now;
        copy.updatedAt = now;
        next.animals.splice(idx + 1, 0, copy);
        await commitContent(next, `Создана копия «${animal.name}» — пока это черновик`);
        refreshAnimalsList();
      } catch (err) { handleMutationError(err); } finally { A.animalsBusy = false; }
      return;
    }
    if (action === 'delete-animal') {
      confirmDialog({
        title: 'Удалить карточку?',
        bodyHtml: `<p>Карточка <strong>«${esc(animal.name)}»</strong> будет удалена с сайта без возможности восстановления. Если сомневаетесь, снимите её с публикации — она останется в черновиках.</p>`,
        confirmLabel: 'Удалить карточку',
        kind: 'danger',
        onConfirm: async () => {
          A.animalsBusy = true;
          try {
            const next = clone(A.content);
            next.animals = next.animals.filter((a) => a.id !== id);
            await commitContent(next, `Карточка «${animal.name}» удалена`);
            refreshAnimalsList();
          } catch (err) { A.animalsBusy = false; throw err; }
          A.animalsBusy = false;
        }
      });
    }
  }

  async function commitContent(next, successMsg) {
    const res = await api('/api/admin/content', { method: 'PUT', body: { baseVersion: A.content.version, content: next } });
    A.content = res.content;
    A.meta = res.meta;
    if (successMsg) toast(successMsg, 'success');
    return res;
  }

  /* ======================================================================
     РЕДАКТОР КАРТОЧКИ
     ====================================================================== */
  function newAnimalDraft() {
    const cat = A.content.categories[0];
    const now = new Date().toISOString();
    return {
      id: genId('a'), slug: '', name: '', latin: '', categoryId: cat ? cat.id : '', tagline: '', description: '',
      image: '', gallery: [], imageAlt: '', status: 'draft', featured: false, tags: [],
      facts: { lifespan: '', size: '', weight: '', difficulty: 'Средняя', activity: 'Умеренная', noise: 'Умеренная' },
      character: [], care: [
        { icon: 'home', title: 'Жильё', text: '' },
        { icon: 'food', title: 'Питание', text: '' },
        { icon: 'brush', title: 'Уход', text: '' },
        { icon: 'activity', title: 'Активность и игры', text: '' }
      ],
      health: '', suitable: [], notSuitable: [], factsList: [], checklist: [],
      seoTitle: '', seoDescription: '', createdAt: now, updatedAt: now
    };
  }

  function openNewAnimal() {
    if (!A.content.categories.length) { toast('Сначала создайте хотя бы одну категорию', 'error'); A.pendingNav = null; A.page = 'categories'; renderPage(); return; }
    const draft = newAnimalDraft();
    A.editor = { mode: 'new', animalId: draft.id, draft, tab: 'main', dirty: false, savedSnapshot: JSON.stringify(draft), slugTouched: false, uploading: '', saving: false, errors: {} };
    A.page = 'editor';
    sidebarOpen(false);
    renderPage();
  }

  function openEditor(id) {
    const animal = A.content.animals.find((a) => a.id === id);
    if (!animal) { toast('Карточка не найдена', 'error'); return; }
    const draft = clone(animal);
    A.editor = { mode: 'edit', animalId: id, draft, tab: 'main', dirty: false, savedSnapshot: JSON.stringify(draft), slugTouched: true, uploading: '', saving: false, errors: {} };
    A.page = 'editor';
    sidebarOpen(false);
    renderPage();
  }

  function completeness(a) {
    const f = a.facts || {};
    const careOk = (a.care || []).filter((c) => c.title && String(c.text || '').trim().length >= 20).length;
    const items = [
      { ok: Boolean(String(a.name || '').trim()), label: 'Название' },
      { ok: Boolean(catById(a.categoryId) && a.categoryId), label: 'Категория' },
      { ok: Boolean(a.image), label: 'Главное фото' },
      { ok: String(a.tagline || '').trim().length >= 20, label: 'Краткое описание' },
      { ok: String(a.description || '').trim().length >= 80, label: 'Подробное описание' },
      { ok: (a.character || []).filter((x) => String(x).trim()).length >= 3, label: 'Характер: минимум 3 пункта' },
      { ok: careOk >= 4, label: '4 заполненных блока ухода' },
      { ok: Boolean(String(f.lifespan || '').trim() && String(f.size || '').trim() && String(f.weight || '').trim()), label: 'Срок жизни, размер и вес' },
      { ok: (a.factsList || []).filter((x) => String(x).trim()).length >= 3, label: 'Интересные факты: минимум 3' },
      { ok: (a.checklist || []).filter((x) => String(x).trim()).length >= 5, label: 'Чек-лист: минимум 5 пунктов' },
      { ok: Boolean(String(a.seoTitle || '').trim() && String(a.seoDescription || '').trim()), label: 'SEO-заголовок и описание' }
    ];
    const done = items.filter((i) => i.ok).length;
    return { items, done, total: items.length, percent: Math.round((done / items.length) * 100) };
  }

  function tabComplete(d) {
    return {
      main: Boolean(String(d.name || '').trim() && d.categoryId && d.image && String(d.tagline || '').trim()),
      content: Boolean(String(d.description || '').trim().length >= 40 && (d.character || []).filter((x) => String(x).trim()).length >= 3),
      care: Boolean((d.care || []).filter((c) => c.title && String(c.text || '').trim()).length >= 4 && (d.checklist || []).filter((x) => String(x).trim()).length >= 3),
      media: Boolean(d.image && String(d.seoTitle || '').trim() && String(d.seoDescription || '').trim())
    };
  }

  function previewCardHTML(d) {
    const cat = catById(d.categoryId);
    const tags = (d.tags || []).slice(0, 3).map((t) => `<span class="pv-tag">${esc(t)}</span>`).join('') + ((d.tags || []).length > 3 ? `<span class="pv-tag">+${d.tags.length - 3}</span>` : '');
    const diff = d.facts.difficulty;
    const levelCls = diff === 'Низкая' ? '' : diff === 'Высокая' ? ' pv-level__dot--high' : ' pv-level__dot--medium';
    const diffLabel = diff === 'Низкая' ? 'Уход: простой' : diff === 'Высокая' ? 'Уход: сложный' : 'Уход: средний';
    return `<article class="pv-animal cat-${esc(cat.color)}">
      <div class="pv-animal__media">
        ${d.image ? `<img src="${esc(d.image)}" alt="">` : `<div class="pv-animal__empty"><span>${esc(cat.emoji)}</span><small>Добавьте главное фото</small></div>`}
        <span class="pv-animal__badge">${esc(cat.emoji)} ${esc(cat.name)}</span>
        ${d.status === 'draft' ? `<span class="pv-animal__draft">Черновик</span>` : d.featured ? `<span class="pv-animal__featured">${icon('star', 11)} Выбор редакции</span>` : ''}
      </div>
      <div class="pv-animal__body">
        <h3>${esc(d.name || 'Название карточки')}</h3>
        ${d.latin ? `<p class="pv-animal__latin">${esc(d.latin)}</p>` : ''}
        <p class="pv-animal__tagline">${esc(d.tagline || 'Краткое описание появится здесь — расскажите, чем этот питомец цепляет.')}</p>
        ${tags ? `<div class="pv-animal__tags">${tags}</div>` : ''}
        <div class="pv-animal__foot">
          <span>${icon('clock', 14)} ${esc(d.facts.lifespan || 'срок жизни')}</span>
          <span class="pv-level"><i class="pv-level__dot${levelCls}"></i>${diffLabel}</span>
        </div>
      </div>
    </article>`;
  }

  function careListHTML(d) {
    const icons = (A.meta && A.meta.careIcons) || [];
    const items = d.care || [];
    return items.map((c, i) => `<div class="rep-card">
      <div class="rep-card__head">
        <span class="rep-card__num">${String(i + 1).padStart(2, '0')}</span>
        <span class="f-label" style="margin:0">Блок ухода</span>
        <div class="rep-row__tools">
          <button type="button" class="icon-btn" data-action="list-move" data-list="care" data-index="${i}" data-dir="-1" title="Выше"${i === 0 ? ' disabled' : ''}>${icon('arrow-up', 14)}</button>
          <button type="button" class="icon-btn" data-action="list-move" data-list="care" data-index="${i}" data-dir="1" title="Ниже"${i === items.length - 1 ? ' disabled' : ''}>${icon('arrow-down', 14)}</button>
          <button type="button" class="icon-btn icon-btn--danger" data-action="list-remove" data-list="care" data-index="${i}" title="Удалить блок">${icon('trash', 14)}</button>
        </div>
      </div>
      <div class="f-grid f-grid--care">
        <label class="f-group"><span class="f-label">Иконка</span><select class="select select--sm" data-field="care.${i}.icon">${icons.map((ic) => `<option value="${esc(ic.id)}"${c.icon === ic.id ? ' selected' : ''}>${esc(ic.label)}</option>`).join('')}</select></label>
        <label class="f-group"><span class="f-label">Заголовок</span><input class="input input--sm" data-field="care.${i}.title" value="${esc(c.title || '')}" maxlength="60" placeholder="Например, Питание"></label>
      </div>
      <label class="f-group" style="margin-top:10px"><span class="f-label">Текст блока</span><textarea class="textarea textarea--sm" data-field="care.${i}.text" rows="4" maxlength="1200" placeholder="Что важно знать об этом аспекте ухода?">${esc(c.text || '')}</textarea><span class="f-counter" data-counter-for="care.${i}.text" data-max="1200"></span></label>
    </div>`).join('') + `<button type="button" class="add-btn" data-action="list-add" data-list="care">${icon('plus', 15)} Добавить блок ухода</button>`;
  }

  function stringListHTML(name, items) {
    const cfg = LIST_CONFIG[name];
    if (!cfg) return '';
    const isLong = name === 'factsList';
    return items.map((val, i) => `<div class="rep-row${isLong ? ' rep-row--top' : ''}">
      ${name === 'factsList' ? `<span class="rep-row__num">${i + 1}</span>` : ''}
      ${isLong
        ? `<textarea class="textarea textarea--sm" data-list="${name}" data-index="${i}" rows="2" maxlength="${cfg.len}" placeholder="${esc(cfg.placeholder)}">${esc(val || '')}</textarea>`
        : `<input class="input" data-list="${name}" data-index="${i}" value="${esc(val || '')}" maxlength="${cfg.len}" placeholder="${esc(cfg.placeholder)}">`}
      <div class="rep-row__tools">
        <button type="button" class="icon-btn" data-action="list-move" data-list="${name}" data-index="${i}" data-dir="-1" title="Выше"${i === 0 ? ' disabled' : ''}>${icon('arrow-up', 14)}</button>
        <button type="button" class="icon-btn" data-action="list-move" data-list="${name}" data-index="${i}" data-dir="1" title="Ниже"${i === items.length - 1 ? ' disabled' : ''}>${icon('arrow-down', 14)}</button>
        <button type="button" class="icon-btn icon-btn--danger" data-action="list-remove" data-list="${name}" data-index="${i}" title="Удалить">${icon('x', 15)}</button>
      </div>
    </div>`).join('') + `<button type="button" class="add-btn" data-action="list-add" data-list="${name}">${icon('plus', 15)} Добавить ${esc(cfg.label)} <span class="add-btn__count">${items.length} / ${cfg.max}</span></button>`;
  }

  function renderMainUpload() {
    const d = A.editor.draft;
    const uploading = A.editor.uploading === 'main';
    if (d.image) {
      return `<div class="upload upload--has${uploading ? ' is-loading' : ''}" data-drop="main">
        <img src="${esc(d.image)}" alt="Главное фото">
        <div class="upload__overlay">
          <button type="button" class="btn-admin btn-admin--light btn-admin--sm" data-action="pick-main-image">${icon('refresh', 15)} Заменить</button>
          <button type="button" class="btn-admin btn-admin--danger-light btn-admin--sm" data-action="remove-main-image">${icon('trash', 15)} Удалить</button>
        </div>
        ${uploading ? '<div class="upload__loading">Загружаем фото…</div>' : ''}
      </div><input type="file" id="main-file" accept="image/jpeg,image/png,image/webp" hidden>`;
    }
    return `<div class="upload${uploading ? ' is-loading' : ''}" data-drop="main">
      <div class="upload__empty">
        <span class="upload__icon">${icon('image', 26)}</span>
        <strong>${uploading ? 'Загружаем фото…' : 'Перетащите фото сюда или нажмите'}</strong>
        <span>PNG, JPG или WebP · до 20 МБ · сожмём автоматически</span>
        <button type="button" class="btn-admin btn-admin--outline btn-admin--sm" data-action="pick-main-image">${icon('upload', 15)} Выбрать файл</button>
      </div>
    </div><input type="file" id="main-file" accept="image/jpeg,image/png,image/webp" hidden>`;
  }

  function renderGallery() {
    const d = A.editor.draft;
    const items = d.gallery || [];
    const uploading = A.editor.uploading === 'gallery';
    const tiles = items.map((url, i) => `<div class="gallery-item"><img src="${esc(url)}" alt=""><button type="button" class="gallery-item__remove" data-action="remove-gallery" data-index="${i}" title="Удалить фото" aria-label="Удалить фото ${i + 1}">${icon('x', 14)}</button></div>`).join('');
    const loadingTile = uploading ? `<div class="gallery-item gallery-item--loading"><span>Загружаем…</span></div>` : '';
    const addTile = items.length < 4 && !uploading ? `<button type="button" class="gallery-add" data-action="pick-gallery">${icon('plus', 22)}<span>Добавить фото</span><small>${items.length} из 4</small></button>` : '';
    return `${tiles}${loadingTile}${addTile}<input type="file" id="gallery-files" accept="image/jpeg,image/png,image/webp" multiple hidden>`;
  }

  function renderTags() {
    const d = A.editor.draft;
    return (d.tags || []).map((t, i) => `<span class="tag-chip">${esc(t)}<button type="button" data-action="tag-remove" data-index="${i}" aria-label="Удалить тег ${esc(t)}">${icon('x', 12)}</button></span>`).join('');
  }

  function editorPageHTML() {
    const ed = A.editor;
    const d = ed.draft;
    const comp = completeness(d);
    const tc = tabComplete(d);
    const isPub = d.status === 'published';
    const canOpenSite = ed.mode === 'edit' && isPub && d.slug && !ed.dirty;
    const tabs = ['main', 'content', 'care', 'media'];
    const tabLabels = { main: 'Основное', content: 'Описание и характер', care: 'Уход и факты', media: 'Медиа и SEO' };
    const iconOptions = ((A.meta && A.meta.careIcons) || []);
    const diffOptions = ((A.meta && A.meta.difficulties) || ['Низкая', 'Средняя', 'Высокая']);
    const actOptions = ((A.meta && A.meta.activities) || ['Спокойная', 'Умеренная', 'Высокая']);
    const noiseOptions = ((A.meta && A.meta.noiseLevels) || ['Тихая', 'Умеренная', 'Громкая']);
    const catOptions = A.content.categories.map((c) => `<option value="${esc(c.id)}"${d.categoryId === c.id ? ' selected' : ''}>${esc(c.emoji)} ${esc(c.name)}</option>`).join('');
    const counter = (value, max) => `${String(value || '').length} / ${max}`;

    const mainPane = `<div class="editor-pane${ed.tab === 'main' ? ' is-active' : ''}" data-pane="main">
      <div class="form-card">
        <div class="form-card__head"><h3>Главное фото</h3><p>Обложка карточки в каталоге и на главной. Лучше всего подходят горизонтальные фото питомца.</p></div>
        <div id="main-upload-wrap">${renderMainUpload()}</div>
        <p class="field-error" data-error-for="image" hidden></p>
        ${d.image ? `<p class="f-hint" style="margin-top:10px">Фото автоматически сжимается до 1400 px по длинной стороне и сохраняется в WebP.</p>` : ''}
      </div>
      <div class="form-card">
        <div class="form-card__head"><h3>Кто это?</h3><p>Основная информация, которую посетители увидят первой.</p></div>
        <div class="f-grid">
          <label class="f-group"><span class="f-label">Название <span class="f-req">*</span></span><input class="input" data-field="name" value="${esc(d.name)}" placeholder="Например, Кролик декоративный" maxlength="80" autocomplete="off"><span class="field-error" data-error-for="name" hidden></span></label>
          <label class="f-group"><span class="f-label">Латинское название</span><input class="input" data-field="latin" value="${esc(d.latin)}" placeholder="Oryctolagus cuniculus" maxlength="100" autocomplete="off"><span class="f-hint">Показывается под названием мелким шрифтом.</span></label>
        </div>
        <div class="f-grid" style="margin-top:14px">
          <label class="f-group"><span class="f-label">Категория <span class="f-req">*</span></span><select class="select" data-field="categoryId">${catOptions}</select><span class="field-error" data-error-for="categoryId" hidden></span></label>
          <div class="f-group"><label class="f-label" for="slug-input">Адрес карточки</label><div class="input-group"><span class="input-prefix">/animals/</span><input class="input" data-field="slug" id="slug-input" value="${esc(d.slug)}" placeholder="krolik-dekorativnyj" maxlength="72" autocomplete="off"><button type="button" class="input-btn" data-action="slug-from-name" title="Сгенерировать из названия" aria-label="Сгенерировать из названия">${icon('refresh', 15)}</button></div><span class="f-hint">Латиница, цифры и дефис. Если оставить пустым — придумаем автоматически.</span></div>
        </div>
        <label class="f-group" style="margin-top:14px"><span class="f-label">Краткое описание <span class="f-req">*</span></span><textarea class="textarea" data-field="tagline" rows="2" maxlength="240" placeholder="Одно-два предложения, чем этот питомец цепляет">${esc(d.tagline)}</textarea><span class="f-foot"><span class="field-error" data-error-for="tagline" hidden></span><span class="f-counter" data-counter-for="tagline" data-max="240">${counter(d.tagline, 240)}</span></span></label>
        <div class="f-group" style="margin-top:14px">
          <span class="f-label">Теги характера</span>
          <div class="tag-editor"><div class="tag-editor__list" id="tags-list">${renderTags()}</div><input class="tag-editor__input" id="tag-input" placeholder="Добавить тег и нажать Enter" maxlength="30" aria-label="Добавить тег"></div>
          <span class="f-hint">До 8 коротких тегов: «ласковая», «для квартиры», «неприхотливый».</span>
        </div>
      </div>
      <div class="form-card">
        <div class="form-card__head"><h3>Коротко о питомце</h3><p>Эти данные попадают в карточку каталога, шапку страницы и блок фактов.</p></div>
        <div class="f-grid f-grid--3">
          <label class="f-group"><span class="f-label">Сколько живёт</span><input class="input" data-field="facts.lifespan" value="${esc(d.facts.lifespan)}" placeholder="12–18 лет" maxlength="40"></label>
          <label class="f-group"><span class="f-label">Размер</span><input class="input" data-field="facts.size" value="${esc(d.facts.size)}" placeholder="45–60 см с хвостом" maxlength="60"></label>
          <label class="f-group"><span class="f-label">Вес</span><input class="input" data-field="facts.weight" value="${esc(d.facts.weight)}" placeholder="3–6 кг" maxlength="50"></label>
        </div>
        <div class="f-grid f-grid--3" style="margin-top:14px">
          <label class="f-group"><span class="f-label">Сложность ухода</span><select class="select" data-field="facts.difficulty">${diffOptions.map((o) => `<option${d.facts.difficulty === o ? ' selected' : ''}>${o}</option>`).join('')}</select></label>
          <label class="f-group"><span class="f-label">Активность</span><select class="select" data-field="facts.activity">${actOptions.map((o) => `<option${d.facts.activity === o ? ' selected' : ''}>${o}</option>`).join('')}</select></label>
          <label class="f-group"><span class="f-label">Шумность</span><select class="select" data-field="facts.noise">${noiseOptions.map((o) => `<option${d.facts.noise === o ? ' selected' : ''}>${o}</option>`).join('')}</select></label>
        </div>
      </div>
      <div class="form-card">
        <div class="form-card__head"><h3>Показ на главной</h3><p>Подборка «Выбор редакции» показывает до шести карточек.</p></div>
        <label class="switch-row">
          <span><strong>Выбор редакции</strong><small>Отметить карточку звёздочкой и показывать в подборке на главной странице.</small></span>
          <input type="checkbox" class="switch-input" data-field="featured"${d.featured ? ' checked' : ''}><span class="switch-ui" aria-hidden="true"></span>
        </label>
      </div>
    </div>`;

    const contentPane = `<div class="editor-pane${ed.tab === 'content' ? ' is-active' : ''}" data-pane="content">
      <div class="form-card">
        <div class="form-card__head"><h3>О виде</h3><p>Расскажите о происхождении, особенностях и том, что важно понимать будущему владельцу. Разделяйте абзацы пустой строкой.</p></div>
        <label class="f-group"><span class="f-label">Подробное описание <span class="f-req">*</span></span><textarea class="textarea" data-field="description" rows="11" maxlength="8000" placeholder="Несколько абзацев о виде или породе…">${esc(d.description)}</textarea><span class="f-foot"><span class="field-error" data-error-for="description" hidden></span><span class="f-counter" data-counter-for="description" data-max="8000">${counter(d.description, 8000)}</span></span></label>
      </div>
      <div class="form-card">
        <div class="form-card__head"><h3>Характер и поведение</h3><p>Короткие тезисы, которые помогают понять, каково это — жить с питомцем.</p></div>
        <div class="rep-list" id="rep-character">${stringListHTML('character', d.character || [])}</div>
      </div>
      <div class="form-card">
        <div class="form-card__head"><h3>Кому подойдёт</h3><p>Два честных списка: для кого питомец станет отличным выбором, а кому лучше поискать другого.</p></div>
        <div class="f-grid f-grid--lists">
          <div><p class="rep-title rep-title--yes">${icon('check', 15)} Подойдёт, если вы…</p><div class="rep-list" id="rep-suitable">${stringListHTML('suitable', d.suitable || [])}</div></div>
          <div><p class="rep-title rep-title--no">${icon('x', 14)} Лучше не стоит, если вы…</p><div class="rep-list" id="rep-notSuitable">${stringListHTML('notSuitable', d.notSuitable || [])}</div></div>
        </div>
      </div>
      <div class="form-card">
        <div class="form-card__head"><h3>Интересные факты</h3><p>3–5 неожиданных фактов, которые делают карточку живой и запоминающейся.</p></div>
        <div class="rep-list" id="rep-factsList">${stringListHTML('factsList', d.factsList || [])}</div>
      </div>
    </div>`;

    const carePane = `<div class="editor-pane${ed.tab === 'care' ? ' is-active' : ''}" data-pane="care">
      <div class="form-card">
        <div class="form-card__head"><h3>Блоки ухода</h3><p>Четыре основных блока: жильё, питание, уход и активность. Можно добавить свои — например, «Здоровье» или «Общение».</p></div>
        <div class="rep-list" id="rep-care">${careListHTML(d)}</div>
      </div>
      <div class="form-card">
        <div class="form-card__head"><h3>Здоровье и профилактика</h3><p>Отдельная выноска на странице: вакцинация, осмотры, тревожные признаки.</p></div>
        <label class="f-group"><span class="f-label">Текст о здоровье</span><textarea class="textarea" data-field="health" rows="4" maxlength="2000" placeholder="Плановые осмотры, прививки, на что обратить внимание…">${esc(d.health)}</textarea><span class="f-foot"><span></span><span class="f-counter" data-counter-for="health" data-max="2000">${counter(d.health, 2000)}</span></span></label>
      </div>
      <div class="form-card">
        <div class="form-card__head"><h3>Что понадобится</h3><p>Чек-лист покупок для первого похода в зоомагазин. Показывается в боковой колонке карточки.</p></div>
        <div class="rep-list" id="rep-checklist">${stringListHTML('checklist', d.checklist || [])}</div>
      </div>
    </div>`;

    const mediaPane = `<div class="editor-pane${ed.tab === 'media' ? ' is-active' : ''}" data-pane="media">
      <div class="form-card">
        <div class="form-card__head"><h3>Дополнительные фото</h3><p>До четырёх изображений. На странице карточки они появятся миниатюрами под главным фото и будут переключать его по клику.</p></div>
        <div class="gallery-grid" id="gallery-wrap">${renderGallery()}</div>
      </div>
      <div class="form-card">
        <div class="form-card__head"><h3>Доступность</h3><p>Описание фото для незрячих посетителей и поисковых систем.</p></div>
        <label class="f-group"><span class="f-label">Alt-текст главного фото</span><input class="input" data-field="imageAlt" value="${esc(d.imageAlt)}" maxlength="160" placeholder="Например: Белый кролик сидит на зелёной траве"><span class="f-hint">Если не заполнить, используется название карточки.</span></label>
      </div>
      <div class="form-card">
        <div class="form-card__head"><h3>Поисковая выдача (SEO)</h3><p>Заголовок и описание страницы в поиске. Если оставить пустыми, мы соберём их автоматически из названия и краткого описания.</p></div>
        <label class="f-group"><span class="f-label">SEO-заголовок</span><input class="input" data-field="seoTitle" value="${esc(d.seoTitle)}" maxlength="80" placeholder="Кролик декоративный: характер, уход и питание"><span class="f-foot"><span></span><span class="f-counter" data-counter-for="seoTitle" data-max="80">${counter(d.seoTitle, 80)}</span></span></label>
        <label class="f-group" style="margin-top:14px"><span class="f-label">SEO-описание</span><textarea class="textarea" data-field="seoDescription" rows="3" maxlength="200" placeholder="Всё о декоративном кролике: сколько живёт, чем кормить, как обустроить вольер и кому подойдёт питомец.">${esc(d.seoDescription)}</textarea><span class="f-foot"><span></span><span class="f-counter" data-counter-for="seoDescription" data-max="200">${counter(d.seoDescription, 200)}</span></span></label>
        <div class="serp" id="seo-preview">${seoPreviewHTML(d)}</div>
      </div>
      <div class="form-card">
        <div class="form-card__head"><h3>Служебная информация</h3></div>
        <dl class="meta-list">
          <div><dt>ID карточки</dt><dd><code>${esc(d.id)}</code></dd></div>
          <div><dt>Создана</dt><dd>${ed.mode === 'edit' ? esc(formatDate(d.createdAt)) : 'ещё не сохранена'}</dd></div>
          <div><dt>Изменена</dt><dd>${ed.mode === 'edit' ? esc(formatDate(d.updatedAt)) : '—'}</dd></div>
        </dl>
      </div>
    </div>`;

    return `<div class="editor">
      <div class="editor-top">
        <button type="button" class="editor-back" data-action="editor-back" title="К списку животных">${icon('chevron-left', 20)}<span>К списку</span></button>
        <div class="editor-top__title">
          <h1 class="js-editor-title">${esc(d.name || (ed.mode === 'new' ? 'Новая карточка' : 'Карточка без названия'))}</h1>
          <span class="dirty-pill" id="editor-dirty"></span>
        </div>
        <div class="editor-top__right">
          <a class="btn-admin btn-admin--ghost btn-admin--sm js-open-site${canOpenSite ? '' : ' is-disabled'}" id="editor-open-site" ${canOpenSite ? `href="/zooglazov/#/animals/${esc(d.slug)}" target="_blank" rel="noopener"` : 'aria-disabled="true" title="Опубликуйте карточку и сохраните изменения, чтобы открыть её на сайте"'}>На сайте ${icon('external', 14)}</a>
          <div class="segmented" role="group" aria-label="Статус карточки">
            <button type="button" data-status-choice="draft" class="${!isPub ? 'is-active' : ''}">Черновик</button>
            <button type="button" data-status-choice="published" class="${isPub ? 'is-active' : ''}">Опубликовано</button>
          </div>
          <button type="button" class="btn-admin btn-admin--primary" id="editor-save" data-action="save-editor">${icon('save', 16)} <span>Сохранить</span></button>
        </div>
      </div>
      <div class="editor-grid">
        <div class="editor-form" id="editor-form">
          <div class="editor-tabs" role="tablist" aria-label="Разделы карточки">
            ${tabs.map((t, i) => `<button type="button" class="editor-tab${ed.tab === t ? ' is-active' : ''}${tc[t] ? ' is-complete' : ''}" data-tab="${t}" role="tab" aria-selected="${ed.tab === t}"><span class="editor-tab__num">${tc[t] ? icon('check', 12) : i + 1}</span><span class="editor-tab__label">${tabLabels[t]}</span></button>`).join('')}
          </div>
          ${mainPane}${contentPane}${carePane}${mediaPane}
        </div>
        <aside class="editor-aside" aria-label="Предпросмотр карточки">
          <div class="pv-card">
            <div class="pv-card__head"><span>Предпросмотр карточки</span><span class="pv-card__status ${isPub ? 'is-pub' : ''}">${isPub ? 'Опубликована' : 'Черновик'}</span></div>
            <div id="pv-body">${previewCardHTML(d)}</div>
            <p class="pv-note">${icon('info', 13)} Так карточка будет выглядеть в каталоге. На странице животного добавятся описание, уход и факты.</p>
          </div>
          <div class="pv-card">
            <div class="pv-card__head"><span>Готовность карточки</span><strong id="completion-pct">${comp.percent}%</strong></div>
            <div class="progress"><div class="progress__fill" id="completion-bar" style="width:${comp.percent}%"></div></div>
            <ul class="check-list" id="completion-list">${checkListHTML(comp)}</ul>
            <p class="pv-note">${icon('sparkles', 13)} Полностью заполненная карточка помогает посетителю принять взвешенное решение.</p>
          </div>
        </aside>
      </div>
    </div>`;
  }

  function checkListHTML(comp) {
    return comp.items.map((it) => `<li class="${it.ok ? 'is-ok' : ''}"><span class="check-list__mark">${it.ok ? icon('check', 12) : ''}</span><span>${esc(it.label)}</span></li>`).join('');
  }

  function seoPreviewHTML(d) {
    const title = String(d.seoTitle || '').trim() || (d.name ? `${d.name}: характер, уход и содержание` : 'Заголовок карточки появится здесь');
    const desc = String(d.seoDescription || '').trim() || String(d.tagline || '').trim() || 'Краткое описание страницы в поисковой выдаче. Заполните SEO-поля выше, чтобы привлечь больше посетителей.';
    const slug = d.slug || 'slug';
    return `<div class="serp__label">${icon('search', 13)} Предпросмотр в поиске</div>
      <div class="serp__url"><span>zooglazov.ru</span> › animals › ${esc(slug)}</div>
      <div class="serp__title">${esc(title)} — ${esc((A.content.settings && A.content.settings.brandName) || 'Братец Кролик')}</div>
      <div class="serp__desc">${esc(desc.slice(0, 200))}</div>`;
  }

  function updateEditorPreview() {
    const d = A.editor.draft;
    const pv = $('#pv-body');
    if (pv) pv.innerHTML = previewCardHTML(d);
    const comp = completeness(d);
    const pct = $('#completion-pct');
    if (pct) pct.textContent = comp.percent + '%';
    const bar = $('#completion-bar');
    if (bar) bar.style.width = comp.percent + '%';
    const list = $('#completion-list');
    if (list) list.innerHTML = checkListHTML(comp);
    const seo = $('#seo-preview');
    if (seo) seo.innerHTML = seoPreviewHTML(d);
    const pvStatus = $('.pv-card__status');
    if (pvStatus) { pvStatus.textContent = d.status === 'published' ? 'Опубликована' : 'Черновик'; pvStatus.classList.toggle('is-pub', d.status === 'published'); }
    updateEditorCounters();
    updateEditorTabIndicators();
    refreshEditorDirty();
  }

  function updateEditorCounters() {
    const d = A.editor.draft;
    $$('[data-counter-for]').forEach((el) => {
      const path = el.dataset.counterFor.split('.');
      let val = d;
      for (const key of path) val = val && val[key];
      const max = el.dataset.max || '';
      el.textContent = `${String(val || '').length}${max ? ' / ' + max : ''}`;
    });
  }

  function updateEditorTabIndicators() {
    const tc = tabComplete(A.editor.draft);
    $$('.editor-tab').forEach((btn) => {
      const t = btn.dataset.tab;
      const num = btn.querySelector('.editor-tab__num');
      const idx = ['main', 'content', 'care', 'media'].indexOf(t) + 1;
      btn.classList.toggle('is-complete', Boolean(tc[t]));
      if (num) num.innerHTML = tc[t] ? icon('check', 12) : String(idx);
    });
  }

  function refreshEditorDirty() {
    if (!A.editor) return;
    const d = A.editor.draft;
    const dirty = JSON.stringify(d) !== A.editor.savedSnapshot;
    A.editor.dirty = dirty;
    const pill = $('#editor-dirty');
    if (pill) {
      let text = 'Все изменения сохранены', cls = '';
      if (dirty) { text = 'Есть несохранённые изменения'; cls = 'is-dirty'; }
      else if (A.editor.mode === 'new') { text = 'Новая карточка · не сохранена'; cls = 'is-new'; }
      pill.textContent = text;
      pill.className = 'dirty-pill' + (cls ? ' ' + cls : '');
    }
    const title = $('.js-editor-title');
    if (title) title.textContent = d.name.trim() || (A.editor.mode === 'new' ? 'Новая карточка' : 'Карточка без названия');
    const openSite = $('#editor-open-site');
    if (openSite) {
      const can = A.editor.mode === 'edit' && d.status === 'published' && d.slug && !dirty;
      openSite.classList.toggle('is-disabled', !can);
      if (can) { openSite.href = '/zooglazov/#/animals/' + d.slug; openSite.removeAttribute('aria-disabled'); openSite.removeAttribute('title'); openSite.setAttribute('target', '_blank'); openSite.setAttribute('rel', 'noopener'); }
      else { openSite.removeAttribute('href'); openSite.setAttribute('aria-disabled', 'true'); openSite.setAttribute('title', 'Опубликуйте карточку и сохраните изменения, чтобы открыть её на сайте'); }
    }
  }

  function clearFieldError(field) {
    const el = document.querySelector(`.field-error[data-error-for="${field}"]`);
    if (el) { el.hidden = true; el.textContent = ''; }
    const input = document.querySelector(`[data-field="${field}"]`);
    if (input) input.classList.remove('is-invalid');
  }

  function showEditorErrors(errors) {
    $$('.field-error').forEach((el) => { el.hidden = true; el.textContent = ''; });
    $$('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
    Object.entries(errors).forEach(([field, msg]) => {
      const el = document.querySelector(`.field-error[data-error-for="${field}"]`);
      if (el) { el.textContent = msg; el.hidden = false; }
      const input = document.querySelector(`[data-field="${field}"]`);
      if (input) input.classList.add('is-invalid');
    });
  }

  function rerenderList(listName) {
    const container = document.getElementById('rep-' + listName);
    if (!container) return;
    if (listName === 'care') container.innerHTML = careListHTML(A.editor.draft);
    else container.innerHTML = stringListHTML(listName, A.editor.draft[listName] || []);
  }

  function rerenderMainUpload() {
    const wrap = $('#main-upload-wrap');
    if (wrap) wrap.innerHTML = renderMainUpload();
  }

  function rerenderGallery() {
    const wrap = $('#gallery-wrap');
    if (wrap) wrap.innerHTML = renderGallery();
  }

  function handleListAction(action, listName, index, dir) {
    const d = A.editor.draft;
    const arr = d[listName];
    if (!Array.isArray(arr)) return;
    const max = listName === 'care' ? 8 : ((LIST_CONFIG[listName] || {}).max || 12);
    if (action === 'list-add') {
      if (arr.length >= max) { toast(`Достигнут лимит: не больше ${max} ${plural(max, ['пункта', 'пунктов', 'пунктов'])}`, 'error'); return; }
      arr.push(listName === 'care' ? { icon: 'paw', title: '', text: '' } : '');
      rerenderList(listName);
      const inputs = $$(`#rep-${listName} [data-list="${listName}"], #rep-${listName} [data-field^="care.${arr.length - 1}."]`);
      const target = inputs.find((el) => el.tagName === 'INPUT' || (el.tagName === 'TEXTAREA' && el.dataset.field && el.dataset.field.endsWith('.title'))) || inputs[0];
      if (target) target.focus();
    } else if (action === 'list-remove') {
      arr.splice(index, 1);
      rerenderList(listName);
    } else if (action === 'list-move') {
      const j = index + Number(dir);
      if (j < 0 || j >= arr.length) return;
      const tmp = arr[index]; arr[index] = arr[j]; arr[j] = tmp;
      rerenderList(listName);
    }
    updateEditorPreview();
  }

  function addTagFromInput() {
    const input = $('#tag-input');
    if (!input) return;
    const value = input.value.trim().replace(/^#+/, '').slice(0, 30);
    input.value = '';
    if (!value) return;
    const tags = A.editor.draft.tags || [];
    if (tags.length >= 8) { toast('Можно добавить не больше 8 тегов', 'error'); return; }
    if (tags.some((t) => t.toLowerCase() === value.toLowerCase())) { toast('Такой тег уже есть', 'info'); return; }
    tags.push(value);
    A.editor.draft.tags = tags;
    const list = $('#tags-list');
    if (list) list.innerHTML = renderTags();
    updateEditorPreview();
  }

  function switchEditorTab(tab) {
    if (!A.editor) return;
    A.editor.tab = tab;
    $$('.editor-tab').forEach((b) => { const on = b.dataset.tab === tab; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', String(on)); });
    $$('.editor-pane').forEach((p) => p.classList.toggle('is-active', p.dataset.pane === tab));
  }

  /* ----- загрузка изображений ----- */
  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        try {
          const maxSide = 1100;
          const scale = Math.min(1, maxSide / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
          const w = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
          const h = Math.max(1, Math.round((img.naturalHeight || 1) * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          const done = (blob) => { URL.revokeObjectURL(url); if (blob) resolve(blob); else reject(new Error('Не удалось обработать изображение')); };
          if (canvas.toBlob) canvas.toBlob((blob) => { if (blob) done(blob); else canvas.toBlob(done, 'image/jpeg', 0.88); }, 'image/webp', 0.8);
          else reject(new Error('Браузер не поддерживает обработку изображений'));
        } catch (err) { URL.revokeObjectURL(url); reject(new Error('Не удалось обработать изображение')); }
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Не удалось прочитать изображение. Попробуйте другой файл.')); };
      img.src = url;
    });
  }
  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Не удалось прочитать файл'));
      reader.readAsDataURL(blob);
    });
  }
  async function uploadImageFile(file) {
    if (!file) throw new Error('Файл не выбран');
    if (!/^image\/(jpeg|png|webp)$/i.test(file.type)) throw new Error(`Формат «${file.name}» не поддерживается. Нужны JPG, PNG или WebP.`);
    if (file.size > 25 * 1024 * 1024) throw new Error('Файл больше 25 МБ — выберите изображение поменьше.');
    const blob = await compressImage(file);
    const dataUrl = await blobToDataUrl(blob);
    const res = await api('/api/admin/upload', { method: 'POST', body: { dataUrl } });
    return res.url;
  }
  async function uploadMainFile(file) {
    if (!file || !A.editor) return;
    if (A.editor.uploading) { toast('Дождитесь окончания загрузки предыдущего фото', 'info'); return; }
    A.editor.uploading = 'main';
    rerenderMainUpload();
    try {
      const url = await uploadImageFile(file);
      A.editor.draft.image = url;
      delete A.editor.errors.image;
      clearFieldError('image');
      toast('Фото загружено', 'success');
    } catch (err) {
      if (err && err.status === 409) openConflict(err); else toast(err.message || 'Не удалось загрузить фото', 'error');
    } finally {
      A.editor.uploading = '';
      rerenderMainUpload();
      updateEditorPreview();
    }
  }
  async function uploadGalleryFiles(fileList) {
    if (!A.editor) return;
    const files = Array.from(fileList || []);
    if (!files.length) return;
    if (A.editor.uploading) { toast('Дождитесь окончания загрузки предыдущих фото', 'info'); return; }
    const d = A.editor.draft;
    const free = Math.max(0, 4 - (d.gallery || []).length);
    if (free <= 0) { toast('Можно добавить не больше 4 дополнительных фото', 'error'); return; }
    const batch = files.slice(0, free);
    if (files.length > free) toast(`Можно добавить ещё ${free} ${plural(free, ['фото', 'фото', 'фото'])} — лишние файлы пропущены`, 'info');
    A.editor.uploading = 'gallery';
    rerenderGallery();
    let added = 0;
    for (const file of batch) {
      try {
        const url = await uploadImageFile(file);
        if (!A.editor.draft.gallery.includes(url)) { A.editor.draft.gallery.push(url); added += 1; }
      } catch (err) {
        if (err && err.status === 409) { openConflict(err); break; }
        toast(`${file.name}: ${err.message || 'не удалось загрузить'}`, 'error');
      }
    }
    A.editor.uploading = '';
    rerenderGallery();
    updateEditorPreview();
    if (added) toast(`Добавлено ${added} ${plural(added, ['фото', 'фото', 'фото'])}`, 'success');
  }

  function bindEditor() {
    const form = $('#editor-form');
    const editorRoot = $('#admin-content .editor');
    if (!form || !editorRoot) return;
    const syncFromInput = (t) => {
      if (!A.editor) return;
      const d = A.editor.draft;
      if (t.dataset.field) {
        const path = t.dataset.field.split('.');
        let obj = d;
        for (let i = 0; i < path.length - 1; i++) obj = obj[path[i]];
        const key = path[path.length - 1];
        if (t.type === 'checkbox') obj[key] = t.checked;
        else obj[key] = t.value;
        const field = t.dataset.field;
        if (field === 'name' && !A.editor.slugTouched) {
          d.slug = slugifyRu(t.value);
          const slugInput = $('#slug-input');
          if (slugInput) slugInput.value = d.slug;
        }
        if (field === 'slug') {
          A.editor.slugTouched = true;
          const clean = slugifyRu(t.value);
          if (t.value !== clean) t.value = clean;
          d.slug = clean;
        }
        if (field === 'categoryId') {
          const cat = catById(d.categoryId);
          if (cat) d.categoryId = cat.id;
        }
        if (A.editor.errors[field]) { delete A.editor.errors[field]; clearFieldError(field); }
      } else if (t.dataset.list) {
        const name = t.dataset.list;
        const idx = Number(t.dataset.index);
        if (Array.isArray(d[name])) d[name][idx] = t.value;
      }
      updateEditorPreview();
    };
    form.addEventListener('input', (e) => { if (e.target.matches('[data-field], [data-list]')) syncFromInput(e.target); });
    form.addEventListener('change', (e) => { if (e.target.matches('select[data-field], input[type=checkbox][data-field]')) syncFromInput(e.target); });

    editorRoot.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('.editor-tab');
      if (tabBtn) { switchEditorTab(tabBtn.dataset.tab); return; }
      const statusBtn = e.target.closest('[data-status-choice]');
      if (statusBtn) {
        A.editor.draft.status = statusBtn.dataset.statusChoice;
        $$('[data-status-choice]').forEach((b) => b.classList.toggle('is-active', b === statusBtn));
        updateEditorPreview();
        return;
      }
      const actionBtn = e.target.closest('[data-action]');
      if (actionBtn) {
        const act = actionBtn.dataset.action;
        if (act === 'editor-back') { requestNavigate('animals'); return; }
        if (act === 'save-editor') { saveEditor(); return; }
        if (act === 'slug-from-name') {
          const slug = slugifyRu(A.editor.draft.name);
          A.editor.draft.slug = slug; A.editor.slugTouched = false;
          const si = $('#slug-input'); if (si) si.value = slug;
          updateEditorPreview();
          return;
        }
        if (act === 'pick-main-image') { const fi = $('#main-file'); if (fi) fi.click(); return; }
        if (act === 'remove-main-image') { A.editor.draft.image = ''; rerenderMainUpload(); updateEditorPreview(); return; }
        if (act === 'pick-gallery') { const gi = $('#gallery-files'); if (gi) gi.click(); return; }
        if (act === 'remove-gallery') { A.editor.draft.gallery.splice(Number(actionBtn.dataset.index), 1); rerenderGallery(); updateEditorPreview(); return; }
        if (act === 'tag-remove') {
          A.editor.draft.tags.splice(Number(actionBtn.dataset.index), 1);
          const list = $('#tags-list'); if (list) list.innerHTML = renderTags();
          updateEditorPreview();
          return;
        }
        if (act === 'list-add' || act === 'list-remove' || act === 'list-move') {
          handleListAction(act, actionBtn.dataset.list, Number(actionBtn.dataset.index), actionBtn.dataset.dir);
          return;
        }
      }
      const empty = e.target.closest('.upload__empty');
      if (empty) { const fi = $('#main-file'); if (fi) fi.click(); }
    });

    form.addEventListener('change', (e) => {
      if (e.target.id === 'main-file') { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) uploadMainFile(f); }
      else if (e.target.id === 'gallery-files') { const files = e.target.files ? Array.from(e.target.files) : []; e.target.value = ''; uploadGalleryFiles(files); }
    });

    form.addEventListener('keydown', (e) => {
      if (e.target.id === 'tag-input') {
        if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTagFromInput(); }
        else if (e.key === 'Backspace' && !e.target.value) {
          const tags = A.editor.draft.tags || [];
          if (tags.length) { tags.pop(); const list = $('#tags-list'); if (list) list.innerHTML = renderTags(); updateEditorPreview(); }
        }
      }
    });
    form.addEventListener('focusout', (e) => { if (e.target.id === 'tag-input') addTagFromInput(); });

    form.addEventListener('dragover', (e) => { const zone = e.target.closest('[data-drop]'); if (!zone) return; e.preventDefault(); zone.classList.add('is-dragover'); });
    form.addEventListener('dragleave', (e) => { const zone = e.target.closest('[data-drop]'); if (zone && !zone.contains(e.relatedTarget)) zone.classList.remove('is-dragover'); });
    form.addEventListener('drop', (e) => {
      const zone = e.target.closest('[data-drop]'); if (!zone) return;
      e.preventDefault(); zone.classList.remove('is-dragover');
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) uploadMainFile(file);
    });

    updateEditorCounters();
    updateEditorPreview();
  }

  function editorErrorsFor(draft, status) {
    const errors = {};
    if (!String(draft.name || '').trim()) errors.name = 'Укажите название животного';
    if (!draft.categoryId || !A.content.categories.some((c) => c.id === draft.categoryId)) errors.categoryId = 'Выберите категорию';
    if (status === 'published') {
      if (!draft.image) errors.image = 'Для публикации нужно главное фото';
      if (!String(draft.tagline || '').trim()) errors.tagline = 'Добавьте краткое описание';
      if (String(draft.description || '').trim().length < 40) errors.description = 'Для публикации нужно подробное описание — хотя бы несколько предложений';
    }
    return errors;
  }

  function tabForField(field) {
    if (field === 'description') return 'content';
    return 'main';
  }

  async function saveEditor(explicitStatus) {
    if (!A.editor || A.editor.saving) return;
    if (A.editor.uploading) { toast('Дождитесь окончания загрузки фото', 'info'); return; }
    const ed = A.editor;
    const d = ed.draft;
    const status = explicitStatus || d.status;
    d.status = status;
    const errors = editorErrorsFor(d, status);
    if (Object.keys(errors).length) {
      ed.errors = errors;
      showEditorErrors(errors);
      updateEditorPreview();
      const firstField = Object.keys(errors)[0];
      switchEditorTab(tabForField(firstField));
      const input = document.querySelector(`[data-field="${firstField}"]`);
      if (input) { input.focus(); input.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      toast(Object.values(errors)[0], 'error');
      return;
    }
    ed.saving = true;
    const saveBtn = $('#editor-save');
    if (saveBtn) { saveBtn.disabled = true; saveBtn.innerHTML = `${icon('refresh', 16)} <span>Сохраняем…</span>`; }
    try {
      const candidate = clone(d);
      candidate.status = status;
      const now = new Date().toISOString();
      candidate.updatedAt = now;
      if (!candidate.createdAt) candidate.createdAt = now;
      candidate.slug = slugifyRu(candidate.slug || candidate.name) || genId('animal');
      const next = clone(A.content);
      const idx = next.animals.findIndex((a) => a.id === candidate.id);
      if (idx >= 0) next.animals[idx] = candidate; else next.animals.unshift(candidate);
      const res = await commitContent(next, null);
      const saved = res.content.animals.find((a) => a.id === candidate.id) || candidate;
      ed.mode = 'edit';
      ed.animalId = saved.id;
      ed.draft = clone(saved);
      ed.savedSnapshot = JSON.stringify(ed.draft);
      ed.dirty = false;
      ed.errors = {};
      ed.saving = false;
      A.editor = ed;
      renderPage({ keepScroll: true });
      toast(status === 'published' ? 'Карточка сохранена и опубликована' : 'Карточка сохранена в черновиках', 'success');
    } catch (err) {
      ed.saving = false;
      if (saveBtn) { saveBtn.disabled = false; saveBtn.innerHTML = `${icon('save', 16)} <span>Сохранить</span>`; }
      if (err && err.status === 409) openConflict(err);
      else if (err && err.field) { ed.errors = { [err.field]: err.message }; showEditorErrors(ed.errors); switchEditorTab(tabForField(err.field)); toast(err.message, 'error'); }
      else if (err && err.status === 400) { switchEditorTab('main'); toast(err.message || 'Проверьте заполнение полей', 'error'); }
      else toast(err.message || 'Не удалось сохранить карточку', 'error');
    }
  }

  /* ======================================================================
     КАТЕГОРИИ
     ====================================================================== */
  function categoriesPageHTML() {
    const cats = A.content.categories;
    const cards = cats.map((c, i) => {
      const n = countByCategory(c.id);
      return `<article class="cat-admin-card cat-${esc(c.color)}">
        <div class="cat-admin-card__top">
          <span class="cat-admin-card__emoji">${esc(c.emoji)}</span>
          <div class="cat-admin-card__tools">
            <button type="button" class="icon-btn" data-action="move-category" data-id="${esc(c.id)}" data-dir="-1" title="Выше"${i === 0 ? ' disabled' : ''}>${icon('arrow-up', 15)}</button>
            <button type="button" class="icon-btn" data-action="move-category" data-id="${esc(c.id)}" data-dir="1" title="Ниже"${i === cats.length - 1 ? ' disabled' : ''}>${icon('arrow-down', 15)}</button>
            <button type="button" class="icon-btn" data-action="edit-category" data-id="${esc(c.id)}" title="Редактировать">${icon('edit', 15)}</button>
            <button type="button" class="icon-btn icon-btn--danger" data-action="delete-category" data-id="${esc(c.id)}" title="Удалить">${icon('trash', 15)}</button>
          </div>
        </div>
        <h3>${esc(c.name)}</h3>
        <p>${esc(c.description || 'Описание пока не добавлено.')}</p>
        <div class="cat-admin-card__foot">
          <span class="cat-admin-card__count">${n} ${plural(n, ['карточка', 'карточки', 'карточек'])}</span>
          <a class="link-btn" href="/zooglazov/#/animals?category=${esc(c.id)}" target="_blank" rel="noopener">На сайте ${icon('external', 13)}</a>
        </div>
      </article>`;
    }).join('');
    return `<div class="page-head">
      <div>
        <p class="page-kicker">Структура</p>
        <h1>Категории <span class="count-badge">${cats.length}</span></h1>
        <p class="page-sub">Разделы каталога: «Кошки», «Собаки», «Птицы» и другие. Порядок категорий совпадает с порядком на главной странице.</p>
      </div>
      <div class="page-head__actions"><button type="button" class="btn-admin btn-admin--primary" data-action="add-category">${icon('plus', 17)} Добавить категорию</button></div>
    </div>
    ${cats.length ? `<div class="cat-admin-grid">${cards}</div>` : `<div class="empty-state"><div class="empty-state__emoji">🗂️</div><h3>Категорий пока нет</h3><p>Создайте первую категорию, чтобы добавлять в неё карточки животных.</p><button type="button" class="btn-admin btn-admin--primary" data-action="add-category">${icon('plus', 16)} Добавить категорию</button></div>`}
    <div class="note-strip">${icon('info', 16)}<span>Категорию с карточками удалить нельзя. Сначала перенесите животных в другой раздел.</span></div>`;
  }

  function bindCategories() {
    const content = $('#admin-content');
    content.onclick = async (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;
      const id = btn.dataset.id;
      if (action === 'add-category') { openCategoryModal(null); return; }
      if (action === 'edit-category') { openCategoryModal(id); return; }
      if (action === 'delete-category') { deleteCategoryFlow(id); return; }
      if (action === 'move-category') { moveCategoryFlow(id, Number(btn.dataset.dir)); return; }
    };
  }

  function openCategoryModal(catId) {
    const existing = catId ? A.content.categories.find((c) => c.id === catId) : null;
    const colors = (A.meta && A.meta.categoryColors) || [];
    const c = existing || { emoji: '🐾', name: '', slug: '', color: 'leaf', description: '' };
    openModal({
      title: existing ? 'Редактировать категорию' : 'Новая категория',
      wide: true,
      bodyHtml: `<div class="cat-form">
        <div class="cat-form__preview cat-${esc(c.color)}" id="cat-preview">
          <span class="cat-form__preview-emoji" id="cat-preview-emoji">${esc(c.emoji)}</span>
          <div><strong id="cat-preview-name">${esc(c.name || 'Название категории')}</strong><small id="cat-preview-desc">${esc(c.description || 'Короткое описание для карточки на главной')}</small></div>
        </div>
        <div class="f-grid f-grid--cat">
          <div class="f-group"><span class="f-label">Эмодзи</span><div class="emoji-field"><input class="input" id="cat-emoji" value="${esc(c.emoji)}" maxlength="8" data-autofocus><div class="emoji-picks">${EMOJI_PICKS.map((em) => `<button type="button" data-emoji-pick="${em}" aria-label="Выбрать ${em}">${em}</button>`).join('')}</div></div></div>
          <label class="f-group"><span class="f-label">Название <span class="f-req">*</span></span><input class="input" id="cat-name" value="${esc(c.name)}" maxlength="60" placeholder="Например, Пауки"></label>
        </div>
        <label class="f-group"><span class="f-label">Короткое описание</span><input class="input" id="cat-desc" value="${esc(c.description)}" maxlength="200" placeholder="Одно предложение для плитки на главной"></label>
        <label class="f-group"><span class="f-label">Адрес (slug)</span><input class="input" id="cat-slug" value="${esc(c.slug)}" maxlength="40" placeholder="auto-iz-nazvaniya"><span class="f-hint">Используется в адресе фильтра. Можно оставить пустым — сделаем из названия.</span></label>
        <div class="f-group"><span class="f-label">Цвет категории</span><div class="color-picks">${colors.map((col) => `<label class="color-pick cat-${esc(col.id)}" title="${esc(col.label)}"><input type="radio" name="cat-color" value="${esc(col.id)}"${c.color === col.id ? ' checked' : ''}><span class="color-pick__swatch"></span><span>${esc(col.label)}</span></label>`).join('')}</div></div>
      </div>`,
      actions: [
        { label: 'Отмена', kind: 'ghost', action: () => true },
        { label: existing ? 'Сохранить изменения' : 'Создать категорию', kind: 'primary', action: async (modalEl) => saveCategoryFromModal(modalEl, existing) }
      ]
    });
    const modal = $('#modal-root .modal');
    if (!modal) return;
    const nameInput = $('#cat-name', modal);
    const descInput = $('#cat-desc', modal);
    const emojiInput = $('#cat-emoji', modal);
    const preview = $('#cat-preview', modal);
    const syncPreview = () => {
      const checked = modal.querySelector('input[name="cat-color"]:checked');
      preview.className = 'cat-form__preview cat-' + (checked ? checked.value : 'leaf');
      $('#cat-preview-emoji', modal).textContent = emojiInput.value.trim() || '🐾';
      $('#cat-preview-name', modal).textContent = nameInput.value.trim() || 'Название категории';
      $('#cat-preview-desc', modal).textContent = descInput.value.trim() || 'Короткое описание для карточки на главной';
    };
    modal.addEventListener('input', syncPreview);
    modal.addEventListener('change', syncPreview);
    modal.addEventListener('click', (e) => {
      const pick = e.target.closest('[data-emoji-pick]');
      if (pick) { emojiInput.value = pick.dataset.emojiPick; syncPreview(); emojiInput.focus(); }
    });
  }

  async function saveCategoryFromModal(modalEl, existing) {
    const name = $('#cat-name', modalEl).value.trim();
    const emoji = $('#cat-emoji', modalEl).value.trim() || '🐾';
    const description = $('#cat-desc', modalEl).value.trim();
    const slugRaw = $('#cat-slug', modalEl).value.trim();
    const colorEl = modalEl.querySelector('input[name="cat-color"]:checked');
    const color = colorEl ? colorEl.value : 'leaf';
    if (!name) { $('#cat-name', modalEl).classList.add('is-invalid'); return modalError('Укажите название категории'); }
    const category = { id: existing ? existing.id : genId('cat'), slug: slugifyRu(slugRaw || name) || genId('cat'), name, emoji, color, description };
    try {
      const next = clone(A.content);
      if (existing) {
        const idx = next.categories.findIndex((c) => c.id === existing.id);
        next.categories[idx] = category;
      } else next.categories.push(category);
      await commitContent(next, existing ? 'Категория обновлена' : 'Категория создана');
      A.pendingNav = null;
      A.page = 'categories';
      renderPage({ keepScroll: true });
      return true;
    } catch (err) {
      if (err && err.status === 409) { closeModal(true); openConflict(err); return false; }
      return modalError(err.message || 'Не удалось сохранить категорию');
    }
  }

  function deleteCategoryFlow(id) {
    const cat = A.content.categories.find((c) => c.id === id);
    if (!cat) return;
    const n = countByCategory(id);
    if (n > 0) { toast(`Нельзя удалить категорию «${cat.name}»: в ней ${n} ${plural(n, ['карточка', 'карточки', 'карточек'])}. Сначала перенесите животных в другой раздел.`, 'error'); return; }
    confirmDialog({
      title: 'Удалить категорию?',
      bodyHtml: `<p>Категория <strong>«${esc(cat.name)}»</strong> будет удалена с сайта. Это действие нельзя отменить.</p>`,
      confirmLabel: 'Удалить категорию',
      kind: 'danger',
      onConfirm: async () => {
        const next = clone(A.content);
        next.categories = next.categories.filter((c) => c.id !== id);
        await commitContent(next, `Категория «${cat.name}» удалена`);
        renderPage({ keepScroll: true });
      }
    });
  }

  async function moveCategoryFlow(id, dir) {
    const idx = A.content.categories.findIndex((c) => c.id === id);
    const j = idx + dir;
    if (idx < 0 || j < 0 || j >= A.content.categories.length) return;
    try {
      const next = clone(A.content);
      const tmp = next.categories[idx]; next.categories[idx] = next.categories[j]; next.categories[j] = tmp;
      await commitContent(next, null);
      renderPage({ keepScroll: true });
    } catch (err) { handleMutationError(err); }
  }

  /* ======================================================================
     НАСТРОЙКИ САЙТА
     ====================================================================== */
  function ensureSettingsDraft() {
    if (!A.settingsDraft) { A.settingsDraft = clone(A.content.settings); A.settingsDirty = false; }
  }

  function settingsPageHTML() {
    ensureSettingsDraft();
    const s = A.settingsDraft;
    const stores = s.stores || [];
    return `<div class="page-head">
      <div>
        <p class="page-kicker">Конфигурация</p>
        <h1>Настройки сайта</h1>
        <p class="page-sub">Тексты главного экрана, контакты, адреса магазинов и SEO-информация. Изменения появятся на сайте сразу после сохранения.</p>
      </div>
      <div class="page-head__actions">
        <span class="dirty-pill" id="settings-dirty"></span>
        <button type="button" class="btn-admin btn-admin--primary" id="settings-save-top">${icon('save', 16)} Сохранить изменения</button>
      </div>
    </div>
    <div class="settings-layout">
      <div class="settings-main">
        <section class="form-card">
          <div class="form-card__head"><h3>Главный экран</h3><p>Первый экран сайта: надзаголовок, крупный заголовок с акцентной фразой и вводный текст.</p></div>
          <label class="f-group"><span class="f-label">Надзаголовок (плашка)</span><input class="input" data-setting="heroEyebrow" value="${esc(s.heroEyebrow)}" maxlength="120"></label>
          <div class="f-grid" style="margin-top:14px">
            <label class="f-group"><span class="f-label">Заголовок <span class="f-req">*</span></span><input class="input" data-setting="heroTitle" value="${esc(s.heroTitle)}" maxlength="120"></label>
            <label class="f-group"><span class="f-label">Акцентная фраза <span class="f-req">*</span></span><input class="input" data-setting="heroAccent" value="${esc(s.heroAccent)}" maxlength="80"><span class="f-hint">Выводится на следующей строке с цветным подчёркиванием.</span></label>
          </div>
          <label class="f-group" style="margin-top:14px"><span class="f-label">Вводный текст <span class="f-req">*</span></span><textarea class="textarea" data-setting="heroText" rows="3" maxlength="500">${esc(s.heroText)}</textarea></label>
        </section>

        <section class="form-card">
          <div class="form-card__head"><h3>Бренд и контакты</h3><p>Название, подпись, телефон и ссылка на сообщество ВКонтакте.</p></div>
          <div class="f-grid">
            <label class="f-group"><span class="f-label">Название бренда <span class="f-req">*</span></span><input class="input" data-setting="brandName" value="${esc(s.brandName)}" maxlength="80"></label>
            <label class="f-group"><span class="f-label">Подпись под логотипом</span><input class="input" data-setting="brandTagline" value="${esc(s.brandTagline)}" maxlength="80"></label>
          </div>
          <div class="f-grid" style="margin-top:14px">
            <label class="f-group"><span class="f-label">Телефон <span class="f-req">*</span></span><input class="input" data-setting="phone" value="${esc(s.phone)}" maxlength="40" placeholder="+7 (912) 444-50-62"></label>
            <label class="f-group"><span class="f-label">Ссылка ВКонтакте</span><input class="input" data-setting="vkUrl" value="${esc(s.vkUrl)}" maxlength="300" placeholder="https://vk.ru/zooglazov"><span class="f-hint">Только полная ссылка, начинающаяся с https://</span></label>
          </div>
          <label class="f-group" style="margin-top:14px"><span class="f-label">Подпись в футере</span><input class="input" data-setting="footerNote" value="${esc(s.footerNote)}" maxlength="200"></label>
        </section>

        <section class="form-card">
          <div class="form-card__head form-card__head--row">
            <div><h3>Магазины</h3><p>Адреса, телефоны и режим работы. Показываются на главной, на странице «Магазины» и в футере.</p></div>
            <button type="button" class="btn-admin btn-admin--outline btn-admin--sm" data-action="settings-add-store">${icon('plus', 15)} Добавить магазин</button>
          </div>
          <div class="rep-list" id="settings-stores">${settingsStoresHTML()}</div>
        </section>

        <section class="form-card">
          <div class="form-card__head"><h3>SEO сайта</h3><p>Заголовок и описание главной страницы для поисковых систем.</p></div>
          <label class="f-group"><span class="f-label">SEO-заголовок</span><input class="input" data-setting="seoTitle" value="${esc(s.seoTitle)}" maxlength="80"></label>
          <label class="f-group" style="margin-top:14px"><span class="f-label">SEO-описание</span><textarea class="textarea" data-setting="seoDescription" rows="3" maxlength="300">${esc(s.seoDescription)}</textarea></label>
        </section>

        <div class="settings-save-row">
          <span class="dirty-pill" id="settings-dirty-bottom"></span>
          <button type="button" class="btn-admin btn-admin--primary" id="settings-save-bottom">${icon('save', 16)} Сохранить изменения</button>
        </div>
      </div>
      <aside class="settings-aside">
        <div class="pv-card">
          <div class="pv-card__head"><span>Что изменится на сайте</span></div>
          <ul class="settings-info">
            <li>${icon('check', 14)}<span><strong>Главный экран</strong> — заголовок, акцент и вводный текст.</span></li>
            <li>${icon('check', 14)}<span><strong>Шапка и футер</strong> — название бренда, подпись и телефон.</span></li>
            <li>${icon('check', 14)}<span><strong>Страница «Магазины»</strong> — адреса, телефоны, режим работы и маршруты.</span></li>
            <li>${icon('check', 14)}<span><strong>Поиск</strong> — заголовок и описание главной страницы.</span></li>
          </ul>
        </div>
        <div class="pv-card pv-card--tip">
          <h3>${icon('info', 17)} Подсказка</h3>
          <p>После сохранения обновите открытую вкладку сайта, чтобы увидеть новые тексты. Карточки животных меняются независимо от этих настроек.</p>
        </div>
      </aside>
    </div>`;
  }

  function settingsStoresHTML() {
    const stores = (A.settingsDraft && A.settingsDraft.stores) || [];
    if (!stores.length) return `<div class="empty-note">Магазины не добавлены. Нажмите «Добавить магазин», чтобы указать адрес и телефон.</div>`;
    return stores.map((st, i) => `<div class="store-edit">
      <div class="store-edit__head"><span class="rep-card__num">${String(i + 1).padStart(2, '0')}</span><strong>Магазин ${i + 1}</strong><div class="rep-row__tools">
        <button type="button" class="icon-btn" data-action="settings-move-store" data-index="${i}" data-dir="-1" title="Выше"${i === 0 ? ' disabled' : ''}>${icon('arrow-up', 14)}</button>
        <button type="button" class="icon-btn" data-action="settings-move-store" data-index="${i}" data-dir="1" title="Ниже"${i === stores.length - 1 ? ' disabled' : ''}>${icon('arrow-down', 14)}</button>
        <button type="button" class="icon-btn icon-btn--danger" data-action="settings-remove-store" data-index="${i}" title="Удалить магазин">${icon('trash', 14)}</button>
      </div></div>
      <div class="f-grid">
        <label class="f-group"><span class="f-label">Название</span><input class="input input--sm" data-store-index="${i}" data-store-field="name" value="${esc(st.name)}" maxlength="80" placeholder="Магазин № 1"></label>
        <label class="f-group"><span class="f-label">Адрес</span><input class="input input--sm" data-store-index="${i}" data-store-field="address" value="${esc(st.address)}" maxlength="160" placeholder="ул. Кирова, 10в"></label>
      </div>
      <div class="f-grid f-grid--3" style="margin-top:10px">
        <label class="f-group"><span class="f-label">Телефон</span><input class="input input--sm" data-store-index="${i}" data-store-field="phone" value="${esc(st.phone)}" maxlength="40" placeholder="+7 (912) 444-50-62"></label>
        <label class="f-group"><span class="f-label">Режим работы</span><input class="input input--sm" data-store-index="${i}" data-store-field="hours" value="${esc(st.hours)}" maxlength="100" placeholder="Ежедневно, 09:00–20:00"></label>
        <label class="f-group"><span class="f-label">Запрос для карты</span><input class="input input--sm" data-store-index="${i}" data-store-field="mapQuery" value="${esc(st.mapQuery)}" maxlength="180" placeholder="Глазов, улица Кирова, 10в"></label>
      </div>
    </div>`).join('') + `<button type="button" class="add-btn" data-action="settings-add-store">${icon('plus', 15)} Добавить магазин <span class="add-btn__count">${stores.length} / 6</span></button>`;
  }

  function refreshSettingsDirty() {
    A.settingsDirty = JSON.stringify(A.settingsDraft) !== JSON.stringify(A.content.settings);
    const text = A.settingsDirty ? 'Есть несохранённые изменения' : 'Все изменения сохранены';
    ['#settings-dirty', '#settings-dirty-bottom'].forEach((sel) => {
      const el = $(sel);
      if (el) { el.textContent = text; el.className = 'dirty-pill' + (A.settingsDirty ? ' is-dirty' : ''); }
    });
  }

  function bindSettings() {
    ensureSettingsDraft();
    const content = $('#admin-content');
    const formEl = $('.settings-main', content);
    formEl.addEventListener('input', (e) => {
      const t = e.target;
      if (t.dataset.setting) { A.settingsDraft[t.dataset.setting] = t.value; refreshSettingsDirty(); }
      else if (t.dataset.storeField) {
        const idx = Number(t.dataset.storeIndex);
        const store = A.settingsDraft.stores[idx];
        if (store) { store[t.dataset.storeField] = t.value; refreshSettingsDirty(); }
      }
    });
    formEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const act = btn.dataset.action;
      const stores = A.settingsDraft.stores || (A.settingsDraft.stores = []);
      if (act === 'settings-add-store') {
        if (stores.length >= 6) { toast('Можно добавить не больше 6 магазинов', 'error'); return; }
        stores.push({ id: genId('store'), name: `Магазин № ${stores.length + 1}`, address: '', phone: '', hours: 'Ежедневно, 09:00–20:00', mapQuery: '' });
        $('#settings-stores').innerHTML = settingsStoresHTML();
        refreshSettingsDirty();
      } else if (act === 'settings-remove-store') {
        const idx = Number(btn.dataset.index);
        stores.splice(idx, 1);
        $('#settings-stores').innerHTML = settingsStoresHTML();
        refreshSettingsDirty();
      } else if (act === 'settings-move-store') {
        const idx = Number(btn.dataset.index);
        const j = idx + Number(btn.dataset.dir);
        if (j < 0 || j >= stores.length) return;
        const tmp = stores[idx]; stores[idx] = stores[j]; stores[j] = tmp;
        $('#settings-stores').innerHTML = settingsStoresHTML();
        refreshSettingsDirty();
      }
    });
    content.onclick = (e) => {
      if (e.target.closest('#settings-save-top') || e.target.closest('#settings-save-bottom')) saveSettings();
    };
    refreshSettingsDirty();
  }

  async function saveSettings() {
    if (!A.settingsDraft) return;
    const s = clone(A.settingsDraft);
    const fail = (msg, selector) => {
      toast(msg, 'error');
      if (selector) { const el = $(selector); if (el) { el.classList.add('is-invalid'); el.focus(); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }
      return false;
    };
    $$('.is-invalid', $('#admin-content')).forEach((el) => el.classList.remove('is-invalid'));
    if (!String(s.brandName || '').trim()) return fail('Укажите название бренда', '[data-setting="brandName"]');
    if (!String(s.phone || '').trim()) return fail('Укажите телефон', '[data-setting="phone"]');
    if (!String(s.heroTitle || '').trim()) return fail('Заполните заголовок главного экрана', '[data-setting="heroTitle"]');
    if (!String(s.heroAccent || '').trim()) return fail('Заполните акцентную фразу', '[data-setting="heroAccent"]');
    if (!String(s.heroText || '').trim()) return fail('Заполните вводный текст', '[data-setting="heroText"]');
    if (String(s.vkUrl || '').trim() && !/^https?:\/\/[^\s]+$/i.test(String(s.vkUrl).trim())) return fail('Ссылка ВКонтакте должна начинаться с https://', '[data-setting="vkUrl"]');
    const buttons = [$('#settings-save-top'), $('#settings-save-bottom')].filter(Boolean);
    buttons.forEach((b) => { b.disabled = true; b.innerHTML = `${icon('refresh', 16)} Сохраняем…`; });
    try {
      const next = clone(A.content);
      next.settings = s;
      const res = await commitContent(next, null);
      A.settingsDraft = clone(res.content.settings);
      A.settingsDirty = false;
      renderPage({ keepScroll: true });
      toast('Настройки сохранены — обновите вкладку сайта, чтобы увидеть изменения', 'success');
    } catch (err) {
      buttons.forEach((b) => { b.disabled = false; b.innerHTML = `${icon('save', 16)} Сохранить изменения`; });
      if (err && err.status === 409) openConflict(err); else toast(err.message || 'Не удалось сохранить настройки', 'error');
    }
  }

  /* ======================================================================
     РЕЗЕРВНАЯ КОПИЯ
     ====================================================================== */
  function backupPageHTML() {
    const c = A.content;
    return `<div class="page-head">
      <div>
        <p class="page-kicker">Сервис</p>
        <h1>Резервная копия</h1>
        <p class="page-sub">Скачайте копию контента перед большими изменениями или перенесите сайт на другой сервер.</p>
      </div>
    </div>
    <div class="backup-grid">
      <section class="form-card backup-card">
        <span class="backup-card__icon backup-card__icon--green">${icon('download', 24)}</span>
        <h2>Скачать резервную копию</h2>
        <p>Файл JSON со всеми карточками животных, категориями и настройками сайта. Его можно загрузить обратно или сохранить как архив.</p>
        <div class="backup-stats"><span>${c.animals.length} ${plural(c.animals.length, ['карточка', 'карточки', 'карточек'])}</span><span>${c.categories.length} ${plural(c.categories.length, ['категория', 'категории', 'категорий'])}</span><span>версия ${c.version}</span></div>
        <button type="button" class="btn-admin btn-admin--primary" id="backup-download">${icon('download', 16)} Скачать JSON</button>
      </section>
      <section class="form-card backup-card">
        <span class="backup-card__icon backup-card__icon--amber">${icon('upload', 24)}</span>
        <h2>Загрузить из файла</h2>
        <p>Выберите ранее сохранённый JSON. Перед заменой мы покажем, сколько в файле карточек и категорий, и попросим подтверждение.</p>
        <label class="file-drop" for="backup-file"><span class="file-drop__icon">${icon('file', 22)}</span><span class="file-drop__text"><strong id="backup-file-name">Выбрать файл JSON</strong><small>или перетащите его сюда</small></span><input type="file" id="backup-file" accept="application/json,.json" hidden></label>
        <p class="f-hint">${icon('info', 13)} Фото из папки <code>data/uploads</code> в JSON не входят — сохраните их отдельно при переносе.</p>
      </section>
    </div>
    <section class="form-card backup-wide">
      <div>
        <h2>Вернуть демо-контент</h2>
        <p>Сбросит все карточки, категории и настройки к исходным 19 животным. Загруженные фото останутся в папке <code>data/uploads</code>, но ссылки на них исчезнут из контента. Это действие нельзя отменить.</p>
      </div>
      <button type="button" class="btn-admin btn-admin--danger-outline" id="backup-reset">${icon('refresh', 16)} Сбросить к демо-контенту</button>
    </section>
    <div class="backup-info">
      <div><span>Версия контента</span><strong>v${c.version}</strong></div>
      <div><span>Последнее сохранение</span><strong>${esc(formatDate(c.updatedAt))}</strong></div>
      <div><span>Файл данных</span><strong><code>data/content.json</code></strong></div>
      <div><span>Загруженные фото</span><strong><code>data/uploads/</code></strong></div>
    </div>`;
  }

  function bindBackup() {
    const dl = $('#backup-download');
    if (dl) dl.addEventListener('click', () => {
      const payload = JSON.stringify(A.content, null, 2);
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const d = new Date();
      const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      a.href = url;
      a.download = `zooglazov-backup-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      toast('Резервная копия скачивается', 'success');
    });

    const fileInput = $('#backup-file');
    if (fileInput) fileInput.addEventListener('change', () => {
      const file = fileInput.files && fileInput.files[0];
      fileInput.value = '';
      if (file) handleBackupFile(file);
    });
    const drop = $('.file-drop');
    if (drop) {
      drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('is-dragover'); });
      drop.addEventListener('dragleave', () => drop.classList.remove('is-dragover'));
      drop.addEventListener('drop', (e) => {
        e.preventDefault(); drop.classList.remove('is-dragover');
        const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (file) handleBackupFile(file);
      });
    }

    const reset = $('#backup-reset');
    if (reset) reset.addEventListener('click', () => {
      confirmDialog({
        title: 'Сбросить контент к демо?',
        bodyHtml: '<p>Все ваши карточки, категории и настройки будут заменены исходными демо-данными (19 животных, 6 категорий). Это действие нельзя отменить.</p>',
        confirmLabel: 'Сбросить к демо',
        kind: 'danger',
        onConfirm: async () => {
          const res = await api('/api/admin/reset', { method: 'POST', body: { baseVersion: A.content.version } });
          A.content = res.content;
          A.meta = res.meta;
          A.filters = { q: '', category: 'all', status: 'all', sort: 'order' };
          renderPage({ keepScroll: true });
          toast('Контент сброшен к демо-данным', 'success');
        }
      });
    });
  }

  async function handleBackupFile(file) {
    let text;
    try { text = await file.text(); } catch (err) { toast('Не удалось прочитать файл', 'error'); return; }
    let parsed;
    try { parsed = JSON.parse(text); } catch (err) { toast('Файл не является корректным JSON', 'error'); return; }
    const content = parsed && parsed.content && typeof parsed.content === 'object' ? parsed.content : parsed;
    if (!content || typeof content !== 'object' || !Array.isArray(content.animals) || !Array.isArray(content.categories) || !content.settings || typeof content.settings !== 'object') {
      toast('Это не похоже на резервную копию сайта: нужны разделы animals, categories и settings', 'error');
      return;
    }
    const nAnimals = content.animals.length;
    const nCats = content.categories.length;
    confirmDialog({
      title: 'Заменить контент из файла?',
      bodyHtml: `<p>В файле <strong>${esc(file.name)}</strong>: ${nAnimals} ${plural(nAnimals, ['карточка', 'карточки', 'карточек'])} и ${nCats} ${plural(nCats, ['категория', 'категории', 'категорий'])}.</p><p>Текущий контент сайта будет полностью заменён. Действие нельзя отменить.</p>`,
      confirmLabel: 'Заменить контент',
      kind: 'danger',
      onConfirm: async () => {
        const clean = { settings: content.settings, categories: content.categories, animals: content.animals };
        const res = await commitContent(clean, null);
        A.content = res.content;
        A.meta = res.meta;
        renderPage({ keepScroll: true });
        toast('Контент восстановлен из резервной копии', 'success');
      }
    });
  }

  /* ---------- глобальные обработчики ---------- */
  document.addEventListener('click', (e) => {
    const closeToast = e.target.closest('[data-toast-close]');
    if (closeToast) { A.toasts = A.toasts.filter((t) => t.id !== closeToast.dataset.toastClose); renderToasts(); return; }
    const root = $('#modal-root');
    if (!root) return;
    if (e.target.matches('[data-modal-backdrop]')) { closeModal(); return; }
    const closeBtn = e.target.closest('[data-modal-close]');
    if (closeBtn) { closeModal(); return; }
    const actionBtn = e.target.closest('[data-modal-action]');
    if (actionBtn && A.modal) {
      const idx = Number(actionBtn.dataset.modalAction);
      const action = A.modal.actions && A.modal.actions[idx];
      if (!action) return;
      if (A.modalBusy) return;
      A.modalBusy = true;
      const buttons = $$('[data-modal-action]', root);
      buttons.forEach((b) => { b.disabled = true; });
      (async () => {
        try {
          const res = action.action ? await action.action(root.querySelector('.modal'), actionBtn) : true;
          if (res !== false) closeModal(true);
        } catch (err) {
          if (err && err.status === 409 && err.data && err.data.content) { closeModal(true); openConflict(err); }
          else modalError((err && err.message) || 'Не удалось выполнить действие');
        } finally {
          A.modalBusy = false;
          $$('[data-modal-action]', $('#modal-root')).forEach((b) => { b.disabled = false; });
        }
      })();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (A.modal) { closeModal(); return; }
      if (A.sidebarOpen) sidebarOpen(false);
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      if (!A.content || A.modal) return;
      if (A.page === 'editor') { e.preventDefault(); saveEditor(); }
      else if (A.page === 'settings') { e.preventDefault(); saveSettings(); }
    }
  });

  window.addEventListener('beforeunload', (e) => {
    if (isDirty()) { e.preventDefault(); e.returnValue = ''; }
  });

  /* ---------- запуск ---------- */
  async function init() {
    document.body.insertAdjacentHTML('beforeend', '<div id="modal-root"></div><div id="toast-root" class="toast-root" aria-live="polite"></div>');
    try {
      const health = await fetch('/api/health', { headers: { Accept: 'application/json' } }).then((r) => r.json());
      A.defaultPasswordInUse = Boolean(health && health.defaultPasswordInUse);
    } catch (err) { /* ignore */ }
    if (A.token) {
      try {
        const data = await api('/api/admin/state', { noSessionHandler: true });
        A.content = data.content;
        A.meta = data.meta;
        A.page = 'overview';
        renderApp();
        return;
      } catch (err) {
        A.token = '';
        localStorage.removeItem(TOKEN_KEY);
        if (err && err.network) {
          $('#admin').innerHTML = `<div class="boot-error"><img src="/zooglazov/favicon.svg" width="64" height="64" alt="" style="border-radius:18px"><h1>Нет связи с сервером</h1><p>${esc(err.message)}</p><button type="button" class="btn-admin btn-admin--primary" id="retry-boot">Попробовать снова</button></div>`;
          const b = $('#retry-boot'); if (b) b.addEventListener('click', () => location.reload());
          return;
        }
      }
    }
    renderLogin();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
