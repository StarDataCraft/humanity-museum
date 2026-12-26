"""Recording, photographs, reload, backup into a fresh browser, and opening without a network. Uses a simulated microphone."""
import sys, json, tempfile, os
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'])
    c = b.new_context(viewport={'width': 390, 'height': 844}, permissions=['microphone']); g = c.new_page()
    g.goto(URL); g.click('.go'); g.goto(URL + '#life'); g.locator('main > .go').click(); g.goto(URL + '#write')
    g.locator('.form .act').first.click(); g.wait_for_selector('.rec'); g.wait_for_timeout(2300); g.click('.rec'); g.wait_for_selector('.attached audio')
    g.set_input_files('input[type=file]', 'public/icon-512.png'); g.wait_for_selector('.attached img'); g.fill('#mem-text', 'A voice and a picture.'); g.locator('.form .go').click(); g.wait_for_selector('.ownwords')
    g.reload(); g.wait_for_selector('.page audio'); g.wait_for_function("() => document.querySelector('audio').readyState > 0"); g.wait_for_selector('.page img'); print('recording and photograph survive a reload')
    g.goto(URL + '#album'); g.wait_for_selector('.leaf')
    with g.expect_download() as d: g.locator('.strip .act').nth(1).click()
    f = tempfile.mktemp('.json'); d.value.save_as(f); m = json.load(open(f))['memories'][0]
    import base64; photo = base64.b64decode(m['photoData'].split(',')[1]); assert photo == open('public/icon-512.png', 'rb').read(); print('photograph is unchanged, byte for byte;', m['audioData'][:30])
    with g.expect_download() as d: g.locator('.strip .act').nth(0).click()
    k = tempfile.mktemp('.html'); d.value.save_as(k); q = c.new_page(); q.goto('file://' + k); assert q.locator('audio').count() == 1 and q.locator('img').count() == 1; print('the book opens by itself'); q.close()
    c2 = b.new_context(); h = c2.new_page(); h.goto(URL); h.click('.go'); h.goto(URL + '#album'); h.set_input_files('input[type=file]', f); h.wait_for_selector('.leaf'); print('backup opens in a fresh browser')
    g.wait_for_timeout(800); c.set_offline(True); g.goto(URL + '#play-arch'); g.reload(); g.wait_for_selector('.tiers'); print('opens without a network')
    c3 = b.new_context(permissions=[]); r = c3.new_page(); r.add_init_script("navigator.mediaDevices.getUserMedia = () => Promise.reject(new Error('blocked'))"); r.goto(URL); r.click('.go'); r.goto(URL + '#write'); r.locator('.form .act').first.click(); r.wait_for_selector('.alert'); print('a blocked microphone is explained')
    b.close()
