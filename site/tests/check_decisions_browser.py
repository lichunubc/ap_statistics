"""Check the 3.7 decision and 3.8 error and power activities in the rendered book."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from math import sqrt
import os
from pathlib import Path
from statistics import NormalDist
from threading import Thread
from urllib.parse import quote, unquote, urljoin, urlsplit

from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
DOCS = ROOT / 'docs'
QA = ROOT / 'qa'
QA.mkdir(exist_ok=True)
ENGINE = os.getenv('STATS_TEST_BROWSER', 'chromium')
assert ENGINE in ('chromium', 'webkit', 'firefox')
NORMAL = NormalDist()
topics = [t for t in json.loads((ROOT/'project/topic-status.json').read_text())['topics']
          if t['id'] in ('3.7', '3.8')]
assert [t['id'] for t in topics] == ['3.7', '3.8']
paths = [Path(t['chapter']).with_suffix('.html').as_posix() for t in topics]
search = {unquote(r['href']).split('#')[0] for r in json.loads((DOCS/'search.json').read_text())}
landing = BeautifulSoup((DOCS/'Unit 3/unit-3.html').read_text(encoding='utf-8'), 'html.parser')


def destinations(doc, path, selector):
    return {unquote(urlsplit(urljoin(path, a['href'])).path) for a in doc.select(selector)}


for i, (t, path) in enumerate(zip(topics, paths)):
    assert path in search, path
    assert path in destinations(landing, 'Unit 3/unit-3.html', 'main a[href]'), path
    doc = BeautifulSoup((DOCS/path).read_text(encoding='utf-8'), 'html.parser')
    assert doc.h1.get_text(' ', strip=True) == 'Topic ' + t['id'] + ' ' + t['title']
    assert paths[1-i] in destinations(doc, path, 'a.pagination-link[href]')
    assert not doc.select('merror') and len(doc.select('main math annotation')) > 40
    assert len(doc.select('.original-nojs > ol > li')) == 9
    obj = json.loads((ROOT/t['directory']/'objectives.json').read_text())
    assert all(doc.select_one(c['section']) for c in obj['coverage'])


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check_layout(page, width):
    assert page.evaluate('document.documentElement.scrollWidth') <= width + 2, (page.url, width)
    assert not page.locator('merror').count()
    assert not page.locator('main').evaluate("el => /NaN|Infinity|undefined/.test(el.innerText)")
    assert page.locator('.u3-live :is(select,button,input):visible').evaluate_all(
        '(els,w) => els.every(el => {const b=el.getBoundingClientRect();return b.x>=-1 && b.right<=w+1})', width)


def snapshot(box, label, width):
    if width in (390, 1440):
        box.screenshot(path=QA/f'{label}-{width}-{ENGINE}.png')


def decisions(page, width):
    box = page.locator('[data-lab=test]')
    count = box.locator('[data-k]')
    tail = box.locator('[data-tail]')
    level = box.locator('[data-level]')
    result = box.locator('[data-result]')

    def verify(k, side, alpha):
        assert count.input_value() == str(k)
        assert tail.input_value() == side and float(level.input_value()) == alpha
        z = (k/200 - .20) / sqrt(.20*.80 / 200)
        p = {'less': NORMAL.cdf(z), 'greater': NORMAL.cdf(-z),
             'both': 2*NORMAL.cdf(-abs(z))}[side]
        for field, value in [('stat', abs(z)), ('pvalue', p)]:
            numbers = box.locator(f'[data-{field}] mn').all_text_contents()
            assert f'{value:.4f}' in numbers, (k, side, field, numbers)
        reject = box.locator('[data-decision]').get_attribute('data-reject')
        assert reject == str(p <= alpha).lower(), (k, side, alpha, p)
        areas = box.locator('[data-plot] svg path.t37-area')
        assert areas.count() == (2 if side == 'both' else 1)

    assert not result.is_visible()
    box.locator('[data-run]').press('Enter')
    assert result.is_visible()
    verify(36, 'less', .05)
    count.fill('30')
    verify(30, 'less', .05)
    level.select_option('0.01')
    verify(30, 'less', .01)
    level.select_option('0.05')
    tail.select_option('both')
    verify(30, 'both', .05)
    snapshot(box, 'decision37', width)
    check_layout(page, width)
    tail.select_option('greater')
    verify(30, 'greater', .05)
    count.fill('50')
    verify(50, 'greater', .05)
    level.select_option('0.10')
    tail.select_option('both')
    verify(50, 'both', .10)
    box.locator('[data-reset]').click()
    assert not result.is_visible()
    assert [c.input_value() for c in (count, tail, level)] == ['36', 'less', '0.05']


def errors(page, width):
    box = page.locator('[data-lab=errors]')
    feedback = box.locator('[data-feedback]')
    for truth, action, expected in [('null', 'reject', 'Type I error'),
                                    ('alternative', 'reject', 'Correct decision'),
                                    ('alternative', 'retain', 'Type II error'),
                                    ('null', 'retain', 'Correct decision')]:
        box.locator('[data-truth]').select_option(truth)
        box.locator(f'[data-action={action}]').click()
        box.locator('[data-reveal]').click()
        assert expected in feedback.inner_text(), (truth, action, feedback.inner_text())
        if expected == 'Type II error':
            snapshot(box, 'errors38', width)
    check_layout(page, width)


def power(page, width):
    box = page.locator('[data-lab=power]')
    level = box.locator('[data-level]')
    size = box.locator('[data-n]')
    rate = box.locator('[data-rate]')
    results = box.locator('[data-results]')
    saved = box.locator('[data-saved]')

    def verify(n, p, alpha):
        assert int(size.input_value()) == n
        assert float(rate.input_value()) == p and float(level.input_value()) == alpha
        cutoff = .20 + NORMAL.inv_cdf(alpha) * sqrt(.20*.80/n)
        # Under the specific alternative the sampling distribution has its own SD.
        power_at_p = NormalDist(p, sqrt(p*(1-p)/n)).cdf(cutoff)
        for key, value in [('power', power_at_p), ('beta', 1-power_at_p)]:
            shown = results.locator(f'[data-{key}] mn').last.text_content()
            assert shown == f'{value:.4f}', (n, p, alpha, key, value, shown)
        assert results.locator('svg:visible').count() == 2

    assert not results.is_visible()
    box.locator('[data-show]').click()
    assert results.is_visible()
    verify(200, .14, .05)
    box.locator('[data-pin]').click()
    assert saved.is_visible()
    level.select_option('0.01')
    verify(200, .14, .01)
    level.select_option('0.10')
    verify(200, .14, .10)
    level.select_option('0.05')
    size.select_option('400')
    verify(400, .14, .05)
    snapshot(box, 'power38', width)
    check_layout(page, width)
    rate.select_option('0.18')
    verify(400, .18, .05)
    size.select_option('800')
    verify(800, .18, .05)
    size.select_option('100')
    rate.select_option('0.12')
    verify(100, .12, .05)
    box.locator('[data-reset]').click()
    assert not results.is_visible()


server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(DOCS)))
Thread(target=server.serve_forever, daemon=True).start()
urls = [f'http://127.0.0.1:{server.server_port}/'+quote(p) for p in paths]
try:
    with sync_playwright() as api:
        browser = getattr(api, ENGINE).launch(executable_path=os.getenv(ENGINE.upper()+'_PATH'),
                                               args=['--no-sandbox'] if ENGINE == 'chromium' else [])
        failures = []
        for width, height in [(390, 844), (1440, 1000), (768, 1024), (844, 390), (320, 700)]:
            page = browser.new_page(viewport=dict(width=width, height=height), has_touch=width<1000,
                                    is_mobile=width<1000 and ENGINE != 'firefox', reduced_motion='reduce')
            page.set_default_timeout(9000)
            page.on('pageerror', lambda e: failures.append(str(e)))
            for i, url in enumerate(urls):
                assert page.goto(url).ok
                page.locator('.u3lab[data-ready]').last.wait_for()
                assert page.locator('.u3lab[data-ready]').count() == i+1
                if i == 0:
                    decisions(page, width)
                else:
                    errors(page, width)
                    power(page, width)
                page.emulate_media(media='print')
                assert page.locator('.u3-paper:visible').count() == i+1
                assert not page.locator('.u3-live:visible').count()
                page.emulate_media(media='screen')
                assert page.locator('.u3-live:visible').count() == i+1
            page.close()
            print(ENGINE, 'decisions, errors and power passed at', width, height, flush=True)
        assert not failures, failures
        plain = browser.new_page(java_script_enabled=False, viewport=dict(width=390, height=844))
        for i, url in enumerate(urls):
            assert plain.goto(url).ok
            assert plain.locator('.u3-paper:visible').count() == i+1
            assert not plain.locator('.u3-live:visible').count()
            assert plain.locator('.original-nojs > ol > li').count() == 9
        browser.close()
finally:
    server.shutdown()
    server.server_close()
