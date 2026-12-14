"""Exercise the rendered builder, sampling and randomization under HTTP."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from itertools import combinations
from collections import Counter
from pathlib import Path
from threading import Thread
from urllib.parse import quote
import json
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[3]
remote = os.environ.get('SAMPLING212_BASE_URL', '').rstrip('/')
bank = json.loads((root / 'Problem Bank/original/unit-2/topic-2-12.json').read_text(encoding='utf-8'))
server = None
if remote:
    base = remote
else:
    class Quiet(SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(root / 'docs')))
    Thread(target=server.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:' + str(server.server_port)
url = base + quote('/Unit 2/Topic 2.12/topic-2-12.html', safe='/')
errors = []
def histogram(box):
    return [int(x.replace(',', '')) for x in box.locator('details tbody tr td:first-of-type').all_text_contents()]

def check(page, width):
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    assert page.goto(url, wait_until='domcontentloaded').ok
    page.locator('[data-sampling212="build"][data-enhanced=true]').wait_for(timeout=15000)
    assert page.locator('h1').first.inner_text().startswith('Topic 2.12 Sampling Distributions')
    assert page.locator('main math').count() > 10
    theorem = page.locator('#theorem212')
    assert not theorem.evaluate('(e) => e.open')
    theorem.locator('summary').focus()
    page.keyboard.press('Enter')
    assert theorem.evaluate('(e) => e.open') and 'central limit theorem' in theorem.inner_text().lower()
    page.keyboard.press('Enter')
    assert not theorem.evaluate('(e) => e.open')
    build = page.locator('[data-sampling212="build"]')
    compare = page.locator('[data-sampling212="compare"]')
    shuffle = page.locator('[data-sampling212="shuffle"]')
    build.locator('[data-rows="1"]').focus()
    page.keyboard.press('Enter')
    raw = [int(x) for x in build.locator('[data-raw]').inner_text().split('•')[1].split(',')]
    assert len(raw) == 5 and min(raw) >= 1 and max(raw) <= 12
    assert [float(x) for x in build.locator('[data-results] > table tbody td').all_text_contents()] == [sum(raw)/5, sorted(raw)[2]]
    build.locator('[data-rows="1000"]').click()
    before = build.locator('[data-results] > table tbody').inner_text()
    assert sum(histogram(build)) == 1001
    build.locator('[data-column]').select_option('median')
    assert before == build.locator('[data-results] > table tbody').inner_text()
    assert sum(histogram(build)) == 1001
    build.locator('[data-size]').select_option('20')
    assert not build.locator('[data-results]').is_visible()
    build.locator('[data-rows="1"]').click()
    raw = [int(x) for x in build.locator('[data-raw]').inner_text().split('•')[1].split(',')]
    assert len(raw) == 20 and raw == sorted(raw)
    assert float(build.locator('.s212-selected').inner_text()) == sum(raw[9:11])/2
    build.locator('[data-reset]').click()
    assert build.locator('[data-size]').input_value() == '5' and not build.locator('[data-results]').is_visible()

    for model in ['skew','flat','normal','peaks']:
        compare.locator('[data-model]').select_option(model)
        compare.locator('[data-run]').click()
        assert compare.locator('.s212-panel').count() == 3
        assert compare.locator(".s212-chart span").evaluate_all("nodes => nodes.every(n => n.clientHeight <= 1.5 * parseFloat(getComputedStyle(n).fontSize))")
        for panel in compare.locator('.s212-panel').all():
            assert sum(histogram(panel)) == 2000
        tables = histogram(compare)
        compare.locator('[data-overlay]').check()
        assert compare.locator('.s212-curve').count() == 3 and histogram(compare) == tables
        compare.locator('[data-overlay]').uncheck()
        assert not compare.locator('.s212-curve').count()
    compare.locator('[data-size]').select_option('100')
    assert not compare.locator('.s212-panel').count()
    compare.locator('[data-runs]').select_option('10000')
    compare.locator('[data-run]').click()
    assert sum(histogram(compare)) == 30000
    assert 'NaN' not in compare.inner_html()
    compare.locator('[data-reset]').click()
    assert not compare.locator('.s212-panel').count() and compare.locator('[data-model]').input_value() == 'skew'

    shuffle.locator('[data-draw="1000"]').click()
    assert sum(histogram(shuffle)) == 1000
    shuffle.locator('[data-exact]').click()
    exact = Counter((2*sum(a)-36)/4 for a in combinations(range(1,9),4))
    assert histogram(shuffle) == [exact[d/2] for d in range(-8,9)]
    assert '1 of 70' in shuffle.locator('[data-status]').inner_text()
    shuffle.locator('summary').click()
    assert not page.evaluate('document.documentElement.scrollWidth > innerWidth + 2'), width
    shuffle.locator('[data-draw="1"]').click()
    assert sum(histogram(shuffle)) == 1
    shuffle.locator('[data-reset]').click()
    assert not shuffle.locator('.s212-panel').count()

    practice = page.locator('.original-practice')
    practice.locator('.original-question-title').wait_for(timeout=15000)
    assert not practice.locator('input:checked').count()
    practice.locator('input[value=C]').check()
    practice.locator('[data-action=check]').click()
    assert 'Correct' in practice.locator('.original-feedback').inner_text()
    practice.locator('[data-action=next]').click()
    assert not practice.locator('input:checked').count()
    practice.locator('[data-action=solution]').click()
    assert practice.locator('.original-solution math').count() > 0
    page.emulate_media(media='print')
    page.evaluate('window.dispatchEvent(new Event("beforeprint"))')
    assert theorem.evaluate('(e) => e.open')
    assert practice.locator('.original-print-question').count() == len(bank['items'])
    assert page.locator('.s212-live:visible').count() == 0 and page.locator('.s212-static:visible').count() == 3
    page.evaluate('window.dispatchEvent(new Event("afterprint"))')
    page.emulate_media(media='screen')
    assert not theorem.evaluate('(e) => e.open')
    assert practice.locator('.original-print-question').count() == 0
    assert page.locator('.s212-live:visible').count() == 3 and not page.locator('.s212-static:visible').count()

try:
    with sync_playwright() as pw:
        kwargs = {'executable_path':os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}
        browser = pw.chromium.launch(headless=True, args=['--no-sandbox'], **kwargs)
        for width in (1440,768,390):
            page = browser.new_page(viewport={'width':width,'height':900}, reduced_motion='reduce')
            page.set_default_timeout(8000)
            check(page, width)
            page.close()
        page = browser.new_page(java_script_enabled=False, viewport={'width':390,'height':900})
        assert page.goto(url,wait_until='domcontentloaded').ok
        assert page.locator('.s212-static:visible').count() == 3
        assert not page.locator('.s212-live:visible').count()
        assert page.locator('.original-nojs > ol > li').count() == len(bank['items'])
        assert not page.evaluate('document.documentElement.scrollWidth > innerWidth+2')
        browser.close()
finally:
    if server:
        server.shutdown()
        server.server_close()
assert not errors, errors
print('Topic 2.12 browser checks passed for three labs, keyboard, mobile, practice, print and no-JS.')
