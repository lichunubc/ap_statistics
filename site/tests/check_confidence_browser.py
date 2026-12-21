"""Exercise the two confidence-interval chapters in the rendered Quarto book."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from math import sqrt
import os
from pathlib import Path
from threading import Thread
from urllib.parse import quote, unquote

from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
DOCS = ROOT / 'docs'
QA = ROOT / 'qa'
QA.mkdir(exist_ok=True)
topics = [t for t in json.loads((ROOT/'project/topic-status.json').read_text())['topics']
          if t['id'] in ('3.3', '3.4')]
assert [t['id'] for t in topics] == ['3.3', '3.4']
paths = [str(Path(t['chapter']).with_suffix('.html')) for t in topics]
search = {unquote(r['href']).split('#')[0] for r in json.loads((DOCS/'search.json').read_text())}
for t, path in zip(topics, paths):
    assert path in search
    doc = BeautifulSoup((DOCS/path).read_text(encoding='utf-8'), 'html.parser')
    assert doc.h1.get_text(' ', strip=True) == 'Topic ' + t['id'] + ' ' + t['title']
    assert not doc.select('merror') and len(doc.select('main math annotation')) > 40
    assert len(doc.select('.original-nojs > ol > li')) == 9
    obj = json.loads((ROOT/t['directory']/'objectives.json').read_text())
    assert all(doc.select_one(c['section']) for c in obj['coverage'])


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check_layout(page, width):
    assert page.evaluate('document.documentElement.scrollWidth') <= width + 2
    assert not page.locator('merror').count()
    assert not page.locator('main').evaluate("el => /NaN|Infinity|undefined/.test(el.innerText)")
    assert page.locator('.u3-live :is(select,button,input):visible').evaluate_all(
        '(els,w) => els.every(el => {const b=el.getBoundingClientRect();return b.x>=-1 && b.right<=w+1})',width)


def construction(page, width):
    box = page.locator('[data-lab=interval]')
    assert not box.locator('[data-result]').is_visible()
    box.locator('[data-build]').press('Enter')
    assert box.locator('[data-ends] mn').all_text_contents() == ['95','0.1268','0.2332']
    box.locator('.i33-reveal summary').click()
    assert box.locator('[data-bell] svg').is_visible()
    box.locator('[data-plan]').click()
    assert box.locator('[data-required] mn').last.text_content() == '1068'
    box.locator('[data-prior]').select_option('pilot')
    assert box.locator('[data-required] mn').last.text_content() == '631'
    check_layout(page,width)
    if width in (390,1440):
        box.screenshot(path=QA/f'interval33-{width}.png')
    box.locator('[data-n]').select_option('50')
    assert not box.locator('[data-result]').is_visible()
    assert 'At least ten' in box.locator('[data-status]').inner_text()
    box.locator('[data-n]').select_option('800')
    assert box.locator('[data-ends] mn').all_text_contents() == ['95','0.1534','0.2066']
    box.locator('[data-level]').select_option('99')
    assert box.locator('[data-ends] mn').first.text_content() == '99'
    box.locator('[data-reset]').click()
    assert not box.locator('[data-required]').is_visible() and not box.locator('[data-result]').is_visible()


def decisions(page, width):
    box = page.locator('[data-lab=claim]')
    assert box.locator('.ci34-ends mn').all_text_contents() == ['95','0.1268','0.2332']

    def decide(expected):
        assert not box.locator('[data-feedback] strong').count()
        box.locator('[data-decide]').click()
        assert box.locator('[data-feedback] strong').inner_text() == expected

    decide('Insufficient evidence.')
    if width in (390,1440):
        box.screenshot(path=QA/f'claim34-{width}.png')
    box.locator('[data-size]').select_option('1800')
    decide('Yes.')
    box.locator('[data-level]').select_option('99')
    decide('Insufficient evidence.')
    box.locator('[data-cut]').press('Home')
    decide('Evidence points the other way.')
    box.locator('[data-cut]').press('End')
    decide('Yes.')
    box.locator('[data-reset]').click()
    assert box.locator('[data-cut]').input_value() == '20'
    check_layout(page,width)


def coverage(page, width):
    box = page.locator('[data-lab=coverage]')
    assert not box.locator('[data-results]').is_visible()
    # Script only these draws, using the actual sampler. Nine successes are ineligible.
    def draw(k):
        box.locator('[data-add="1"]').evaluate("""(btn,k)=>{
            const old=Math.random;
            let i=0;
            try {Math.random=()=>i++<k ? 0 : 0.99; btn.click();}
            finally {Math.random=old;}
        }""",k)

    draw(9)
    assert 'excluded' in box.locator('[data-summary]').inner_text()
    assert not box.locator('[data-results]').is_visible()
    for k in [21,28,36,46,36]:
        draw(k)
    table = box.locator('[data-results] tbody')
    assert table.locator('tr td:last-child').all_text_contents() == ['Hidden']*5
    assert not box.locator('.ci34-ref').count()
    box.locator('[data-reveal]').check()
    assert box.locator('.ci34-ref').is_visible()
    assert '3 of 5' in box.locator('[data-summary]').inner_text()
    assert table.locator('tr td:last-child').all_text_contents() == ['No','Yes','Yes','No','Yes']
    box.locator('[data-add="20"]').click()
    box.locator('[data-add="500"]').click()
    if width in (390,1440):
        box.screenshot(path=QA/f'coverage34-{width}.png')
    box.locator('details summary').click()
    check_layout(page,width)
    sample = None
    hits = []
    for level,z in [(90,1.645),(95,1.96),(99,2.576)]:
        box.locator('[data-level]').select_option(str(level))
        rows = table.locator('tr').evaluate_all("""rows=>rows.map(row=>[
            +row.cells[1].textContent,...Array.from(row.cells[2].querySelectorAll('mn'),n=>n.textContent),
            row.cells[3].textContent])""")
        assert len(rows)==20
        counts = [r[0] for r in rows]
        if sample is None:
            sample = counts
        assert sample == counts
        for k,left,right,label in rows:
            p = k/200
            m = z * sqrt(p*(1-p)/200)
            assert (left,right) == (f'{p-m:.4f}',f'{p+m:.4f}')
            assert (label=='Yes') == (p-m <= .1669 <= p+m)
        missed = sum(row[-1]=='No' for row in rows)
        assert box.locator('.ci34-row.miss').count() == missed
        hits.append(len(rows)-missed)
    assert hits == sorted(hits)
    box.locator('[data-size]').select_option('800')
    assert not box.locator('[data-results]').is_visible()
    box.locator('[data-reset]').click()
    assert not box.locator('[data-reveal]').is_checked()


server = ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(DOCS)))
Thread(target=server.serve_forever,daemon=True).start()
urls = [f'http://127.0.0.1:{server.server_port}/'+quote(p) for p in paths]
try:
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--no-sandbox'])
        errors = []
        for width,height in [(390,844),(1440,1000),(768,1024),(844,390),(320,700)]:
            page = browser.new_page(viewport=dict(width=width,height=height),
                                    has_touch=width<1000,is_mobile=width<1000)
            page.set_default_timeout(9000)
            page.on('pageerror',lambda e:errors.append(str(e)))
            for i,url in enumerate(urls):
                assert page.goto(url).ok
                page.locator('.u3lab[data-ready]').last.wait_for()
                assert page.locator('.u3lab[data-ready]').count() == i+1
                if i == 0:
                    construction(page,width)
                else:
                    decisions(page,width)
                    coverage(page,width)
                page.emulate_media(media='print')
                assert page.locator('.u3-paper:visible').count() == i+1
                assert not page.locator('.u3-live:visible').count()
                page.emulate_media(media='screen')
                assert page.locator('.u3-live:visible').count() == i+1
            page.close()
            print('Construction, decisions and repeated sampling passed at',width,height,flush=True)
        assert not errors, errors
        plain = browser.new_page(java_script_enabled=False,viewport=dict(width=390,height=844))
        for i,url in enumerate(urls):
            assert plain.goto(url).ok
            assert plain.locator('.u3-paper:visible').count() == i+1
            assert not plain.locator('.u3-live:visible').count()
        browser.close()
finally:
    server.shutdown()
    server.server_close()
