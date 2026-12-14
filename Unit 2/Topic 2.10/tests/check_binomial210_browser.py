"""Check rendered Topic 2.10 locally, or at BINOMIAL210_BASE_URL."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import quote
import os
import json
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[3]
bank = json.loads((root / 'Problem Bank/original/unit-2/topic-2-10.json').read_text(encoding='utf-8'))
questions = len(bank['items'])
base = os.environ.get('BINOMIAL210_BASE_URL', '').rstrip('/')
server = None
if not base:
    class Quiet(SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(root/'docs')))
    Thread(target=server.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:' + str(server.server_port)
url = base + '/' + quote('Unit 2/Topic 2.10/topic-2-10.html', safe='/')
errors = []
try:
    with sync_playwright() as pw:
        kw = {'executable_path': os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}
        browser = pw.chromium.launch(headless=True, args=['--no-sandbox'], **kw)
        for width in (1440, 768, 390, 320):
            page = browser.new_page(viewport={'width':width, 'height':900}, reduced_motion='reduce')
            page.set_default_timeout(9000)
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('response', lambda r: errors.append(r.url) if r.status >= 400 and r.url.startswith(base) else None)
            assert page.goto(url, wait_until='domcontentloaded').ok
            assert page.locator('main math').count() >= 40
            sim = page.locator('[data-b210-sim]')
            model = page.locator('[data-b210-model]')
            sim.wait_for()
            model.wait_for()
            assert 'No sets' in sim.locator('[data-result]').inner_text()
            sim.locator('[data-add="1"]').press('Enter')
            assert '5 makes.' in sim.locator('[data-last]').inner_text()
            sim.locator('[data-reset]').click()
            sim.locator('[data-add="100"]').press('Space')
            assert '28 of 100' in sim.locator('[data-result]').inner_text()
            assert sim.locator('.b210-mark').count() == 0
            sim.locator('[data-compare]').check()
            assert sim.locator('.b210-mark').count() == 6
            assert '0.30870' in sim.locator('[data-result]').inner_text()
            sim.locator('summary').click()
            assert [int(x) for x in sim.locator('tbody tr td:first-of-type').all_text_contents()] == [0,4,8,28,37,23]
            sim.locator('[data-reset]').click()
            assert not sim.locator('[data-compare]').is_checked()
            sim.locator('[data-add="10000"]').click()
            assert '3029 of 10000' in sim.locator('[data-result]').inner_text()
            for mode, probability, bars in (('ge','.83692',3), ('gt','.52822',2), ('le','.47178',4),
                                            ('lt','.16308',3), ('eq','.30870',1)):
                model.locator('[data-event]').select_option(mode)
                assert probability in model.locator('[data-result]').inner_text()
                assert model.locator('.b210-in').count() == bars
            model.locator('[data-event]').select_option('range')
            model.locator('[data-k]').select_option('2')
            assert '0.80115' in model.locator('[data-result]').inner_text()
            assert 'D.cdf(4)-D.cdf(1)' in model.locator('[data-desmos]').inner_text()
            model.locator('[data-n]').select_option('1')
            model.locator('[data-p]').select_option('0')
            assert 'Probability 0.00000' in model.locator('[data-result]').inner_text()
            model.locator('[data-p]').select_option('1')
            assert 'Probability 1.00000' in model.locator('[data-result]').inner_text()
            model.locator('[data-event]').select_option('gt')
            assert 'Included counts: none' in model.locator('[data-result]').inner_text()
            model.locator('[data-n]').select_option('20')
            model.locator('[data-p]').select_option('0.1')
            model.locator('[data-event]').select_option('ge')
            model.locator('[data-k]').select_option('4')
            assert '0.13295' in model.locator('[data-result]').inner_text()
            model.locator('summary').click()
            assert model.locator('tbody tr').count() == 21
            assert not page.evaluate('document.documentElement.scrollWidth > innerWidth + 2'), width
            model.locator('[data-reset]').click()
            assert '0.83692' in model.locator('[data-result]').inner_text()
            practice = page.locator('.original-practice')
            practice.locator('.original-question-title').wait_for()
            assert practice.locator('.original-question-title').inner_text() == f'Question 1 of {questions}'
            assert practice.locator('input:checked').count() == 0
            practice.locator('input[value="B"]').check()
            practice.locator('[data-action=check]').click()
            assert 'Correct' in practice.locator('.original-feedback').inner_text()
            practice.locator('[data-action=solution]').click()
            assert practice.locator('.original-solution math').count() >= 1
            practice.locator('[data-action=next]').click()
            assert practice.locator('input:checked').count() == 0
            assert practice.locator('.original-solution').is_hidden()
            page.emulate_media(media='print')
            page.evaluate('window.dispatchEvent(new Event("beforeprint"))')
            assert sim.is_hidden() and model.is_hidden()
            assert practice.locator('.original-print-question').count() == questions
            page.evaluate('window.dispatchEvent(new Event("afterprint"))')
            page.emulate_media(media='screen')
            assert '3029 of 10000' in sim.locator('[data-result]').inner_text()
            assert practice.locator('.original-print-question').count() == 0
            page.close()
        page = browser.new_page(java_script_enabled=False, viewport={'width':390, 'height':900})
        assert page.goto(url, wait_until='domcontentloaded').ok
        assert page.locator('[data-b210-sim]').is_hidden() and page.locator('[data-b210-model]').is_hidden()
        assert page.locator('.original-nojs > ol > li').count() == questions
        assert '0.30870' in page.locator('main').inner_text()
        assert not page.evaluate('document.documentElement.scrollWidth > innerWidth + 2')
        browser.close()
finally:
    if server:
        server.shutdown()
        server.server_close()
assert not errors, errors
print('Topic 2.10 keyboard, simulation, shaded events, practice, print, no-JS and widths passed.')
