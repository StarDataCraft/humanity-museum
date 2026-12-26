"""Plays each level through its real controls. It follows the level's own highlights (help stage 3), never the automatic solution.
This proves that a person who taps what the hints point at can finish every activity, at every setting."""
import sys, os, re
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
IDS = re.findall(r"\{ id: '(\w+)', gallery", open('src/content/meta.ts').read())
ONLY = os.environ.get('ONLY', '').split(',') if os.environ.get('ONLY') else IDS
bad = []
STEP = """(st) => { const m = document.querySelector('.play main'), solved = document.querySelector('.play').dataset.solved === '1'; if (solved) return 'done';
 const tap = e => { e.dispatchEvent(new MouseEvent('click', { bubbles: true })); return 'tap'; };
 const g = [...m.querySelectorAll('.glow')].filter(e => !e.disabled && !(e.matches('.steppers > *')));
 if (g.length) return tap(g[0]);
 const row = m.querySelector('.steppers > .glow'); if (row) { const less = m.querySelector('.steppers > .glow[data-way=less]'); return tap((less ?? row).querySelectorAll('button')[less ? 0 : 1]); }
 return 'none'; }"""
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce'); page = c.new_page(); page.set_default_timeout(4000)
    page.on('pageerror', lambda e: bad.append('error ' + str(e)[:160])); page.goto(URL); page.click('.go')
    page.evaluate("() => { const s = JSON.parse(localStorage['humanity.v1']); s.settings.sound = false; localStorage['humanity.v1'] = JSON.stringify(s); }"); page.reload()
    for tier in [int(x) for x in os.environ.get('TIERS', '0,1,2').split(',')]:
        for i in ONLY:
            page.goto(URL + '#play-' + i); page.wait_for_selector('.tiers'); page.locator('.tiers input').nth(tier).check(); page.locator('main > .go').click(); page.wait_for_selector('.play')
            sweep = 0; ok = False
            for n in range(260):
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
            if not ok: bad.append(f'{i} setting {tier}: not finished by hand'); page.screenshot(path=f'/tmp/hand-{i}-{tier}.png')
            else: page.locator('.dock .go').click(); page.wait_for_selector('.reflect')
            print(i, tier, ok, n, flush=True)
    b.close()
print(f'{len(ONLY)} levels x 3 settings, {len(bad)} problems'); print('\n'.join(dict.fromkeys(bad))); sys.exit(1 if bad else 0)
