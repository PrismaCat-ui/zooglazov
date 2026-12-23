"""Сквозная проверка статической демо-версии для GitHub Pages (Playwright + Edge).

Проверяет публичный сайт (hash-маршрутизация), админ-панель в демо-режиме
и публикацию изменений через textdb.online. В конце возвращает демо-контент.

Запуск:
  node scripts/serve-pages.js 4180
  python qa/static_check.py http://localhost:4180/zooglazov/
  python qa/static_check.py https://prismacat-ui.github.io/zooglazov/
"""
import os, sys, json, tempfile
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')
BASE = (sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4180/zooglazov/').rstrip('/') + '/'
EDGE = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
SHOTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shots-static')
os.makedirs(SHOTS, exist_ok=True)
TMP = tempfile.mkdtemp(prefix='zooglazov_static_')

def make_image():
    im = Image.new('RGB', (900, 680), (226, 240, 200))
    dr = ImageDraw.Draw(im)
    dr.ellipse((220, 120, 660, 520), fill=(140, 105, 70))
    dr.ellipse((330, 250, 370, 290), fill=(25, 35, 25))
    dr.ellipse((430, 250, 470, 290), fill=(25, 35, 25))
    dr.rectangle((0, 590, 900, 680), fill=(34, 99, 62))
    p = os.path.join(TMP, 'static-test.jpg')
    im.save(p, 'JPEG', quality=90)
    return p

TEST_IMG = make_image()

failures = []
def check(cond, msg):
    if cond:
        print('  OK  ', msg)
    else:
        print('  FAIL', msg)
        failures.append(msg)

def wait_toast(page, needle, timeout=60000):
    page.wait_for_function("(n) => [...document.querySelectorAll('.toast')].some(t => t.textContent.includes(n))", arg=needle, timeout=timeout)

def scroll_through(page):
    page.evaluate("""async () => {
      const step = Math.max(300, Math.floor(window.innerHeight * 0.75));
      for (let y = 0; y < document.body.scrollHeight; y += step) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); }
      window.scrollTo(0, 0); await new Promise(r => setTimeout(r, 150));
    }""")
    page.wait_for_timeout(350)

def reset_remote_via_api(page):
    return page.evaluate("""async () => {
      const login = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify({ password: 'bunny-demo' }) }).then(r => r.json());
      if (!login.ok) return { ok: false, step: 'login', login };
      const headers = { 'Content-Type': 'application/json', 'Accept': 'application/json', 'Authorization': 'Bearer ' + login.token };
      const state = await fetch('/api/admin/state', { headers }).then(r => r.json());
      if (!state.ok) return { ok: false, step: 'state', state };
      const reset = await fetch('/api/admin/reset', { method: 'POST', headers, body: JSON.stringify({ baseVersion: state.content.version }) }).then(r => r.json());
      return reset;
    }""")

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=EDGE, headless=True)
    print('Проверяем:', BASE)
    ctx = browser.new_context(viewport={'width': 1440, 'height': 900}, locale='ru-RU', accept_downloads=True)
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)))
    page.on('console', lambda m: errors.append('console: ' + m.text) if m.type == 'error' else None)

    print('== Публичная часть на GitHub Pages ==')
    resp = page.goto(BASE, wait_until='networkidle')
    page.wait_for_selector('.hero__title', timeout=15000)
    page.wait_for_timeout(600)
    check(resp.status == 200, 'главная страница открывается по адресу ' + BASE)
    check('Всё о животных' in page.locator('.hero__title').inner_text(), 'hero-заголовок отображается')
    check(page.locator('.cat-card').count() == 6, '6 категорий на главной')
    check(page.locator('.panel .animal-card').count() == 6, '6 карточек в подборке «Выбор редакции»')
    nav_links = page.eval_on_selector_all('.nav a', 'els => els.map(e => e.getAttribute("href"))')
    check(all(h.startswith('#/') for h in nav_links), 'навигация использует hash-ссылки: ' + ', '.join(nav_links))
    scroll_through(page)
    broken = page.evaluate("[...document.images].filter(i => !i.complete || i.naturalWidth === 0).map(i => i.getAttribute('src'))")
    check(len(broken) == 0, 'все изображения на главной загрузились' + (': ' + ', '.join(str(x)[:50] for x in broken[:4]) if broken else ''))
    page.screenshot(path=os.path.join(SHOTS, 'static-home.png'), full_page=True, type='png')

    print('== Навигация, каталог и карточка ==')
    page.click('.nav a[href="#/animals"]')
    page.wait_for_selector('.catalog-page')
    page.wait_for_timeout(450)
    check('#/animals' in page.url, 'переход в каталог меняет hash: ' + page.url.split('/zooglazov/')[-1])
    check(page.locator('#catalog-grid .animal-card').count() == 19, 'в каталоге 19 карточек')
    page.click('#catalog-chips .chip[data-cat="birds"]')
    page.wait_for_timeout(300)
    check(page.locator('#catalog-grid .animal-card').count() == 3, 'фильтр «Птицы» показывает 3 карточки')
    check('category=birds' in page.url, 'фильтр отражается в hash-адресе')
    page.click('#catalog-grid .animal-card__link >> nth=0')
    page.wait_for_selector('.detail-hero')
    page.wait_for_timeout(450)
    first_title = page.locator('.detail-hero h1').inner_text()
    check('#/animals/' in page.url and 'Волнистый попугай' in first_title, 'переход в карточку из каталога работает (' + first_title + ')')
    check(page.locator('.detail-thumb').count() >= 2, 'галерея карточки загружена')
    first_src = page.locator('#detail-main-image').get_attribute('src')
    page.locator('.detail-thumb').nth(1).click()
    page.wait_for_timeout(250)
    check(page.locator('#detail-main-image').get_attribute('src') != first_src, 'миниатюра переключает главное фото')
    hash_before = page.evaluate('location.hash')
    page.locator('.detail-hero__actions a[href="#checklist"]').click()
    page.wait_for_timeout(800)
    hash_after = page.evaluate('location.hash')
    check(hash_before == hash_after and page.evaluate('window.scrollY') > 300, 'якорная кнопка «Что понадобится» прокручивает страницу, не ломая hash-маршрут')
    page.locator('.similar .animal-card__link').first.click()
    page.wait_for_timeout(600)
    second_title = page.locator('.detail-hero h1').inner_text()
    check(second_title != first_title and '#/animals/' in page.url, 'переход по похожей карточке работает (' + second_title + ')')
    page.click('.logo')
    page.wait_for_selector('.hero__title')
    check(page.evaluate('location.hash') in ('', '#/'), 'клик по логотипу возвращает на главную')

    page.goto(BASE + '#/animals/krolik-dekorativnyj', wait_until='networkidle')
    page.wait_for_selector('.detail-hero')
    check('Кролик декоративный' in page.locator('.detail-hero h1').inner_text(), 'прямая ссылка с hash на карточку открывается')
    page.goto(BASE + '#/animals?q=кролик', wait_until='networkidle')
    page.wait_for_selector('.catalog-page')
    page.wait_for_timeout(400)
    check(page.locator('#catalog-search').input_value() == 'кролик' and 1 <= page.locator('#catalog-grid .animal-card').count() < 19, 'прямая ссылка с поисковым запросом в hash работает')
    page.goto(BASE + '#/no-such-page', wait_until='networkidle')
    page.wait_for_selector('.notfound')
    check(page.locator('.notfound').count() == 1, 'неизвестный hash-маршрут показывает страницу 404')
    page.click('.notfound a[href="#/"]')
    page.wait_for_selector('.hero__title')
    check(page.locator('.hero__title').count() == 1, 'со страницы 404 можно вернуться на главную')

    page.goto(BASE + '#/pick', wait_until='networkidle')
    page.wait_for_selector('.quiz__question')
    for selector in ['.quiz-option >> nth=0', '[data-quiz-value="little"]', '[data-quiz-value="quiet"]', '[data-quiz-value="cats"]']:
        page.click(selector)
        page.wait_for_timeout(230)
    check(page.locator('.rec-card').count() == 2, 'квиз подбора работает и показывает двух питомцев')
    page.goto(BASE + '#/stores', wait_until='networkidle')
    page.wait_for_selector('.store-card')
    check(page.locator('.store-card').count() == 3 and 'Кирова, 10в' in page.locator('.stores-page').inner_text(), 'страница магазинов с адресами работает')
    check(len(errors) == 0, 'нет ошибок JS в публичной части' + (': ' + '; '.join(errors[:2]) if errors else ''))

    print('== Админ-панель на GitHub Pages (демо-режим) ==')
    page.goto(BASE + 'admin.html', wait_until='networkidle')
    page.wait_for_selector('#login-form')
    check('bunny-demo' in page.locator('.login-demo').inner_text(), 'на странице входа показан демо-пароль bunny-demo')
    check('изменения публикуются для всех посетителей' in page.locator('.login-note').inner_text(), 'на странице входа есть пояснение демо-режима')
    page.fill('#login-password', 'wrong-pass')
    page.click('#login-submit')
    page.wait_for_selector('.login-alert--error')
    check('bunny-demo' in page.locator('.login-alert--error').inner_text(), 'неверный пароль отклоняется с подсказкой')
    errors.clear()
    page.click('#login-fill-demo')
    page.click('#login-submit')
    page.wait_for_selector('.admin-shell', timeout=20000)
    page.wait_for_timeout(500)
    check(page.locator('.stat-card__value').first.inner_text() == '19', 'обзор админки загружает 19 опубликованных карточек')
    check('GitHub Pages' in page.locator('.sidebar__user').inner_text(), 'в сайдбаре указан демо-режим GitHub Pages')
    page.screenshot(path=os.path.join(SHOTS, 'static-admin-overview.png'), full_page=True, type='png')

    created = False
    reset_result = None
    try:
        page.click('.side-nav__item[data-page="animals"]')
        page.wait_for_selector('.alist__row')
        page.locator('[data-new-animal]').first.click()
        page.wait_for_selector('.editor')
        page.fill('[data-field="name"]', 'Тестовая Капибара')
        page.wait_for_timeout(150)
        page.fill('[data-field="tagline"]', 'Проверка публикации из статической админ-панели на GitHub Pages.')
        page.select_option('[data-field="categoryId"]', 'exotic')
        page.set_input_files('#main-file', TEST_IMG)
        page.wait_for_selector('.upload--has img', timeout=15000)
        page.wait_for_timeout(400)
        check(page.locator('.upload--has img').get_attribute('src').startswith('data:image/'), 'фото в статической админке сохраняется как data:-URL')
        page.click('.editor-tab[data-tab="content"]')
        page.fill('[data-field="description"]', 'Тестовая карточка, созданная в демо-админке на GitHub Pages. Она нужна только для проверки публикации и будет удалена автоматически после теста.')
        page.click('[data-status-choice="published"]')
        page.click('#editor-save')
        wait_toast(page, 'опубликована', timeout=90000)
        page.wait_for_timeout(600)
        created = True
        check(page.locator('#editor-open-site').get_attribute('href') == '/zooglazov/#/animals/testovaya-kapibara', 'после публикации открывается ссылка на карточку: ' + str(page.locator('#editor-open-site').get_attribute('href')))
        check(page.locator('#editor-dirty').inner_text().find('Все изменения сохранены') >= 0, 'после сохранения нет несохранённых изменений')

        # проверяем в отдельном контексте (без localStorage) — изменения должны быть видны всем
        other = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='ru-RU')
        op = other.new_page()
        op.goto(BASE + '#/animals/testovaya-kapibara', wait_until='networkidle')
        op.wait_for_selector('.detail-hero', timeout=20000)
        check('Тестовая Капибара' in op.locator('.detail-hero h1').inner_text(), 'новая карточка видна в другом браузере (контент опубликован для всех)')
        check(op.locator('.detail-hero__photo img').evaluate('i => i.complete && i.naturalWidth > 0'), 'загруженное фото отображается на публичной странице')
        op.goto(BASE + '#/animals', wait_until='networkidle')
        op.wait_for_selector('.catalog-page')
        op.wait_for_timeout(500)
        check('Тестовая Капибара' in op.locator('#catalog-grid').inner_text(), 'карточка появилась в каталоге у другого посетителя')
        other.close()
        page.screenshot(path=os.path.join(SHOTS, 'static-admin-editor.png'), full_page=False, type='png')
    finally:
        reset_result = reset_remote_via_api(page)
    check(bool(reset_result and reset_result.get('ok')), 'демо-контент восстановлен после теста публикации' + ('' if reset_result and reset_result.get('ok') else ': ' + json.dumps(reset_result, ensure_ascii=False)[:200]))
    page.goto(BASE, wait_until='networkidle')
    page.wait_for_selector('.hero__title')
    page.wait_for_timeout(600)
    check(page.locator('.panel .animal-card').count() == 6, 'после сброса главная снова показывает демо-контент')
    slugs = page.evaluate("""async () => { const c = await fetch('/api/content').then(r => r.json()); return c.content.animals.map(a => a.slug); }""")
    check(len(slugs) == 19 and 'testovaya-kapibara' not in slugs, 'после теста опубликовано ровно 19 демо-карточек')
    check(len(errors) == 0, 'нет ошибок JS в админ-панели' + (': ' + '; '.join(errors[:2]) if errors else ''))
    ctx.close()

    print('== Мобильная версия статической сборки ==')
    m = browser.new_context(viewport={'width': 390, 'height': 844}, locale='ru-RU')
    mp = m.new_page()
    merrors = []
    mp.on('pageerror', lambda e: merrors.append(str(e)))
    mp.on('console', lambda x: merrors.append(x.text) if x.type == 'error' else None)
    mp.goto(BASE, wait_until='networkidle')
    mp.wait_for_selector('.hero__title')
    mp.wait_for_timeout(500)
    dims = mp.evaluate("({sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth})")
    check(dims['sw'] <= dims['cw'], f'мобильная главная без горизонтальной прокрутки ({dims["sw"]} vs {dims["cw"]})')
    mp.click('.burger')
    mp.wait_for_timeout(250)
    check(mp.locator('#mobile-menu').is_visible(), 'мобильное меню открывается')
    mp.click('#mobile-menu a[href="#/animals"]')
    mp.wait_for_selector('.catalog-page')
    mp.wait_for_timeout(500)
    check('#/animals' in mp.url and mp.locator('#mobile-menu').is_hidden(), 'мобильная навигация по hash-ссылке работает')
    check(mp.locator('#catalog-grid .animal-card').count() == 19, 'мобильный каталог показывает 19 карточек')
    dims = mp.evaluate("({sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth})")
    check(dims['sw'] <= dims['cw'], f'мобильный каталог без горизонтальной прокрутки ({dims["sw"]} vs {dims["cw"]})')
    mp.screenshot(path=os.path.join(SHOTS, 'static-mobile-catalog.png'), full_page=False, type='png')
    check(len(merrors) == 0, 'нет ошибок JS на мобильной версии' + (': ' + '; '.join(merrors[:2]) if merrors else ''))
    m.close()

    browser.close()

print()
if failures:
    print('ПРОВАЛЕНО ПРОВЕРОК:', len(failures))
    for f in failures:
        print(' -', f)
    sys.exit(1)
print('Все проверки статической версии пройдены.')
