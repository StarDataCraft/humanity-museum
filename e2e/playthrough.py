"""Opens every experience on a phone-sized screen, uses all five stages of help, and checks that each one finishes.
Also walks the memory museum and the main pages. Usage: npm run build && npm run preview & then python3 e2e/playthrough.py [url]"""
import sys, os, json, re
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
SHOTS = os.environ.get('SHOTS', 'e2e/shots'); os.makedirs(SHOTS, exist_ok=True)
IDS = re.findall(r"\{ id: '(\w+)', gallery", open('src/content/meta.ts').read())
problems = []
SMALL = """() => [...document.querySelectorAll('button,a,input,select,summary')].filter(e=>e.offsetParent&&!e.closest('.sources')&&!e.closest('.speechbar')).map(e=>[e.className||e.tagName,(e.textContent||e.ariaLabel||'').slice(0,24),e.getBoundingClientRect()]).filter(([c,t,r])=>r.width&&(r.height<44||r.width<44)&&!(c==='INPUT')).map(([c,t,r])=>`${c}|${t}|${Math.round(r.width)}x${Math.round(r.height)}`)"""
def check(page, name):
    over = page.evaluate("() => document.documentElement.scrollWidth - innerWidth")
    if over > 1: problems.append(f'{name}: {over}px wider than the screen')
    for s in page.evaluate(SMALL): problems.append(f'{name}: small target {s}')
    if '??' in page.inner_text('body'): problems.append(f'{name}: missing words')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None)
    c = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True, is_mobile=True, reduced_motion='reduce')
    page = c.new_page()
    page.on('pageerror', lambda e: problems.append('error: ' + str(e)[:200]))
    page.on('console', lambda m: problems.append('console: ' + m.text[:200]) if m.type == 'error' else None)
    page.goto(URL); page.wait_for_selector('.welcome'); page.screenshot(path=f'{SHOTS}/00-welcome.png'); check(page, 'welcome')
    page.click('.go'); page.wait_for_selector('.rooms'); page.screenshot(path=f'{SHOTS}/01-home-new.png', full_page=True); check(page, 'home')
    for tier in ([0, 1, 2] if not os.environ.get('QUICK') else [1]):
        for i in IDS:
            page.goto(URL + '#play-' + i); page.wait_for_selector('.tiers')
            if tier == 1: page.screenshot(path=f'{SHOTS}/{i}-0.png'); check(page, i + ' intro')
            page.locator('.tiers input').nth(tier).check(); page.locator('main > .go').click(); page.wait_for_selector('.play'); page.wait_for_timeout(120)
            page.screenshot(path=f'{SHOTS}/{i}-t{tier}-1.png'); check(page, f'{i} play {tier}')
            for k in range(40):
                h = page.locator('.dock button.help')
                if h.count() == 0: break
                h.click(); page.wait_for_timeout(60)
                if k == 3: page.screenshot(path=f'{SHOTS}/{i}-t{tier}-2.png', full_page=True); check(page, f'{i} help {tier}')
            page.wait_for_timeout(150)
            if page.get_attribute('.play', 'data-solved') != '1': problems.append(f'{i} setting {tier}: did not finish'); continue
            page.screenshot(path=f'{SHOTS}/{i}-t{tier}-3.png')
            page.locator('.dock .go').click(); page.wait_for_selector('.reflect')
            if tier == 1: page.screenshot(path=f'{SHOTS}/{i}-4.png', full_page=True); check(page, i + ' meaning')
    for r in ['', 'gallery-a', 'gallery-b', 'gallery-h', 'atlas', 'collection', 'object-woodblock', 'plan', 'about', 'prefs', 'revisit-maya', 'life']:
        page.goto(URL + '#' + r); page.wait_for_timeout(350); page.screenshot(path=f'{SHOTS}/p-{r or "home"}.png', full_page=True); check(page, r or 'home')
    page.goto(URL + '#life'); page.wait_for_timeout(150)
    if page.locator('main > .go').count(): page.locator('main > .go').click()
    page.wait_for_timeout(150); page.screenshot(path=f'{SHOTS}/p-life2.png', full_page=True); check(page, 'life home')
    for sc in ['room', 'table', 'satchel', 'way', 'shop']:
        page.goto(URL + '#scene-' + sc); page.wait_for_selector('.stage')
        for n in range(4):
            if sc != 'room': page.locator('.tray .choice').nth(n * 2).click()
            page.locator('.stage [role=button]').nth(n).click()
        page.screenshot(path=f'{SHOTS}/s-{sc}.png', full_page=True); check(page, 'scene ' + sc)
        page.locator('.acts .strong').click(); page.fill('#mem-text', 'We always sat by the window.'); page.fill('#mem-who', 'Test'); page.locator('.form .go').click()
        page.wait_for_selector('.ownwords'); check(page, 'memory ' + sc)
    page.goto(URL + '#scene-letter'); page.fill('#let-who', 'Mei'); page.locator('.openers button').first.click(); page.screenshot(path=f'{SHOTS}/s-letter.png', full_page=True); check(page, 'letter')
    page.locator('main > .go').click(); page.locator('.form .go').click(); page.wait_for_selector('.ownwords')
    page.goto(URL + '#album'); page.wait_for_timeout(300); page.screenshot(path=f'{SHOTS}/p-album.png', full_page=True); check(page, 'album')
    if page.locator('.leaf').count() != 6: problems.append('album: expected six memories')
    with page.expect_download() as d: page.locator('.strip .act').nth(1).click()
    back = json.load(open(d.value.path()))
    if len(back['memories']) != 6: problems.append('backup is incomplete')
    page.reload(); page.wait_for_timeout(300)
    if page.locator('.leaf').count() != 6: problems.append('memories were lost after reload')
    page.goto(URL + '#together'); page.fill('#tog-b', 'Grandfather'); page.locator('main > .go').click(); page.wait_for_selector('.card'); page.screenshot(path=f'{SHOTS}/p-together.png'); check(page, 'together')
    page.goto(URL + '#curate-new'); page.wait_for_timeout(300); page.locator('.regionpick button').first.click()
    for n in (0, 2, 5): page.locator('.pick .work').nth(n).click()
    page.screenshot(path=f'{SHOTS}/p-curate.png', full_page=True); check(page, 'curate'); page.locator('main > .go').click(); page.wait_for_selector('.hung'); page.wait_for_timeout(200); page.screenshot(path=f'{SHOTS}/p-exhibit.png', full_page=True); check(page, 'exhibit')
    # largest text, strongest contrast, and the right-to-left layout test
    page.evaluate("() => { const s = JSON.parse(localStorage['humanity.v1']); s.settings.textSize = 3; s.settings.contrast = true; localStorage['humanity.v1'] = JSON.stringify(s); }"); page.reload()
    for r in ['', 'atlas', 'prefs', 'life', 'play-arch', 'gallery-d']:
        page.goto(URL + '#' + r); page.wait_for_timeout(250); page.screenshot(path=f'{SHOTS}/big-{r or "home"}.png', full_page=True); check(page, 'largest text ' + r)
    for i in ['weights', 'arch', 'island', 'zimbabwe']:
        page.goto(URL + '#play-' + i); page.wait_for_selector('.tiers'); page.locator('main > .go').click(); page.wait_for_timeout(150); page.screenshot(path=f'{SHOTS}/big-run-{i}.png', full_page=True); check(page, 'largest text playing ' + i)
    page.evaluate("() => { const s = JSON.parse(localStorage['humanity.v1']); s.settings.textSize = 0; s.settings.contrast = false; s.settings.locale = 'x-pseudo'; localStorage['humanity.v1'] = JSON.stringify(s); }"); page.reload()
    for r in ['', 'atlas', 'prefs', 'life']:
        page.goto(URL + '#' + r); page.wait_for_timeout(250); page.screenshot(path=f'{SHOTS}/rtl-{r or "home"}.png'); check(page, 'right to left ' + r)
    b.close()
seen = list(dict.fromkeys(problems)); print(f'{len(IDS)} experiences, {len(seen)} problems'); print('\n'.join(seen[:60])); sys.exit(1 if seen else 0)
