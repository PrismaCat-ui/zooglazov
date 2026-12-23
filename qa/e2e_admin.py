"""Сквозная проверка админ-панели: вход, карточки, загрузка фото, категории, настройки, бэкап.

Запуск: python qa/e2e_admin.py http://localhost:3100
Скрипт в конце возвращает демо-контент, чтобы не оставлять тестовые данные.
"""
import os, sys, json, tempfile, urllib.request
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright, expect

sys.stdout.reconfigure(encoding='utf-8')
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:3100'
EDGE = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
SHOTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shots')
os.makedirs(SHOTS, exist_ok=True)
TMP = tempfile.mkdtemp(prefix='zooglazov_e2e_')

def make_image(name, size, bg, accent):
    im = Image.new('RGB', size, bg)
    dr = ImageDraw.Draw(im)
    w, h = size
    dr.ellipse((w*0.18, h*0.18, w*0.62, h*0.78), fill=accent)
    dr.ellipse((w*0.34, h*0.32, w*0.39, h*0.37), fill=(20, 35, 25))
    dr.ellipse((w*0.45, h*0.32, w*0.50, h*0.37), fill=(20, 35, 25))
    dr.rectangle((0, int(h*0.86), w, h), fill=(34, 99, 62))
    path = os.path.join(TMP, name)
    im.save(path, 'JPEG', quality=90)
    return path

MAIN_IMG = make_image('capybara-main.jpg', (1200, 900), (214, 236, 190), (146, 110, 70))
GALLERY_IMG = make_image('capybara-2.jpg', (1100, 800), (255, 228, 214), (120, 150, 95))

failures = []
def check(cond, msg):
    if cond:
        print('  OK  ', msg)
    else:
        print('  FAIL', msg)
        failures.append(msg)

def api_get(path):
    with urllib.request.urlopen(BASE + path, timeout=10) as r:
        return json.loads(r.read().decode('utf-8'))

def toast_text(page):
    loc = page.locator('.toast').last
    loc.wait_for(state='visible', timeout=6000)
    return loc.inner_text()

def wait_toast(page, needle):
    page.wait_for_function("(n) => [...document.querySelectorAll('.toast')].some(t => t.textContent.includes(n))", arg=needle, timeout=8000)

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=EDGE, headless=True)
    ctx = browser.new_context(viewport={'width': 1440, 'height': 900}, locale='ru-RU', accept_downloads=True)
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)))
    page.on('console', lambda m: errors.append('console: ' + m.text) if m.type == 'error' else None)

    print('== Вход в панель ==')
    page.goto(BASE + '/admin', wait_until='networkidle')
    check(page.locator('#login-form').count() == 1, 'страница входа открывается')
    check(page.locator('.login-demo').count() == 1 and 'bunny-demo' in page.locator('.login-demo').inner_text(), 'в демо-режиме показана подсказка пароля')
    page.fill('#login-password', 'wrong-password')
    page.click('#login-submit')
    page.wait_for_selector('.login-alert--error')
    check('Неверный пароль' in page.locator('.login-alert--error').inner_text(), 'неверный пароль отклоняется с понятной ошибкой')
    errors.clear()  # ожидаемый HTTP 401 от неудачной попытки входа
    page.click('#login-fill-demo')
    page.click('#login-submit')
    page.wait_for_selector('.admin-shell', timeout=8000)
    page.wait_for_timeout(500)
    check(page.locator('.stat-card__value').first.inner_text() == '19', 'обзор показывает 19 опубликованных карточек')
    check(page.locator('.side-nav__item[data-page="overview"]').get_attribute('class').find('is-active') >= 0, 'активный раздел «Обзор» подсвечен')
    check(page.locator('.recent-item').count() >= 5, 'в обзоре есть список последних изменений')
    page.screenshot(path=os.path.join(SHOTS, 'admin-overview.png'), full_page=True, type='png')

    print('== Список животных: поиск, статусы, порядок ==')
    page.click('.side-nav__item[data-page="animals"]')
    page.wait_for_selector('.alist__row')
    check(page.locator('.alist__row').count() == 19, 'в списке 19 карточек')
    check(page.locator('#animals-reset').is_hidden(), 'кнопка сброса фильтров скрыта без фильтров')
    page.fill('#animals-search', 'кролик')
    page.wait_for_timeout(250)
    check(page.locator('.alist__row').count() == 1 and 'Кролик декоративный' in page.locator('.alist__row').inner_text(), 'поиск в списке находит кролика')
    page.fill('#animals-search', '')
    page.click('#animals-status [data-status="draft"]')
    page.wait_for_timeout(250)
    check(page.locator('.empty-state').count() == 1, 'фильтр «Черновики» показывает пустое состояние')
    page.click('#animals-empty-reset')
    page.wait_for_timeout(300)
    check(page.locator('.alist__row').count() == 19, 'сброс из пустого состояния возвращает список')
    # снять с публикации и вернуть
    row_first = page.locator('.alist__row').first
    row_first.locator('[data-action="toggle-publish"]').click()
    wait_toast(page, 'скрыта в черновики')
    page.wait_for_timeout(400)
    public_now = api_get('/api/content')['content']
    check(all(a['slug'] != 'koshka-domashnyaya' for a in public_now['animals']) and len(public_now['animals']) == 18, 'снятая с публикации карточка исчезает из публичного API')
    check('Черновик' in page.locator('.alist__row').first.inner_text(), 'статус в списке изменился на «Черновик»')
    page.locator('.alist__row').first.locator('[data-action="toggle-publish"]').click()
    wait_toast(page, 'опубликована')
    page.wait_for_timeout(400)
    check(len(api_get('/api/content')['content']['animals']) == 19, 'повторная публикация возвращает карточку на сайт')
    # порядок
    page.locator('.alist__row').first.locator('[data-action="move-animal"][data-dir="1"]').click()
    page.wait_for_timeout(650)
    names = page.locator('.alist__name').all_inner_texts()
    check(names[0].startswith('Мейн-кун') and names[1].startswith('Кошка домашняя'), 'перемещение карточки вниз меняет порядок в списке')
    admin_state = None
    page.locator('.alist__row', has_text='Кошка домашняя').first.locator('[data-action="move-animal"][data-dir="-1"]').click()
    page.wait_for_timeout(650)
    names = page.locator('.alist__name').all_inner_texts()
    check(names[0].startswith('Кошка домашняя'), 'перемещение вверх возвращает исходный порядок')

    print('== Новая карточка: валидация и заполнение ==')
    page.locator('[data-new-animal]').first.click()
    page.wait_for_selector('.editor')
    check('Новая карточка' in page.locator('.js-editor-title').inner_text(), 'редактор открывается для новой карточки')
    check('не сохранена' in page.locator('#editor-dirty').inner_text(), 'новый черновик помечен как несохранённый')
    page.click('#editor-save')
    page.wait_for_timeout(350)
    check(page.locator('.field-error[data-error-for="name"]').is_visible(), 'без названия показывается ошибка у поля')
    check(page.evaluate("document.activeElement && document.activeElement.dataset.field") == 'name', 'фокус переходит на первое проблемное поле')
    page.fill('[data-field="name"]', 'Капибара')
    page.wait_for_timeout(150)
    check(page.locator('#slug-input').input_value() == 'kapibara', 'slug автоматически генерируется из названия')
    check(page.locator('.js-editor-title').inner_text() == 'Капибара', 'заголовок редактора обновляется на лету')
    page.fill('[data-field="latin"]', 'Hydrochoerus hydrochaeris')
    page.select_option('[data-field="categoryId"]', 'exotic')
    page.fill('[data-field="tagline"]', 'Спокойный и общительный гигант, который отлично ладит с детьми и другими питомцами.')
    tag_input = page.locator('#tag-input')
    for tag in ['спокойная', 'травоядная', 'для семьи']:
        tag_input.fill(tag)
        tag_input.press('Enter')
    check(page.locator('.tag-chip').count() == 3, 'теги добавляются по Enter (3 чипа)')
    page.locator('.tag-chip button').nth(2).click()
    check(page.locator('.tag-chip').count() == 2, 'тег удаляется по крестику')
    tag_input.fill('для семьи'); tag_input.press('Enter')
    page.fill('[data-field="facts.lifespan"]', '8–10 лет')
    page.fill('[data-field="facts.size"]', '100–130 см')
    page.fill('[data-field="facts.weight"]', '35–65 кг')
    page.select_option('[data-field="facts.difficulty"]', 'Средняя')
    page.select_option('[data-field="facts.activity"]', 'Спокойная')
    page.select_option('[data-field="facts.noise"]', 'Тихая')
    # главное фото
    page.set_input_files('#main-file', MAIN_IMG)
    page.wait_for_selector('.upload--has img', timeout=12000)
    page.wait_for_timeout(400)
    check(page.locator('.upload--has img').get_attribute('src').startswith('/uploads/'), 'главное фото загружается и получает адрес /uploads/…')
    check('загружено' in toast_text(page).lower(), 'после загрузки фото появляется уведомление')

    print('== Новая карточка: описание, характер, уход ==')
    page.click('.editor-tab[data-tab="content"]')
    desc = ('Капибара — самый крупный грызун на планете и один из самых спокойных питомцев для тех, кто готов к простору. '
            'Она общительна, миролюбива и хорошо ладит с другими животными.\n\n'
            'В домашних условиях капибаре нужны просторный вольер, доступ к воде и много сена. Это долгоживущий и очень социальный питомец.')
    page.fill('[data-field="description"]', desc)
    for _ in range(3):
        page.click('[data-action="list-add"][data-list="character"]')
    chars = page.locator('#rep-character input')
    for i, text in enumerate(['Спокойная и флегматичная', 'Социальная, любит компанию', 'Активна утром и вечером']):
        chars.nth(i).fill(text)
    for _ in range(2):
        page.click('[data-action="list-add"][data-list="suitable"]')
    suits = page.locator('#rep-suitable input')
    suits.nth(0).fill('Тем, кто готов к просторному вольеру')
    suits.nth(1).fill('Семьям с детьми школьного возраста')
    page.click('[data-action="list-add"][data-list="notSuitable"]')
    page.locator('#rep-notSuitable input').nth(0).fill('Тем, кто живёт в маленькой квартире')
    for _ in range(3):
        page.click('[data-action="list-add"][data-list="factsList"]')
    facts_ta = page.locator('#rep-factsList textarea')
    for i, text in enumerate(['Капибары отлично плавают и могут задерживать дыхание до пяти минут.', 'Самый крупный грызун в мире весит до 65 кг.', 'Капибары общаются свистом, урчанием и щелчками.']):
        facts_ta.nth(i).fill(text)
    check(page.locator('#rep-character .rep-row').count() == 3, 'список характера: 3 пункта добавлены')
    check(page.locator('#rep-factsList .rep-row').count() == 3, 'интересные факты: 3 пункта добавлены')
    page.click('.editor-tab[data-tab="care"]')
    care_texts = [
        'Просторный вольер от 10 м² с бассейном или купальней, домиком и мягкой подстилкой. Пол должен быть нескользким, а территория — защищённой от проводов.',
        'Основа рациона — сено и трава, дополнительно овощи, гранулы и веточки. Обязательно свежая вода и минеральные добавки по совету ветеринара.',
        'Вычёсывайте шерсть 1–2 раза в неделю, убирайте влажные участки ежедневно. Когти подстригают по мере отрастания, купание — по необходимости.',
        'Ежедневные прогулки по безопасной территории, игрушки и общение с семьёй. Капибары любят воду и с удовольствием купаются в тёплую погоду.'
    ]
    for i, text in enumerate(care_texts):
        page.fill(f'[data-field="care.{i}.text"]', text)
    page.fill('[data-field="health"]', 'Плановый осмотр ветеринара раз в год, обработка от паразитов и контроль зубов. Следите за аппетитом и активностью — капибары хорошо скрывают недомогание.')
    for _ in range(5):
        page.click('[data-action="list-add"][data-list="checklist"]')
    check_items = ['Просторный вольер или загон', 'Сено и свежая трава', 'Купальня или бассейн', 'Домик и укрытие', 'Корм и минеральные добавки']
    for i, text in enumerate(check_items):
        page.locator('#rep-checklist input').nth(i).fill(text)
    check(page.locator('#rep-checklist input').count() == 5, 'чек-лист: 5 пунктов добавлены')
    page.click('.editor-tab[data-tab="media"]')
    page.fill('[data-field="imageAlt"]', 'Капибара сидит на зелёной траве')
    page.fill('[data-field="seoTitle"]', 'Капибара: характер, уход и содержание')
    page.fill('[data-field="seoDescription"]', 'Всё о капибаре: сколько живёт, чем кормить, как обустроить вольер и кому подойдёт этот спокойный гигант.')
    check('Капибара: характер, уход и содержание' in page.locator('#seo-preview').inner_text(), 'SEO-предпросмотр обновляется на лету')
    page.set_input_files('#gallery-files', GALLERY_IMG)
    page.wait_for_selector('.gallery-item:not(.gallery-item--loading) img', timeout=12000)
    page.wait_for_timeout(500)
    check(page.locator('.gallery-item').count() == 1, 'дополнительное фото загружено в галерею')
    check(page.locator('#completion-pct').inner_text() == '100%', 'карточка заполнена на 100% (индикатор готовности)')
    check('Есть несохранённые изменения' in page.locator('#editor-dirty').inner_text(), 'индикатор показывает несохранённые изменения')
    page.screenshot(path=os.path.join(SHOTS, 'admin-editor-media.png'), full_page=True, type='png')

    print('== Публикация новой карточки ==')
    page.click('[data-status-choice="published"]')
    page.wait_for_timeout(150)
    page.click('#editor-save')
    wait_toast(page, 'опубликована')
    page.wait_for_selector('.editor')
    page.wait_for_timeout(500)
    check('Все изменения сохранены' in page.locator('#editor-dirty').inner_text(), 'после сохранения индикатор показывает «Все изменения сохранены»')
    check(page.locator('#editor-open-site').get_attribute('href') == '/animals/kapibara', 'кнопка «На сайте» активируется после публикации')
    pub = api_get('/api/content')['content']
    new_in_public = [a for a in pub['animals'] if a['slug'] == 'kapibara']
    check(len(new_in_public) == 1, 'новая карточка появилась в публичном API')
    if new_in_public:
        a = new_in_public[0]
        check(a['status'] == 'published' and len(a['gallery']) == 1 and a['facts']['lifespan'] == '8–10 лет' and len(a['care']) == 4 and len(a['checklist']) == 5, 'данные карточки сохранены полностью')
        check(a['image'].startswith('/uploads/') and a['gallery'][0].startswith('/uploads/'), 'фото сохранены в /uploads/')
        check(len(a['tags']) == 3 and a['tags'][2] == 'для семьи', 'теги сохранились')
    page.screenshot(path=os.path.join(SHOTS, 'admin-editor-saved.png'), full_page=False, type='png')

    # проверяем публичную страницу новой карточки
    pub_page = ctx.new_page()
    r = pub_page.goto(BASE + '/animals/kapibara', wait_until='networkidle')
    check(r.status == 200 and 'Капибара' in pub_page.locator('h1').inner_text(), 'новая карточка открывается на сайте по адресу /animals/kapibara')
    check('Капибара: характер' in pub_page.title(), 'SEO-заголовок новой карточки применяется')
    check(pub_page.locator('.detail-hero__photo img').evaluate('i => i.complete && i.naturalWidth > 0'), 'главное фото отображается на публичной странице')
    check(pub_page.locator('.detail-thumb').count() == 2, 'галерея на публичной странице содержит 2 фото')
    check(pub_page.locator('.care-card').count() == 4 and pub_page.locator('.facts-list li').count() == 3 and pub_page.locator('.checklist li').count() == 5, 'все блоки новой карточки выводятся на сайте')
    check(pub_page.locator('#detail-main-image').get_attribute('alt') == 'Капибара сидит на зелёной траве', 'alt-текст фото применяется')
    pub_page.goto(BASE + '/animals', wait_until='networkidle')
    pub_page.fill('#catalog-search', 'капибара')
    pub_page.wait_for_timeout(300)
    check(pub_page.locator('#catalog-grid .animal-card').count() == 1, 'новая карточка находится поиском в каталоге')
    pub_page.close()

    print('== Редактирование, защита от потери изменений ==')
    page.click('[data-action="editor-back"]')
    page.wait_for_selector('.alist__row')
    page.wait_for_timeout(300)
    check(page.locator('.alist__row').count() == 20, 'в списке стало 20 карточек')
    page.locator('.alist__row', has_text='Капибара').first.click()
    page.wait_for_selector('.editor')
    page.fill('[data-field="tagline"]', 'Спокойный гигант, который любит воду, сено и компанию человека.')
    page.wait_for_timeout(200)
    check('любит воду' in page.locator('#pv-body').inner_text(), 'предпросмотр обновляется во время ввода')
    page.click('.side-nav__item[data-page="overview"]')
    page.wait_for_selector('.modal')
    check('несохранённые изменения' in page.locator('.modal').inner_text().lower(), 'при уходе из редактора показывается предупреждение о несохранённых изменениях')
    page.locator('.modal [data-modal-action="0"]').click()
    page.wait_for_timeout(200)
    check(page.locator('.modal').count() == 0 and page.locator('.editor').count() == 1, 'кнопка «Остаться» возвращает в редактор')
    page.keyboard.press('Control+s')
    wait_toast(page, 'сохранена и опубликована')
    page.wait_for_timeout(500)
    changed = [a for a in api_get('/api/content')['content']['animals'] if a['slug'] == 'kapibara']
    check(changed and 'любит воду' in changed[0]['tagline'], 'сохранение по Ctrl+S работает и меняет данные на сервере')

    print('== Черновик, запрет публикации, дублирование, удаление ==')
    page.click('[data-action="editor-back"]')
    page.wait_for_selector('.alist__row')
    page.locator('[data-new-animal]').first.click()
    page.wait_for_selector('.editor')
    page.fill('[data-field="name"]', 'Тестовый черновик')
    page.click('#editor-save')
    wait_toast(page, 'сохранена в черновиках')
    page.wait_for_timeout(500)
    check(page.locator('#editor-open-site').get_attribute('href') is None, 'у черновика кнопка «На сайте» неактивна')
    public_slugs = [a['slug'] for a in api_get('/api/content')['content']['animals']]
    check('testovyj-chernovik' not in public_slugs, 'черновик не попадает в публичный API')
    r = ctx.request.get(BASE + '/animals/testovyj-chernovik')
    check(r.status == 404, 'страница черновика на сайте отдаёт 404')
    page.click('[data-action="editor-back"]')
    page.wait_for_selector('.alist__row')
    draft_row = page.locator('.alist__row', has_text='Тестовый черновик').first
    draft_row.locator('[data-action="toggle-publish"]').click()
    wait_toast(page, 'Нельзя опубликовать')
    page.wait_for_timeout(300)
    check('Черновик' in page.locator('.alist__row', has_text='Тестовый черновик').first.inner_text(), 'незаполненный черновик нельзя опубликовать из списка')
    # дубликат капибары
    capy_row = page.locator('.alist__row', has_text='Капибара').first
    capy_row.locator('[data-action="duplicate-animal"]').click()
    wait_toast(page, 'Создана копия')
    page.wait_for_timeout(500)
    copy_row = page.locator('.alist__row', has_text='Капибара (копия)').first
    check(copy_row.count() == 1 and 'Черновик' in copy_row.inner_text(), 'дубликат создаётся как черновик')
    # удаляем копию
    copy_row.locator('[data-action="delete-animal"]').click()
    page.wait_for_selector('.modal')
    check('Капибара (копия)' in page.locator('.modal').inner_text(), 'подтверждение удаления называет карточку')
    page.locator('.modal [data-modal-action="1"]').click()
    wait_toast(page, 'удалена')
    page.wait_for_timeout(500)
    check(page.locator('.alist__row', has_text='Капибара (копия)').count() == 0, 'копия удалена после подтверждения')
    # удаляем черновик
    page.locator('.alist__row', has_text='Тестовый черновик').first.locator('[data-action="delete-animal"]').click()
    page.wait_for_selector('.modal')
    page.locator('.modal [data-modal-action="1"]').click()
    page.wait_for_timeout(600)
    check(page.locator('.alist__row', has_text='Тестовый черновик').count() == 0, 'тестовый черновик удалён')
    # удаляем капибару
    page.locator('.alist__row', has_text='Капибара').first.locator('[data-action="delete-animal"]').click()
    page.wait_for_selector('.modal')
    page.locator('.modal [data-modal-action="1"]').click()
    page.wait_for_timeout(700)
    check(page.locator('.alist__row').count() == 19, 'после удаления тестовых карточек снова 19 карточек')
    check(all(a['slug'] != 'kapibara' for a in api_get('/api/content')['content']['animals']), 'удалённая карточка исчезла с сайта')

    print('== Категории ==')
    page.click('.side-nav__item[data-page="categories"]')
    page.wait_for_selector('.cat-admin-grid')
    check(page.locator('.cat-admin-card').count() == 6, '6 категорий в панели')
    page.click('[data-action="add-category"]')
    page.wait_for_selector('.modal')
    page.fill('#cat-name', 'Пауки')
    page.fill('#cat-emoji', '🕷️')
    page.fill('#cat-desc', 'Восьминогие любители тишины и мух.')
    page.locator('.color-pick:has(input[name="cat-color"][value="teal"])').click()
    page.wait_for_timeout(150)
    check('Пауки' in page.locator('#cat-preview').inner_text(), 'предпросмотр категории обновляется в модальном окне')
    page.locator('.modal [data-modal-action="1"]').click()
    wait_toast(page, 'Категория создана')
    page.wait_for_timeout(500)
    check(page.locator('.cat-admin-card').count() == 7, 'новая категория добавлена (7)')
    cats = api_get('/api/content')['content']['categories']
    spider = next((c for c in cats if c['name'] == 'Пауки'), None)
    check(spider is not None and spider['slug'] == 'pauki' and spider['color'] == 'teal', 'slug и цвет новой категории сохранились')
    # редактирование
    page.locator('.cat-admin-card', has_text='Пауки').locator('[data-action="edit-category"]').click()
    page.wait_for_selector('.modal')
    page.fill('#cat-name', 'Паукообразные')
    page.locator('.modal [data-modal-action="1"]').click()
    page.wait_for_timeout(600)
    check(page.locator('.cat-admin-card', has_text='Паукообразные').count() == 1, 'категория переименована')
    # удалить категорию с карточками нельзя
    page.locator('.cat-admin-card', has_text='Кошки').locator('[data-action="delete-category"]').click()
    wait_toast(page, 'Нельзя удалить категорию')
    page.wait_for_timeout(250)
    check(page.locator('.modal').count() == 0 and page.locator('.cat-admin-card').count() == 7, 'категория с карточками не удаляется')
    # удалить пустую
    page.locator('.cat-admin-card', has_text='Паукообразные').locator('[data-action="delete-category"]').click()
    page.wait_for_selector('.modal')
    page.locator('.modal [data-modal-action="1"]').click()
    wait_toast(page, 'удалена')
    page.wait_for_timeout(500)
    check(page.locator('.cat-admin-card').count() == 6, 'пустая категория удалена (снова 6)')
    page.screenshot(path=os.path.join(SHOTS, 'admin-categories.png'), full_page=True, type='png')

    print('== Настройки сайта ==')
    page.click('.side-nav__item[data-page="settings"]')
    page.wait_for_selector('.settings-layout')
    page.fill('[data-setting="heroEyebrow"]', 'Проверка настроек из панели')
    page.wait_for_timeout(150)
    check('Есть несохранённые изменения' in page.locator('#settings-dirty').inner_text(), 'настройки показывают несохранённые изменения')
    page.fill('[data-setting="vkUrl"]', 'vk.com/zooglazov')
    page.click('#settings-save-top')
    wait_toast(page, 'должна начинаться с https://')
    check(page.locator('[data-setting="vkUrl"]').get_attribute('class').find('is-invalid') >= 0, 'некорректная ссылка ВК подсвечивается')
    page.fill('[data-setting="vkUrl"]', 'https://vk.ru/zooglazov')
    page.click('#settings-save-top')
    wait_toast(page, 'Настройки сохранены')
    page.wait_for_timeout(500)
    check(api_get('/api/content')['content']['settings']['heroEyebrow'] == 'Проверка настроек из панели', 'изменённые настройки сохраняются на сервере')
    check('Все изменения сохранены' in page.locator('#settings-dirty').inner_text(), 'после сохранения настроек индикатор чистый')
    hp = ctx.new_page()
    hp.goto(BASE + '/', wait_until='networkidle')
    check('Проверка настроек из панели' in hp.locator('.eyebrow').inner_text(), 'новый текст появляется на главной странице сайта')
    hp.close()
    page.screenshot(path=os.path.join(SHOTS, 'admin-settings.png'), full_page=True, type='png')

    print('== Резервная копия и сброс ==')
    page.click('.side-nav__item[data-page="backup"]')
    page.wait_for_selector('.backup-grid')
    with page.expect_download() as dl_info:
        page.click('#backup-download')
    download = dl_info.value
    backup_path = os.path.join(TMP, 'backup.json')
    download.save_as(backup_path)
    backup = json.load(open(backup_path, encoding='utf-8'))
    check(download.suggested_filename.startswith('zooglazov-backup-') and download.suggested_filename.endswith('.json'), 'резервная копия скачивается с понятным именем файла')
    check(len(backup['animals']) == 19 and len(backup['categories']) == 6 and backup['settings']['heroEyebrow'] == 'Проверка настроек из панели', 'в JSON-копии актуальные карточки, категории и настройки')
    # сброс к демо
    page.click('#backup-reset')
    page.wait_for_selector('.modal')
    page.locator('.modal [data-modal-action="1"]').click()
    wait_toast(page, 'сброшен к демо')
    page.wait_for_timeout(600)
    pub = api_get('/api/content')['content']
    check(len(pub['animals']) == 19 and len(pub['categories']) == 6 and pub['settings']['heroEyebrow'] == 'Энциклопедия питомцев от «Братца Кролика»', 'сброс возвращает исходные 19 карточек и настройки')
    # загрузка изменённой копии
    backup['settings']['heroEyebrow'] = 'Восстановлено из резервной копии'
    restore_path = os.path.join(TMP, 'restore.json')
    json.dump(backup, open(restore_path, 'w', encoding='utf-8'), ensure_ascii=False)
    page.set_input_files('#backup-file', restore_path)
    page.wait_for_selector('.modal')
    check('19 карточек' in page.locator('.modal').inner_text() and '6 категорий' in page.locator('.modal').inner_text(), 'перед импортом показывается состав резервной копии')
    page.locator('.modal [data-modal-action="1"]').click()
    wait_toast(page, 'восстановлен из резервной копии')
    page.wait_for_timeout(500)
    check(api_get('/api/content')['content']['settings']['heroEyebrow'] == 'Восстановлено из резервной копии', 'контент восстанавливается из загруженного JSON')
    # некорректный файл
    bad_path = os.path.join(TMP, 'bad.json')
    open(bad_path, 'w', encoding='utf-8').write('{"hello": "world"}')
    page.set_input_files('#backup-file', bad_path)
    wait_toast(page, 'не похоже на резервную копию')
    check(page.locator('.modal').count() == 0, 'некорректный файл не запускает импорт')
    # финальный сброс к демо
    page.click('#backup-reset')
    page.wait_for_selector('.modal')
    page.locator('.modal [data-modal-action="1"]').click()
    wait_toast(page, 'сброшен к демо')
    page.wait_for_timeout(600)
    check(api_get('/api/content')['content']['settings']['heroEyebrow'] == 'Энциклопедия питомцев от «Братца Кролика»', 'демо-контент восстановлен после тестов')

    print('== Мобильная админка и выход ==')
    page.set_viewport_size({'width': 390, 'height': 844})
    page.wait_for_timeout(350)
    page.click('[data-sidebar-open]')
    page.wait_for_timeout(350)
    check(page.evaluate("document.body.classList.contains('sidebar-open')"), 'мобильное меню админки открывается')
    page.screenshot(path=os.path.join(SHOTS, 'admin-mobile-menu.png'), full_page=False, type='png')
    page.click('.side-nav__item[data-page="animals"]')
    page.wait_for_selector('.alist__row')
    page.wait_for_timeout(350)
    check(not page.evaluate("document.body.classList.contains('sidebar-open')"), 'после перехода мобильное меню закрывается')
    dims = page.evaluate("({sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth})")
    check(dims['sw'] <= dims['cw'], f'мобильный список животных без горизонтальной прокрутки ({dims["sw"]} vs {dims["cw"]})')
    page.screenshot(path=os.path.join(SHOTS, 'admin-mobile-animals.png'), full_page=False, type='png')
    page.locator('.alist__row').first.click()
    page.wait_for_selector('.editor')
    page.wait_for_timeout(400)
    dims = page.evaluate("({sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth})")
    check(dims['sw'] <= dims['cw'], f'мобильный редактор без горизонтальной прокрутки ({dims["sw"]} vs {dims["cw"]})')
    page.screenshot(path=os.path.join(SHOTS, 'admin-mobile-editor.png'), full_page=False, type='png')
    page.click('[data-action="editor-back"]')
    page.wait_for_selector('.alist__row')
    page.click('[data-sidebar-open]')
    page.wait_for_timeout(300)
    page.click('.side-nav__item[data-page="overview"]')
    page.wait_for_timeout(400)
    dims = page.evaluate("({sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth})")
    check(dims['sw'] <= dims['cw'], f'мобильный обзор без горизонтальной прокрутки ({dims["sw"]} vs {dims["cw"]})')
    page.screenshot(path=os.path.join(SHOTS, 'admin-mobile-overview.png'), full_page=True, type='png')
    # выход
    page.click('[data-sidebar-open]')
    page.wait_for_timeout(350)
    page.click('[data-action="logout"]')
    page.wait_for_selector('#login-form')
    check('Вы вышли из панели управления' in page.locator('.login-alert--info').inner_text(), 'выход из панели работает')
    check(page.evaluate("localStorage.getItem('zooglazov_admin_token')") is None, 'токен удаляется из localStorage после выхода')
    check(len(errors) == 0, 'нет ошибок JS в админ-панели' + (': ' + '; '.join(errors[:3]) if errors else ''))
    ctx.close()
    browser.close()

print()
if failures:
    print('ПРОВАЛЕНО ПРОВЕРОК:', len(failures))
    for f in failures:
        print(' -', f)
    sys.exit(1)
print('Все проверки админ-панели пройдены.')
