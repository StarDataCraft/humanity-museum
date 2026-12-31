"""Today, the rooms and Our home: cards, old friends, collection, exhibitions and family words, in both languages at 360 pixels.
python3 e2e/museum.py [url]"""
import sys, os, json, time, re
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
SHOTS = os.environ.get('SHOTS', 'e2e/shots'); os.makedirs(SHOTS, exist_ok=True); bad = []
exec(re.search(r"LOOK = .*?return o; \}\"\"\"", open('e2e/levels.py').read(), re.S)[0])
DAY = 864e5; now = time.time() * 1000
FOUND = {'arch': now - 9 * DAY, 'khipu': now - 5 * DAY, 'guqin': now - 4 * DAY, 'hanzi': now - 2 * DAY, 'jogakbo': now - 2 * DAY, 'dutch': now - 3 * DAY}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'])
    for lang in ('zh', 'en'):
        for size in (0, 3):
            c = b.new_context(viewport={'width': 360, 'height': 780}, locale='zh-CN' if lang == 'zh' else 'en-GB', has_touch=True, is_mobile=True, permissions=['microphone'], reduced_motion='reduce', accept_downloads=True); g = c.new_page(); g.set_default_timeout(6000)
            g.on('pageerror', lambda e: bad.append('error: ' + str(e)[:200])); g.on('console', lambda m: bad.append('console: ' + m.text[:160]) if m.type == 'error' else None)
            def look(n):
                g.wait_for_timeout(80); bad.extend(f'{lang} {size} {n}: {x}' for x in g.evaluate(LOOK) if not x.endswith('？')); g.screenshot(path=f'{SHOTS}/{lang}{size}-{n}.png', full_page=True)
            def to(h): g.goto(URL + '#' + h); g.wait_for_timeout(120)
            g.goto(URL); g.evaluate('v => localStorage.setItem("humanity.cabinet", v)', json.dumps({'v': 2, 'lang': lang, 'size': size, 'sound': False})); g.reload(); g.wait_for_selector('.steps'); look('today-new')
            for h in ('friend', 'collection', 'shows', 'plan', 'words'): to(h); look(h + '-empty')
            g.evaluate('v => localStorage.setItem("humanity.cabinet", v)', json.dumps({'v': 2, 'lang': lang, 'size': size, 'sound': False, 'found': FOUND})); to(''); g.reload(); g.wait_for_selector('.steps'); look('today')
            # the day, in three steps
            first = g.locator('[data-step="1"] h2').inner_text(); g.locator('[data-step="1"] .btn').nth(1).click(); g.wait_for_timeout(50)
            if g.locator('[data-step="1"] h2').inner_text() == first: bad.append('another one did not change')
            g.reload(); g.wait_for_selector('.steps'); g.locator('[data-step="1"] .btn').first.click(); g.wait_for_selector('.askpage, .centre')
            if g.locator('.askpage').count(): g.locator('.foot .btn.quiet').click()
            else: g.locator('.btn.main').click(); g.wait_for_selector('.guess'); g.locator('.btn.quiet').last.click()
            g.wait_for_selector('h1.line'); g.locator('.heart').click(); g.wait_for_selector('.heart.liked'); look('told')
            g.get_by_role('button', name='今天的第二件' if lang == 'zh' else 'Today, part two').click(); g.wait_for_selector('.qcard'); look('card')
            g.locator('.talk').click(); g.wait_for_selector('.live'); g.wait_for_timeout(1200); g.locator('.btn.rec').click(); g.wait_for_selector('main audio')
            g.get_by_role('button', name='今天的第三件' if lang == 'zh' else 'Today, part three').click(); g.wait_for_selector('.keyhole'); look('friend')
            for _ in range(3):
                if g.locator('blockquote').count(): break
                g.locator('.list .btn:not([disabled])').first.click(); g.wait_for_timeout(60); look(f'friend-{_}')
            g.wait_for_selector('blockquote'); g.locator('main > .btn.quiet').last.click(); g.wait_for_selector('.steps'); look('today-done')
            if g.locator('.stephead .ok').count() != 3: bad.append(f'{lang}: three steps should be ticked')
            # cards with names, places changed, a whole deck without repeats
            to('cards'); look('cards'); g.fill('#asker', '小明' if lang == 'zh' else 'Tom'); g.fill('#teller', '外婆' if lang == 'zh' else 'Grandma'); g.locator('main > .btn.main').click(); g.wait_for_selector('.qcard'); seen = {g.locator('.qcard h1').inner_text()}; n = 1
            while n < 35: g.locator('main > .btn.main').click(); g.wait_for_timeout(15); seen.add(g.locator('.qcard h1').inner_text()); n += 1
            if len(seen) < 35: bad.append(f'{lang}: only {len(seen)} different cards in 35')
            look('card-named')
            # rooms
            g.goto(URL + '#rooms'); g.wait_for_selector('.roomlist'); look('rooms')
            if g.locator('.room').count() != 10 or g.locator('.room .frame').count() != 29: bad.append('rooms or works are missing')
            for r in 'abcdefghij': to('room-' + r); look('room-' + r)
            g.locator('.hung').first.click(); g.wait_for_selector('.askpage, h1.line, .centre'); g.locator('header .chip').first.click(); g.wait_for_selector('.walls'); 
            # ideas for later: turn over, choose, copy, and still there after closing
            g.goto(URL + '#rooms'); g.locator('.laterbtn').click(); g.wait_for_selector('.blank'); look('ideas-empty'); picks = []
            for _ in range(3): picks.append(g.locator('.blank h2').inner_text()); g.locator('.two .btn').first.click(); g.locator('.two .btn').nth(1).click(); g.wait_for_timeout(40)
            look('ideas'); g.evaluate('() => { window.kept = ""; Object.defineProperty(navigator, "clipboard", { value: { writeText: async t => { window.kept = t; } }, configurable: true }); }'); g.get_by_role('button', name='复制这张单子' if lang == 'zh' else 'Copy the list').click(); g.wait_for_selector('.aha')
            if not all(x in g.evaluate('window.kept') for x in picks): bad.append(f'{lang}: the copied list is not what was chosen')
            g.evaluate('() => { navigator.clipboard.writeText = async () => { throw 0; }; document.execCommand = () => false; }'); g.get_by_role('button', name='复制这张单子' if lang == 'zh' else 'Copy the list').click(); g.wait_for_selector('.group textarea'); look('ideas-by-hand')
            for d in g.locator('details.ideas2').all(): d.locator('summary').click()
            g.wait_for_timeout(100); look('ideas-all'); n = g.locator('details.ideas2 li').count()
            if n != 340: bad.append(f'{n} ideas')
            g.reload(); g.wait_for_selector('.wishlist'); g.locator('.wishlist .btn').first.click()
            if g.locator('.wishlist li').count() != 2: bad.append('the wish list was not kept')
            to('room-b'); g.locator('details.ideas2 summary').click(); g.locator('details.ideas2 li .btn').nth(3).click(); look('room-ideas'); to('ideas')
            if g.locator('.wishlist li').count() != 3: bad.append('a wish from the room did not arrive')
            # our home
            to('ours'); g.wait_for_selector('.doors'); look('ours'); g.locator('[data-door=mine]').click(); g.wait_for_selector('.sorts')
            for k in range(5): g.locator('.sorts .btn').nth(k).click(); look(f'collection-{k}')
            if g.locator('.work').count() != 1: bad.append('favourites should hold one work')
            to('plan'); g.wait_for_selector('.pick .work'); g.locator('main > .btn.main').click(); g.wait_for_selector('.alert')
            for k in (0, 2, 4): g.locator('.pick .work').nth(k).click()
            g.locator('summary').first.click(); g.locator('details .btn.row').nth(1).click(); g.locator('.paints button').nth(4).click(); g.locator('.orderrow .btn').nth(1).click(); g.locator('.hangorder summary').first.click(); g.locator('.hangorder textarea').first.fill('这件最像外婆家的。' if lang == 'zh' else 'Like the one Grandma had.'); g.locator('.hangorder .talk').first.click(); g.wait_for_selector('.live'); g.wait_for_timeout(1200); g.locator('.btn.rec:not(.talk)').click(); g.wait_for_selector('.hangorder audio'); look('plan')
            g.locator('main > .btn.main').click(); g.wait_for_selector('.ribbon'); look('ribbon'); g.locator('.btn.main').click(); g.wait_for_selector('.solo'); g.wait_for_timeout(200); look('show-1')
            if not g.locator('.solo audio').count(): bad.append('spoken label is missing')
            for _ in range(3): g.locator('.two .btn.main').click(); g.wait_for_timeout(60)
            look('show-end')
            with g.expect_download() as d: g.locator('main > .btn.main').click()
            f = f'{SHOTS}/{lang}{size}-show.html'; d.value.save_as(f); t = open(f).read()
            if t.count('<article>') != 3 or t.count('<img') != 3 or t.count('<audio') != 1: bad.append(f"file: {t.count('<article>')} works, {t.count('<img')} pictures, {t.count('<audio')} voices")
            to('shows'); g.wait_for_selector('.room'); look('shows'); g.reload(); g.wait_for_selector('.room .art'); to('words'); g.wait_for_selector('.said'); look('words')
            if g.locator('.said').count() != 1: bad.append('family words should hold one answer, not the label')
            g.locator('.said .btn').click(); g.locator('.sure .btn.main').click(); g.wait_for_timeout(150)
            if g.locator('.said').count(): bad.append('answer was not deleted')
            c.close()
    b.close()
seen = list(dict.fromkeys(bad)); print(f'today, rooms and our home, 2 languages, 2 sizes: {len(seen)} problems'); print('\n'.join(seen[:60])); sys.exit(1 if seen else 0)
