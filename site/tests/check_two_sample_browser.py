"""Exercise Topics 3.9 and 3.10 in the rendered Quarto book."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from math import sqrt
import os
from pathlib import Path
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
topics = [t for t in json.loads((ROOT/'project/topic-status.json').read_text())['topics']
          if t['id'] in ('3.9', '3.10')]
assert [t['id'] for t in topics] == ['3.9', '3.10']
paths = [Path(t['chapter']).with_suffix('.html').as_posix() for t in topics]
search = {unquote(r['href']).split('#')[0] for r in json.loads((DOCS/'search.json').read_text())}
landing = BeautifulSoup((DOCS/'Unit 3/unit-3.html').read_text(encoding='utf-8'), 'html.parser')


def destinations(doc, path, selector):
    return {unquote(urlsplit(urljoin(path, a['href'])).path) for a in doc.select(selector)}


for i, (topic, path) in enumerate(zip(topics, paths)):
    assert path in search and path in destinations(landing, 'Unit 3/unit-3.html', 'main a[href]'), path
    doc = BeautifulSoup((DOCS/path).read_text(encoding='utf-8'), 'html.parser')
    assert doc.h1.get_text(' ', strip=True) == 'Topic ' + topic['id'] + ' ' + topic['title']
    assert paths[1-i] in destinations(doc, path, 'a.pagination-link[href]')
    assert set(paths) <= destinations(doc, path, 'a.sidebar-link[href]')
    assert not doc.select('merror') and len(doc.select('main math annotation')) > 40
    assert len(doc.select('.original-nojs > ol > li')) == 9
    assert len(doc.find_all('article', attrs={'data-practice-id': True})) == 9
    obj = json.loads((ROOT/topic['directory']/'objectives.json').read_text())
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


def numbers(box, key):
    # Keep unary minus signs from MathML and ignore the duplicate TeX annotation.
    return box.locator(f'[data-{key}] mn').evaluate_all("""nodes => nodes.map(n => {
        const sign = n.previousElementSibling?.textContent.trim();
        return (sign==='−'||sign==='-' ? '-' : '')+n.textContent.replace('−','-').replaceAll(',','');
    })""")


def difference(page, width):
    box = page.locator('[data-lab=difference]')
    theory = box.locator('[data-theory]')
    plot = box.locator('[data-plot]')
    swap = box.locator('[data-swap]')
    fields = [box.locator(f'[data-{key}]') for key in ('n1', 'n2', 'p1', 'p2')]

    def defaults():
        assert [field.input_value() for field in fields] == ['200', '150', '0.20', '0.12']
        assert not theory.is_visible() and swap.get_attribute('aria-pressed') == 'false'
        assert not plot.locator('rect.u3-bar').count()

    def check_model(reverse=False):
        n1, n2, p1, p2 = [float(field.input_value()) for field in fields]
        mean = p2-p1 if reverse else p1-p2
        sd = sqrt(p1*(1-p1)/n1 + p2*(1-p2)/n2)
        assert numbers(box, 'mu')[-1] == f'{mean:.2f}'
        assert numbers(box, 'sd')[-1] == f'{sd:.4f}'
        expected = [round(v, 8) for v in (n1*p1, n1*(1-p1), n2*p2, n2*(1-p2))]
        assert list(map(float, numbers(box, 'counts'))) == expected
        passing = min(expected) >= 10
        assert box.locator('[data-counts]').get_attribute('data-pass') == str(passing).lower()
        return passing

    defaults()
    # Feed just one draw to the actual sampler to reproduce the next lesson's audit.
    box.locator('[data-add="1"]').evaluate("""button => {
        const original = Math.random;
        let i = 0;
        try {
            Math.random = () => {const j=i++; return j<42 || (200<=j && j<218) ? 0 : 0.99};
            button.click();
        } finally { Math.random = original; }
    }""")
    assert numbers(box, 'x1') == ['42', '200', '0.2100']
    assert numbers(box, 'x2') == ['18', '150', '0.1200']
    assert numbers(box, 'difference')[-1] == '0.0900'
    assert not plot.locator('.u3-curve').count()
    box.locator('[data-model]').press('Enter')
    assert theory.is_visible() and check_model()
    swap.click()
    assert swap.get_attribute('aria-pressed') == 'true' and check_model(reverse=True)
    assert numbers(box, 'difference')[-1] == '-0.0900'
    swap.click()
    assert numbers(box, 'difference')[-1] == '0.0900'
    box.locator('[data-add="2000"]').click()
    assert '2001' in numbers(box, 'status') and plot.locator('rect.u3-bar').count()
    assert plot.locator('.u3-curve').count() == 1
    def frequencies():
        return plot.locator('tbody tr').evaluate_all(
            """rows=>rows.map(row=>Number(row.cells[1].querySelector('mn').textContent))""")

    original = frequencies()
    assert sum(original) == 2001
    swap.click()
    assert frequencies() == original[::-1]
    swap.click()
    snapshot(box, 'difference39', width)
    check_layout(page, width)
    # Ten equally spaced differences from -0.025 through 0.020 should give
    # two pairs per 0.01 bin, including the bin centred on zero.
    if width == 390:
        for field, value in zip(fields, ('200', '200', '0.50', '0.50')):
            field.select_option(value)
        box.locator('[data-add="1"]').evaluate("""button => {
            const original = Math.random;
            try {
                for (let delta=-5; delta<5; delta++) {
                    let i=0;
                    Math.random = () => {
                        const j=i++;
                        return j < 100+delta || (200<=j && j<300) ? 0 : 0.99;
                    };
                    button.click();
                }
            } finally { Math.random = original; }
        }""")
        bins = frequencies()
        centre = len(bins)//2
        assert bins[centre-2:centre+3] == [2]*5 and sum(bins) == 10, bins
        box.locator('[data-reset]').click()
        box.locator('[data-model]').click()
    # Small expected successes, small expected failures, and exactly ten.
    for index, value in [(1, '50'), (3, '0.95'), (1, '200'), (2, '0.05'), (0, '100')]:
        fields[index].select_option(value)
        assert not plot.locator('rect.u3-bar').count()
        passing = check_model()
        box.locator('[data-add="1"]').click()
        assert bool(plot.locator('.u3-curve').count()) == passing, (index, value)
    check_layout(page, width)
    box.locator('[data-reset]').click()
    defaults()


def interval(page, width):
    box = page.locator('[data-lab=twointerval]')
    design = box.locator('[data-design]')
    level = box.locator('[data-level]')
    checks = box.locator('[data-checks]')
    result = box.locator('[data-result]')
    swap = box.locator('[data-swap]')

    def defaults():
        assert design.input_value() == 'audit' and level.input_value() == '95'
        assert swap.get_attribute('aria-pressed') == 'false'
        assert not result.is_visible() and not checks.is_visible()
        assert not box.locator('[data-range]').is_visible()

    def verify(multiplier, confidence, reverse=False):
        assert checks.is_visible() and checks.get_attribute('data-pass') == 'true'
        assert result.is_visible() and swap.get_attribute('aria-pressed') == str(reverse).lower()
        estimate = (-1 if reverse else 1) * (42/200 - 18/150)
        se = sqrt((.21*.79/200 + .12*.88/150)/multiplier)
        margin = {90: 1.645, 95: 1.96, 99: 2.576}[confidence] * se
        assert numbers(box, 'estimate')[-1] == f'{estimate:.2f}'
        assert numbers(box, 'se')[-1] == f'{se:.5f}'
        assert numbers(box, 'margin')[-1] == f'{margin:.5f}'
        assert numbers(box, 'ends')[-2:] == [f'{estimate-margin:.4f}', f'{estimate+margin:.4f}']
        # Check the actual pixels as well as the numbers on the fixed [-.20, .20] scale.
        scale = box.locator('.i310-scale').bounding_box()
        span = box.locator('[data-range]').bounding_box()
        dot = box.locator('[data-dot]').bounding_box()
        centre = scale['x'] + (.20+estimate)/.40 * scale['width']
        half = margin/.40 * scale['width']
        assert abs(dot['x'] + dot['width']/2 - centre) < 2
        assert abs(span['x'] - (centre-half)) < 2
        assert abs(span['x'] + span['width'] - (centre+half)) < 2

    defaults()
    box.locator('[data-build]').press('Enter')
    verify(1, 95)
    for confidence in (90, 99, 95):
        level.select_option(str(confidence))
        verify(1, confidence)
        swap.click()
        verify(1, confidence, reverse=True)
        swap.click()
    snapshot(box, 'interval310', width)
    check_layout(page, width)
    design.select_option('double')
    verify(2, 95)
    for stop, scenario in enumerate(('voluntary', 'fraction', 'sparse')):
        design.select_option(scenario)
        assert checks.is_visible() and checks.get_attribute('data-pass') == 'false', scenario
        flags = checks.locator('.u3-check').evaluate_all("els => els.map(e => e.dataset.pass === 'true')")
        assert flags == [i != stop for i in range(3)], (scenario, flags)
        assert not result.is_visible() and not box.locator('[data-range]').is_visible(), scenario
        check_layout(page, width)
    design.select_option('audit')
    verify(1, 95)
    box.locator('[data-reset]').click()
    defaults()


def practice(page, topic):
    host = page.locator(f'[data-original-practice="{topic}"]')
    title = host.locator('.original-question-title')
    title.wait_for()
    assert title.inner_text() == 'Question 1 of 9'
    bank = ROOT/f"Problem Bank/original/unit-3/topic-{topic.replace('.', '-')}.json"
    first = json.loads(bank.read_text())['items'][0]
    host.locator(f'input[value="{first["answer"]}"]').check()
    host.locator('[data-action=check]').press('Enter')
    assert host.locator('.original-feedback').inner_text().startswith('Correct.')
    host.locator('[data-action=solution]').press('Enter')
    assert host.locator('.original-solution').is_visible()
    assert host.locator('.original-solution math').count()
    host.locator('[data-action=next]').press('Enter')
    assert title.inner_text() == 'Question 2 of 9'
    assert not host.locator('.original-solution').is_visible()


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
            page.on('response', lambda r: failures.append((r.status, r.url)) if r.status >= 400 else None)
            for topic, url, activity in zip(topics, urls, (difference, interval)):
                assert page.goto(url).ok
                page.locator('.u3lab[data-ready]').wait_for()
                activity(page, width)
                practice(page, topic['id'])
                check_layout(page, width)
                page.emulate_media(media='print')
                page.locator('.u3-paper').wait_for()
                assert not page.locator('.u3-live').is_visible()
                page.emulate_media(media='screen')
                page.locator('.u3-live').wait_for()
            page.close()
            print(ENGINE, 'two-sample distributions and intervals passed at', width, height, flush=True)
        assert not failures, failures
        plain = browser.new_page(java_script_enabled=False, viewport=dict(width=390, height=844))
        for url in urls:
            assert plain.goto(url).ok
            plain.locator('.u3-paper').wait_for()
            assert not plain.locator('.u3-live').is_visible()
            assert plain.locator('.original-nojs > ol > li').count() == 9
        browser.close()
finally:
    server.shutdown()
    server.server_close()
