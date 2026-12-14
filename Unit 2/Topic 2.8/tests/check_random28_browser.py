"""Exercise both labs, print restoration, practice and offline alternatives."""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from urllib.parse import quote
import json
import os
from playwright.sync_api import sync_playwright

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

root = Path(__file__).resolve().parents[3]
base = os.environ.get('RANDOM28_BASE_URL', '').rstrip('/')
server = None
if not base:
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(root / 'docs')))
    Thread(target=server.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{server.server_port}'
url = base + quote('/Unit 2/Topic 2.8/topic-2-8.html')
bank = json.loads((root / 'Problem Bank/original/unit-2/topic-2-8.json').read_text(encoding='utf-8'))
n = len(bank['items'])
errors = []

def check_width(page):
    assert not page.evaluate('document.documentElement.scrollWidth > innerWidth + 2')
    assert page.locator('.random28').evaluate_all('(labs) => labs.every(l => l.scrollWidth <= l.clientWidth + 2)')

try:
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),
                                              headless=True, args=['--no-sandbox'])
        for width in [1440, 768, 390]:
            page = browser.new_page(viewport={'width': width, 'height': 900}, reduced_motion='reduce')
            page.on('pageerror', lambda err: errors.append(str(err)))
            page.on('response', lambda r: errors.append(r.url) if r.status >= 400 and r.url.startswith(base) else None)
            assert page.goto(url, wait_until='domcontentloaded').ok
            coins = page.locator('[data-random28=coins]')
            days = page.locator('[data-random28=days]')
            coins.locator('[data-add="1"]').wait_for(timeout=12000)
            assert page.locator('main math').count() > 30
            assert page.locator('main merror').count() == 0
            check_width(page)
            assert '0 trials' in coins.locator('[data-trials]').inner_text()
            # Force HTH on the first trial to verify the mapping and denominator.
            coins.locator('[data-add="1"]').evaluate("""button => {
                const rng = Math.random;
                const sample = [0.1, 0.9, 0.2];
                try {
                    Math.random = () => sample.shift();
                    button.click();
                } finally { Math.random = rng; }
            }""")
            assert 'HTH gives 2 heads' in coins.locator('[data-trials]').inner_text()
            assert coins.locator('tbody tr td:nth-child(2)').all_inner_texts() == ['0','0','1','0']
            coins.locator('[data-add="1000"]').press('Enter')
            assert sum(map(int, coins.locator('tbody tr td:nth-child(2)').all_inner_texts())) == 1001
            assert '1001 trials' in coins.locator('[data-trials]').inner_text()
            heights = days.locator('.r28-day-bar').evaluate_all(
                '(bars) => bars.map(bar => bar.getBoundingClientRect().height)')
            assert len(heights) == 8 and min(heights) > 10
            assert abs(heights[3] / heights[0] - 19 / 8) < 0.02
            days.locator('[data-right]').focus()
            page.keyboard.press('Space')
            days.locator('[data-shade]').press('Enter')
            result = days.locator('[data-interval]')
            assert '0.49' in result.inner_text()
            assert days.locator('.r28-selected').all_inner_texts() == ['.19','.17','.13']
            assert days.locator('.r28-endpoint').all_inner_texts() == ['.33','.82']
            panel = page.locator('.original-practice')
            panel.locator('.original-question-title').wait_for(timeout=12000)
            assert panel.locator('.original-question-title').inner_text() == f'Question 1 of {n}'
            assert not panel.locator('input:checked').count()
            panel.locator('input[value="C"]').check()
            panel.locator('[data-action=check]').click()
            assert 'Correct' in panel.locator('.original-feedback').inner_text()
            panel.locator('[data-action=solution]').click()
            assert panel.locator('.original-solution math').count() >= 1
            page.evaluate('dispatchEvent(new Event("beforeprint"))')
            page.emulate_media(media='print')
            assert panel.locator('.original-print-question').count() == n
            assert coins.locator('.r28-paper').is_visible() and not result.is_visible()
            page.emulate_media(media='screen')
            page.evaluate('dispatchEvent(new Event("afterprint"))')
            assert panel.locator('.original-print-question').count() == 0
            assert '1001 trials' in coins.locator('[data-trials]').inner_text()
            assert result.is_visible() and '0.49' in result.inner_text()
            days.locator('[data-left]').check()
            assert days.locator('.r28-selected').count() == 0
            days.locator('[data-shade]').click()
            assert '0.63' in result.inner_text()
            days.locator('[data-high]').select_option(label='2')
            days.locator('[data-shade]').click()
            assert '0.14' in result.inner_text()
            days.locator('[data-right]').uncheck()
            days.locator('[data-shade]').click()
            assert 'No whole' in result.inner_text()
            days.locator('[data-high]').select_option(label='1')
            days.locator('[data-shade]').click()
            assert 'must be' in result.inner_text()
            days.locator('[data-reset]').click()
            coins.locator('[data-reset]').click()
            assert not days.locator(':checked[type=checkbox], .r28-selected, .r28-endpoint').count()
            assert '0 trials' in coins.locator('[data-trials]').inner_text()
            check_width(page)
            if width == 1440:
                # Check all 36 ordered endpoint pairs, including equal ends,
                # under each of the four inclusion conventions.
                mismatches = days.evaluate("""root => {
                    const get = key => root.querySelector('[data-' + key + ']');
                    const mass = [8, 11, 14, 19, 17, 13, 10, 8];
                    const errors = [];
                    for (let a = 0; a < 8; a++) for (let b = a; b < 8; b++) {
                        for (const left of [false, true]) for (const right of [false, true]) {
                            get('low').value = String(a);
                            get('high').value = String(b);
                            get('left').checked = left;
                            get('right').checked = right;
                            get('shade').click();
                            const included = (_, i) => (i > a || i === a && left)
                                && (i < b || i === b && right);
                            const total = mass.filter(included).reduce((sum, p) => sum + p, 0);
                            const result = get('interval').textContent;
                            const expected = total
                                ? 'probability ' + (total / 100).toFixed(2) + '.'
                                : 'probability is 0.';
                            if (!result.includes(expected)) errors.push([a, b, left, right, result]);
                        }
                    }
                    return errors;
                }""")
                assert not mismatches, mismatches
            page.close()
        page = browser.new_page(java_script_enabled=False, viewport={'width':390,'height':850})
        assert page.goto(url, wait_until='domcontentloaded').ok
        assert page.locator('.r28-paper').is_visible()
        assert page.locator('[data-pmf] td').count() == 8
        assert page.locator('.r28-day-bar').first.is_visible()
        assert page.locator('.original-nojs > ol > li').count() == n
        check_width(page)
        browser.close()
finally:
    if server:
        server.shutdown()
        server.server_close()
assert not errors, errors
print('Topic 2.8 coin trial, interval shading, responsive layout, keyboard, practice, print and no-JS checks passed.')
