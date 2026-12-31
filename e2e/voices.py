"""Presses Listen on every Chinese page and in every level, and lists the sentences that have no recording.
python3 e2e/voices.py [url] > missing.txt"""
import sys, re
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
IDS = re.findall(r"\{ id: '(\w+)', skill", open('src/levels/meta.ts').read()); miss = {}
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={'width': 360, 'height': 780}, locale='zh-CN', reduced_motion='reduce'); g = c.new_page(); g.set_default_timeout(6000)
    c.add_init_script("window.R=[];document.addEventListener('reading',e=>R.push(...e.detail));")
    def hear(where):
        g.locator('header .chip').filter(has_text='听一听').first.click(); g.wait_for_timeout(30)
        for x in g.evaluate('() => R.splice(0)'):
            if not x['clip'] and re.search('[\u4e00-\u9fff]', x['text']): miss.setdefault(x['text'], where)
    def fresh(h): g.goto(URL); g.evaluate("() => localStorage.setItem('humanity.cabinet', JSON.stringify({ v: 2, sound: false, lang: 'zh' }))"); g.reload(); g.goto(URL + '#' + h); g.wait_for_selector('header .chip')
    for h in ['', 'rooms', 'ours', 'cards', 'cards-day', 'friend', 'collection', 'shows', 'plan', 'words', 'ideas'] + ['room-' + r for r in 'abcdefghij'] + ['mine', 'prefs', 'globe'] + ['scene-' + s for s in ('room', 'table', 'satchel', 'way', 'shop', 'letter')]: fresh(h); hear(h)
    for o in ['goggles', 'chart', 'incense', 'khipu', 'dodeca']:
        fresh('look-' + o); hear(o); g.locator('.btn.main').click(); hear(o); g.locator('.guess').first.click(); g.locator('.btn.main').click(); hear(o)
        for k in range(3): g.locator('.acts .btn').nth(k).click(); hear(o)
        g.locator('.foot .btn.quiet').nth(1).click(); g.wait_for_selector('h1.line'); hear(o)
    for i in IDS:
        fresh('do-' + i); hear(i); g.locator('.guess').first.click(); g.locator('.btn.main').click(); g.wait_for_selector('.play'); hear(i)
        for k in range(5):
            h = g.locator('.dock button.help')
            if not h.count() or h.is_disabled(): break
            h.click(); g.wait_for_timeout(30); hear(i)
        g.goto(URL + '#'); g.goto(URL + '#do-' + i); g.wait_for_selector('.foot .btn.quiet, h1.line')
        if g.locator('.foot .btn.quiet').count(): g.locator('.foot .btn.quiet').click()
        g.wait_for_selector('h1.line'); hear(i)
    g.goto(URL); g.evaluate("i => localStorage.setItem('humanity.cabinet', JSON.stringify({ v: 2, sound: false, lang: 'zh', found: Object.fromEntries(i.map(k => [k, 5])) }))", IDS + ['goggles', 'chart', 'incense', 'khipu', 'dodeca']); g.reload()
    for h in ['', 'friend', 'collection'] + ['room-' + r for r in 'abcdefghij']: g.goto(URL + '#' + h); g.wait_for_timeout(60); hear(h)
    g.goto(URL + '#ideas'); g.wait_for_selector('.blank')
    for d in g.locator('details.ideas2').all(): d.locator('summary').click(); d.locator('.btn').first.click(); g.wait_for_timeout(30); [miss.setdefault(x['text'], 'ideas') for x in g.evaluate('() => R.splice(0)') if not x['clip'] and re.search('[\u4e00-\u9fff]', x['text'])]
    for r in 'abcdefghij':
        g.goto(URL + '#room-' + r); g.locator('details.ideas2 summary').click(); g.locator('details.ideas2 .btn').first.click(); g.wait_for_timeout(30); [miss.setdefault(x['text'], 'room ideas') for x in g.evaluate('() => R.splice(0)') if not x['clip'] and re.search('[\u4e00-\u9fff]', x['text'])]
    b.close()
for t, w in miss.items(): print(w + '\t' + t)
print(f'{len(miss)} sentences without a recording', file=sys.stderr)
