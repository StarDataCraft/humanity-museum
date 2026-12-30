"""Plays every object, then brings one from home, in both languages, on a phone-sized screen with a simulated camera roll and microphone.
npm run build && npm run preview & then python3 e2e/play.py [url]"""
import sys, os, json, base64, tempfile
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
SHOTS = os.environ.get('SHOTS', 'e2e/shots'); os.makedirs(SHOTS, exist_ok=True); PHOTO = os.environ.get('PHOTO', 'public/icon-512.png'); bad = []
def check(g, name):
    o = g.evaluate('() => document.documentElement.scrollWidth - innerWidth')
    if o > 1: bad.append(f'{name}: {o}px too wide')
    for s in g.evaluate("() => [...document.querySelectorAll('button,summary,input:not([hidden]),textarea')].filter(e=>e.offsetParent).map(e=>[e.textContent.slice(0,20),e.getBoundingClientRect()]).filter(([,r])=>r.height<56||r.width<50).map(([t,r])=>`${t} ${Math.round(r.width)}x${Math.round(r.height)}`)"): bad.append(f'{name}: small target {s}')
    for s in g.evaluate("() => [...document.querySelectorAll('.btn,.chip,.tag')].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+2).map(e=>e.textContent.slice(0,30))"): bad.append(f'{name}: text cut off: {s}')
    if '{' in g.inner_text('body'): bad.append(f'{name}: unfilled blank')
def finish_try(g, o):
    b = lambda i: g.locator('main > .three:not(.acts) .btn, main > .two .btn, main > .four .btn, main > .btn').nth(i)
    if o == 'goggles':
        b(1).click()
        for _ in range(4): b(0).click()
        while g.locator('.aha').count() == 0: b(2).click()
    elif o == 'chart':
        while g.locator('.aha').count() == 0: b(0).click()
    elif o == 'incense':
        while g.locator('.aha').count() == 0: b(0).click()
    elif o == 'khipu': b(3).click(); b(3).click(); b(1).click()
    else: [b(i).click() for i in (0, 1, 2, 3)]
    g.wait_for_selector('.aha')
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'])
    for lang, loc in (('en', 'en-GB'), ('zh', 'zh-CN')):
        c = b.new_context(viewport={'width': 360, 'height': 780}, locale=loc, has_touch=True, is_mobile=True, permissions=['microphone'], reduced_motion='reduce'); g = c.new_page()
        g.on('pageerror', lambda e: bad.append('error: ' + str(e)[:200])); g.on('console', lambda m: bad.append('console: ' + m.text[:160]) if m.type == 'error' else None)
        snap = lambda n, full=False: g.screenshot(path=f'{SHOTS}/{lang}-{n}.png', full_page=full)
        g.goto(URL); g.wait_for_selector('.steps'); snap('home', True); check(g, lang + ' home')
        for o in ['goggles', 'chart', 'incense', 'khipu', 'dodeca']:
            g.goto(URL + '#look-' + o); g.wait_for_selector('.centre'); snap(o + '-1'); check(g, o + ' cloth'); g.locator('.btn.main').click(); g.wait_for_selector('.guess')
            g.locator('.guess').nth(0).click()
            if o == 'incense': g.locator('.btn.quiet').click(); g.locator('.guess').nth(1).click()
            snap(o + '-2', True); check(g, o + ' glance'); g.locator('.btn.main').click(); g.wait_for_selector('.acts')
            if not g.locator('.foot .btn.main').is_disabled(): bad.append(o + ': answer offered too early')
            for k in (0, 1): g.locator('.acts .btn').nth(k).click(); snap(f'{o}-3{k}', True); check(g, f'{o} act {k}')
            g.locator('.acts .btn').nth(2).click(); snap(o + '-4', True); check(g, o + ' try'); finish_try(g, o); snap(o + '-5', True); check(g, o + ' tried')
            g.locator('.foot .btn.quiet').first.click(); g.locator('.guess').nth(1).click(); g.locator('.btn.main').click(); g.locator('.acts .btn').nth(0).click()
            g.locator('.foot .btn.main').click(); g.wait_for_selector('.line'); check(g, o + ' tell')
            if o == 'dodeca': g.fill('#theory', 'A lamp for a very small room')
            g.locator('summary').click(); snap(o + '-6', True)
        g.goto(URL + '#rooms'); g.wait_for_timeout(200); snap('home-open', True); check(g, 'home open')
        g.goto(URL + '#mine'); snap('mine-0'); check(g, 'mine'); g.set_input_files('input[data-pic]', PHOTO); g.wait_for_selector('.spotpic img'); g.wait_for_timeout(200); g.locator('.spotpic').click(position={'x': 90, 'y': 230}); snap('mine-1', True); check(g, 'spot'); g.locator('.btn.main').click()
        g.locator('.btn.main').click(); g.wait_for_selector('.alert'); g.fill('#truth', 'Butter mould' if lang == 'en' else '月饼模子'); [g.locator('.withbtn .btn').nth(i).click() for i in (0, 1)]; g.fill('#owner', 'Grandma' if lang == 'en' else '外婆'); snap('mine-2', True); check(g, 'trick'); g.locator('.btn.main').click(); g.wait_for_selector('.centre'); snap('mine-3'); check(g, 'pass')
        g.locator('.btn.main').click(); g.wait_for_selector('.close'); g.wait_for_timeout(150); snap('mine-4', True); [g.locator('main > .btn').first.click() for _ in range(3)]; snap('mine-5', True); check(g, 'guess'); g.locator('.guess').first.click(); g.locator('.btn.main').click(); g.wait_for_selector('.story'); snap('mine-6', True); check(g, 'story')
        g.locator('.story .talk').click(); g.wait_for_selector('.live'); g.wait_for_timeout(1500); g.locator('.btn.rec').click(); g.wait_for_selector('.story audio'); g.locator('.story > .btn.wide').first.click(); g.fill('#story', 'She used it every autumn.'); g.locator('.btn.main').click(); g.wait_for_selector('.own'); snap('mine-7', True); check(g, 'kept')
        g.reload(); g.wait_for_selector('.own'); g.wait_for_selector('main audio'); g.goto(URL + '#ours'); g.wait_for_selector('.niche.own'); g.wait_for_timeout(200); snap('home-full', True)
        g.goto(URL + '#'); g.wait_for_selector('.steps'); g.locator('.hub main > .btn').click(); g.wait_for_selector('.askpage'); g.goto(URL + '#do-ananse'); g.wait_for_selector('.askpage'); g.locator('.foot .btn.quiet').click(); g.wait_for_selector('h1.line'); g.locator('.bridge .talk').click(); g.wait_for_selector('.live'); g.wait_for_timeout(1200); g.locator('.btn.rec').click(); g.wait_for_selector('.bridge audio'); g.locator('.talkbox > .btn').click(); g.fill('.bridge textarea', 'How to be patient.'); g.wait_for_timeout(700); g.wait_for_selector('.small.kept'); check(g, 'answer written')
        g.reload(); g.wait_for_selector('.bridge textarea'); g.wait_for_timeout(150)
        if g.input_value('.bridge textarea') != 'How to be patient.': bad.append('written answer was lost')
        g.wait_for_selector('.bridge audio')
        # a place from memory with one lie in it, and a letter
        for k, d in enumerate(['room', 'table', 'satchel', 'way', 'shop']):
            g.goto(URL + '#scene-' + d); g.wait_for_selector('.place'); check(g, d + ' place')
            for i in (0, 1, 2):
                if d != 'room': g.locator('.thing').nth(i).click()
                g.locator('.place .hit').nth(i * 2 if d != 'room' else i).click()
            g.locator('.foot .btn.main').click(); g.locator('.thing').nth(2).click(); g.fill('#owner', 'Grandma' if lang == 'en' else '外婆'); snap('place-' + d, True); check(g, d + ' lie'); g.locator('main > .btn.main').click(); g.wait_for_selector('.centre'); check(g, d + ' pass'); g.locator('.btn.main').click(); g.wait_for_selector('.place')
            for i in range(4):
                if g.locator('.story').count(): break
                g.locator('.place .hit').nth(i).click(); g.wait_for_timeout(40); check(g, d + ' search')
            g.wait_for_selector('.story'); check(g, d + ' found'); g.locator('.story > .btn.main').click(); g.wait_for_selector('.art.kept'); check(g, d + ' kept'); snap('kept-' + d, True)
        g.goto(URL + '#scene-letter'); g.fill('#to', 'Tom' if lang == 'en' else '小明'); g.locator('summary').click(); g.locator('details .btn').nth(1).click(); check(g, 'letter'); g.locator('main > .btn.main').click(); g.wait_for_selector('.centre'); check(g, 'sealed'); g.locator('.btn.main').click(); g.wait_for_selector('.own'); check(g, 'opened')
        g.goto(URL + '#globe'); g.wait_for_selector('.globe'); check(g, 'globe'); g.locator('main > .btn.main').click(); g.wait_for_selector('.stopped'); check(g, 'globe stopped'); g.locator('.stopped .btn.main').click(); g.wait_for_selector('.centre, .askpage')
        g.goto(URL + '#ours'); g.wait_for_timeout(200); snap('home-all', True); check(g, 'home all')
        g.goto(URL + '#prefs'); g.wait_for_timeout(200); snap('prefs', True); check(g, 'prefs')
        with g.expect_download() as d: g.locator('.list .btn').nth(4).click()
        f = tempfile.mktemp('.json'); d.value.save_as(f); ms = json.load(open(f))['memories']; m = ms[0]
        if len(ms) != 8: bad.append(f'backup should hold eight things, not {len(ms)}')
        if base64.b64decode(m['photoData'].split(',')[1]) != open(PHOTO, 'rb').read(): bad.append('photograph changed in backup')
        c2 = b.new_context(locale=loc); h = c2.new_page(); h.goto(URL + '#prefs'); h.set_input_files('input[type=file]', f); h.wait_for_selector('.alert'); h.goto(URL + '#ours'); h.wait_for_selector('.niche.own'); c2.close()
        g.locator('.sizes .btn').nth(3).click(); g.locator('[role=switch]').first.click()
        for r in ('', 'rooms', 'ours', 'look-khipu', 'mine', 'prefs'): g.goto(URL + '#' + r); g.wait_for_timeout(150); snap('big-' + (r or 'home'), True); check(g, 'largest ' + r)
        g.goto(URL + '#look-goggles'); g.locator('.btn.main').click(); g.locator('.guess').first.click(); g.locator('.btn.main').click(); g.locator('.acts .btn').nth(2).click(); snap('big-try', True); check(g, 'largest try')
        g.wait_for_timeout(500); c.set_offline(True); g.goto(URL + '#'); g.reload(); g.wait_for_selector('.steps'); g.goto(URL + '#do-arch'); g.wait_for_selector('.askpage'); c.close()
    b.close()
seen = list(dict.fromkeys(bad)); print(f'5 objects, 1 from home, 5 places, 1 letter, the globe, 2 languages: {len(seen)} problems'); print('\n'.join(seen[:50])); sys.exit(1 if seen else 0)
