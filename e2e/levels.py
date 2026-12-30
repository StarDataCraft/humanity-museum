"""Plays each of the 24 through its real controls, in both languages, on a phone-sized screen. It follows the level's own highlights
(help stage 3), never the automatic solution. So a person who taps what the hints point at can finish everything, at every setting.
python3 e2e/levels.py [url]    ONLY=arch,rose TIERS=1 LANGS=zh narrow it down."""
import sys, os, re
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
IDS = re.findall(r"\{ id: '(\w+)', shelf", open('src/levels/meta.ts').read()); assert len(IDS) == 24
ONLY = os.environ['ONLY'].split(',') if os.environ.get('ONLY') else IDS
SHOTS = os.environ.get('SHOTS', 'e2e/shots'); os.makedirs(SHOTS, exist_ok=True); bad = []
SIZE = os.environ.get('SIZE', '0')
LOOK = """() => { const o = [], seen = e => e.offsetParent, d = document.documentElement; if (d.scrollWidth - innerWidth > 1) o.push((d.scrollWidth - innerWidth) + 'px too wide');
 for (const e of document.querySelectorAll('button,summary,textarea')) if (seen(e)) { const r = e.getBoundingClientRect(); if (r.height < 56 || r.width < 50) o.push(`small target ${e.textContent.slice(0, 20)} ${Math.round(r.width)}x${Math.round(r.height)}`); if (e.scrollWidth > e.clientWidth + 2) o.push('text cut off: ' + e.textContent.slice(0, 30)); }
 const t = document.body.innerText; if (/[{}]|\\?\\?/.test(t)) o.push('unfilled text: ' + t.match(/.{0,20}([{}]|\\?\\?).{0,20}/)[0]);
 if (d.lang.startsWith('zh')) { const l = [...document.querySelectorAll('svg text,button,p,h1,h2,dd,dt,summary,small,span,[aria-label]')].filter(e => !e.closest('.src')).flatMap(e => [e.getAttribute('aria-label') || '', e.children.length ? '' : e.textContent]).find(x => /[A-Za-z]{3,}/.test(x) && x !== 'English'); if (l) o.push('English left over: ' + l.slice(0, 40)); }
 return o; }"""
STEP = """(st) => { const m = document.querySelector('.play main'), solved = document.querySelector('.play').dataset.solved === '1'; if (solved) return 'done';
 const tap = e => { e.dispatchEvent(new MouseEvent('click', { bubbles: true })); return 'tap'; };
 const g = [...m.querySelectorAll('.glow')].filter(e => !e.disabled && !(e.matches('.steppers > *')));
 if (g.length) return tap(g[0]);
 const row = m.querySelector('.steppers > .glow'); if (row) { const less = m.querySelector('.steppers > .glow[data-way=less]'); return tap((less ?? row).querySelectorAll('button')[less ? 0 : 1]); }
 return 'none'; }"""
def check(g, name): bad.extend(f'{name}: {x}' for x in g.evaluate(LOOK))
with sync_playwright() as p:
    b = p.chromium.launch(); total = 0
    for lang in os.environ.get('LANGS', 'en,zh').split(','):
        c = b.new_context(viewport={'width': 390, 'height': 844}, locale='zh-CN' if lang == 'zh' else 'en-GB', reduced_motion='reduce', has_touch=True, is_mobile=True); page = c.new_page(); page.set_default_timeout(5000)
        page.on('pageerror', lambda e: bad.append('error ' + str(e)[:160])); page.on('console', lambda m: bad.append('console: ' + m.text[:160]) if m.type == 'error' else None)
        for tier in [int(x) for x in os.environ.get('TIERS', '0,1,2').split(',')]:
            for i in ONLY:
                page.goto(URL); page.evaluate(f"() => localStorage.setItem('humanity.cabinet', JSON.stringify({{ v: 2, sound: false, size: {SIZE} }}))"); page.reload(); page.goto(URL + '#do-' + i); page.wait_for_selector('.guess'); name = f'{lang} {i} {tier}'; total += 1
                check(page, name + ' question'); page.locator('.guess').nth(0).click(); page.locator('.tiers .btn').nth(tier).click()
                if tier == 1: page.screenshot(path=f'{SHOTS}/{lang}-{i}-1.png', full_page=True)
                page.locator('.btn.main').click(); page.wait_for_selector('.play'); check(page, name + ' start')
                if tier == 1: page.screenshot(path=f'{SHOTS}/{lang}-{i}-2.png', full_page=True)
                sweep = 0; ok = False; stops = 0
                for n in range(260):
                    if n % 6 == 5: check(page, name)
                    helps = page.locator('.dock button.help'); small = page.locator('.msg small'); 
                    r = page.evaluate(STEP, None)
                    if r == 'done': ok = True; break
                    if r == 'tap': page.wait_for_timeout(12); sweep = 0; continue
                    stage = page.evaluate("() => { const s = document.querySelector('.msg.help small'); return s ? +s.textContent.match(/\\d/)[0] : 0 }")
                    if sweep == 0 and stage < 3 and helps.count(): helps.click(); page.wait_for_timeout(10); sweep = 0 if stage < 2 else 1; continue
                    choice = page.locator('.play main .trio .choice, .play main .duo .choice')
                    if choice.count(): choice.first.click(); sweep = 0; continue
                    nxt = page.locator('.play main .acts .act.strong:not([disabled]), .play main > .go:not([disabled])')
                    dial = page.locator('.play main .dial-row button')
                    if i == 'dutch' or i == 'zimbabwe' or i == 'ananse' or i == 'same' or i == 'jogakbo' or i == 'garden':
                        if i == 'same' and page.locator('.tags .choice.on').count() == 0 and page.locator('.tags').count(): page.locator('.tags .choice').first.click(); continue
                        if i == 'ananse' and page.locator('.list .act').count(): page.locator('.list .act').first.click(); continue
                        if i == 'garden' and not nxt.count(): page.locator('.stage [role=button]').nth([0, 1, 3, 4, 5, 6, 8, 9, 15, 16][n % 10]).click(); continue
                        if nxt.count(): nxt.last.click(); page.wait_for_timeout(1400 if i == 'dutch' else 10); continue
                    if dial.count():
                        if sweep <= 25: dial.first.click(); 
                        else: dial.last.click()
                        sweep += 1
                        if sweep > 60: sweep = 1
                        continue
                    if i == 'dutch': page.wait_for_timeout(1400); continue
                    if helps.count() and stage < 3: helps.click(); continue
                    if nxt.count(): nxt.last.click(); page.wait_for_timeout(1900 if i == 'timber' else 10); continue
                    page.wait_for_timeout(100); sweep = 0
                check(page, name + ' end')
                if not ok: bad.append(f'{name}: not finished by hand'); page.screenshot(path=f'{SHOTS}/{lang}-{i}-stuck.png'); continue
                if tier == 1: page.screenshot(path=f'{SHOTS}/{lang}-{i}-3.png', full_page=True)
                page.locator('.dock .go').click(); page.wait_for_selector('.line'); page.locator('summary').click(); page.wait_for_timeout(120); check(page, name + ' story')
                if tier == 1: page.screenshot(path=f'{SHOTS}/{lang}-{i}-4.png', full_page=True)
        c.close()
    b.close()
seen = list(dict.fromkeys(bad)); print(f'{total} played by hand: {len(seen)} problems'); print('\n'.join(seen[:80])); sys.exit(1 if seen else 0)
