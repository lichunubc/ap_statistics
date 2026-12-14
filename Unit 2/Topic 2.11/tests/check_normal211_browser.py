"""Run against the rendered chapter, with an optional external base for post-deploy checks."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
from threading import Thread
from urllib.parse import quote
from playwright.sync_api import sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


root = Path(__file__).resolve().parents[3]
items = json.loads((root / 'Problem Bank/original/unit-2/topic-2-11.json').read_text(encoding='utf-8'))['items']
base = os.getenv('NORMAL211_BASE_URL', '').rstrip('/')
server = None
if not base:
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(root / 'docs')))
    Thread(target=server.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{server.server_port}'
url = base + quote('/Unit 2/Topic 2.11/topic-2-11.html')
errors = []


def check(page, javascript):
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.on('response', lambda res: errors.append(res.url) if res.status >= 400 and res.url.startswith(base) else None)
    assert page.goto(url, wait_until='networkidle', timeout=60000).ok
    assert page.locator('h1').first.inner_text().startswith('Topic 2.11 The Normal Distribution')
    box = page.locator('[data-normal211]')
    def part(name):
        return box.locator(f'[data-n211="{name}"]')
    def fits():
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2'), page.viewport_size
    fits()
    assert page.locator('main math').count() >= 30
    assert page.locator('img.normal211-reference').evaluate_all('imgs=>imgs.length===2 && imgs.every(im=>im.naturalWidth>0 && im.alt.length>15)')
    if not javascript:
        assert box.locator('.normal211-static').is_visible()
        assert not box.locator('.normal211-live').is_visible()
        assert page.locator('.original-nojs > ol > li').count() == len(items)
        page.locator('.original-nojs summary').first.click()
        assert page.locator('.original-nojs details[open] math').count() > 0
        return
    assert box.get_attribute('data-enhanced') == 'true'
    assert '0.7745' in part('result').inner_text()
    part('a').focus()
    page.keyboard.press('ArrowRight')
    assert part('a').input_value() == '488.5'
    part('reset').click()
    part('region').select_option('outside')
    assert '0.2255' in part('result').inner_text()
    assert box.locator('svg path[fill="#70c5c1"]').count() == 2
    part('region').select_option('right')
    part('a').fill('518')
    assert '0.0668' in part('result').inner_text()
    assert not part('b').is_visible()
    part('region').select_option('left')
    assert '0.9332' in part('result').inner_text()
    part('region').select_option('between')
    assert '= 0' in part('result').inner_text()
    part('a').fill('499.5')
    part('b').fill('500.5')
    assert '0.0332' in part('result').inner_text()
    part('mode').select_option('inverse')
    assert '480.26 < X < 519.74' in part('result').inner_text()
    part('region').select_option('outside')
    part('pct').fill('10')
    assert 'X < 480.26 or X > 519.74' in part('result').inner_text()
    assert '5% and 95%' in part('explain').inner_text()
    part('region').select_option('right')
    part('pct').fill('2.5')
    assert '523.52' in part('result').inner_text()
    box.locator('summary').click()
    part('mean').fill('506')
    part('sd').fill('8')
    assert '521.68' in part('result').inner_text()
    fits()
    practice = page.locator('.original-practice')
    practice.locator('.original-question-title').wait_for(timeout=15000)
    assert practice.locator('input:checked').count() == 0
    practice.locator('[data-action=check]').click()
    assert 'Choose an answer' in practice.inner_text()
    practice.locator('input[value=B]').check()
    practice.locator('[data-action=check]').click()
    assert 'Correct' in practice.locator('.original-feedback').inner_text()
    practice.locator('[data-action=solution]').click()
    assert practice.locator('.original-solution math').count() > 0
    page.evaluate('window.dispatchEvent(new Event("beforeprint"))')
    page.emulate_media(media='print')
    assert box.locator('.normal211-static').is_visible()
    assert not box.locator('.normal211-live').is_visible()
    assert practice.locator('.original-print-question').count() == len(items)
    page.emulate_media(media='screen')
    page.evaluate('window.dispatchEvent(new Event("afterprint"))')
    assert practice.locator('.original-print-question').count() == 0
    assert '521.68' in part('result').inner_text()
    assert practice.locator('input:checked').count() == 1
    practice.locator('[data-action=next]').click()
    assert practice.locator('input:checked').count() == 0
    assert not practice.locator('.original-solution').is_visible()
    part('reset').click()
    assert part('a').input_value() == '488'
    assert '0.7745' in part('result').inner_text()
    fits()


try:
    with sync_playwright() as playwright:
        opts = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {}
        browser = playwright.chromium.launch(headless=True, args=['--no-sandbox'], **opts)
        for width, javascript in [(1440, True), (768, True), (375, True), (375, False)]:
            page = browser.new_page(viewport={'width':width, 'height':900}, java_script_enabled=javascript, reduced_motion='reduce')
            check(page, javascript)
            page.close()
        browser.close()
finally:
    if server:
        server.shutdown()
        server.server_close()
assert not errors, errors
print('Topic 2.11 browser, keyboard, area, cutoff, parameter, practice, print and no-JS checks passed.')
