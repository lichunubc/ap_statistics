"""Exercise the hypothesis setup and p-value chapters in the rendered Quarto book."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from statistics import NormalDist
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
          if t['id'] in ('3.5', '3.6')]
assert [t['id'] for t in topics] == ['3.5', '3.6']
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


def setup(page, width):
    box = page.locator('[data-lab=setup]')
    result = box.locator('[data-result]')
    assert not result.is_visible()
    box.locator('[data-commit]').press('Enter')
    assert box.locator('[data-feedback]').get_attribute('data-pass') == 'false'
    for field,value in [('parameter','population'),('method','test'),('null','20'),('direction','greater')]:
        box.locator(f'[data-{field}]').select_option(value)
    box.locator('[data-commit]').click()
    assert not result.is_visible()
    box.locator('[data-direction]').select_option('less')
    box.locator('[data-commit]').click()
    assert result.is_visible() and box.locator('[data-null]').is_disabled()
    cases = [
        ('audit',[36,164],[40,160],[True,True,True]),
        ('edge',[8,42],[10,40],[True,True,True]),
        ('sparse',[12,33],[9,36],[True,True,False]),
        ('large',[18,82],[20,80],[True,False,True]),
        ('volunteer',[18,82],[20,80],[False,True,True])
    ]
    for design,observed,expected,checks in cases:
        box.locator('[data-case]').select_option(design)
        for key, correct in [('observed',observed),('expected',expected)]:
            numbers = box.locator(f'[data-{key}] mn').all_text_contents()
            assert list(map(int,numbers)) == correct
        assert box.locator('[data-checks] .u3-check').evaluate_all(
            "rows=>rows.map(row=>row.dataset.pass==='true')") == checks
        assert box.locator('[data-verdict]').get_attribute('data-pass') == str(all(checks)).lower()
        if width in (390,1440) and design=='edge':
            box.screenshot(path=QA/f'setup35-{width}.png')
    check_layout(page,width)
    box.locator('[data-reset]').click()
    assert not result.is_visible() and box.locator('[data-direction]').is_enabled()


def audits(page, width):
    box = page.locator('[data-lab=null]')
    tail = box.locator('[data-tail]')
    slider = box.locator('[data-slider]')
    shade = box.locator('[data-shade]')
    details = box.locator('[data-details]')

    def counts():
        return box.locator('tbody tr').evaluate_all("""rows=>rows.map(row=>[
          Number(row.cells[0].textContent), Number(row.cells[1].textContent.replaceAll(',','')),
          row.cells[2].textContent])""")

    def verify(mode,k,hits,original):
        rows = counts()
        assert [row[:2] for row in rows] == original
        extreme = {'less':lambda x:x<=k, 'greater':lambda x:x>=k, 'both':lambda x:abs(x-40)>=abs(k-40)}
        chosen = [x for x,_,flag in rows if flag=='Yes']
        assert chosen == [x for x,_ in original if extreme[mode](x)]
        assert chosen == box.locator('rect.tail').evaluate_all('bars=>bars.map(b=>Number(b.dataset.k))')
        assert sum(f for x,f in original if x in chosen)==hits
        terms = box.locator('[data-outcome] .pv36-ratio mn').all_text_contents()
        assert [x.replace(',','') for x in terms] == [str(hits),'2000',f'{hits/2000:.4f}']

    assert shade.is_disabled()
    box.locator('[data-add="1"]').press('Enter')
    assert len(counts())==1 and counts()[0][1:]==[1,'Hidden']
    box.locator('[data-add="100"]').click()
    assert sum(f for _,f,_ in counts())==101
    box.locator('[data-example]').click()
    base = [row[:2] for row in counts()]
    assert sum(f for _,f in base)==2000
    assert not box.locator('rect.tail').count() and dict(base)[36]==96
    shade.click()
    for mode,hits in [('less',547),('greater',1549),('both',1071)]:
        tail.select_option(mode)
        verify(mode,36,hits,base)
    if width in (390,1440):
        box.screenshot(path=QA/f'audits36-{width}.png')
    details.locator('summary').click()
    check_layout(page,width)
    # Move from 36 to 40 with the keyboard. Every count belongs once.
    for _ in range(4):
        slider.press('ArrowRight')
    verify('both',40,2000,base)
    slider.fill('28')
    tail.select_option('less')
    verify('less',28,36,base)
    shade.click()
    assert not box.locator('rect.tail').count()
    assert all(row[-1]=='Hidden' for row in counts())
    box.locator('[data-reset]').click()
    assert not counts() and shade.is_disabled()
    assert slider.input_value()=='36' and tail.input_value()=='less'
    box.locator('[data-add="2000"]').click()
    assert sum(f for _,f,_ in counts())==2000


def normal(page,width):
    box = page.locator('[data-lab=normal]')
    assert not box.locator('.pv36-area').count()
    box.locator('[data-area]').click()
    std = NormalDist()
    for z in [-1.5,1.5,0,2,-2]:
        box.locator('[data-z]').select_option(str(z))
        for mode,expected in [('less',std.cdf(z)), ('greater',std.cdf(-z)), ('both',2*std.cdf(-abs(z)))]:
            box.locator('[data-direction]').select_option(mode)
            assert box.locator('[data-probability] mn').last.text_content() == f'{expected:.4f}'
            assert box.locator('.pv36-area').count()==(2 if mode=='both' else 1)
            if width in (390,1440) and z==-1.5 and mode=='both':
                box.screenshot(path=QA/f'normal36-{width}.png')
    check_layout(page,width)
    box.locator('[data-reset]').click()
    assert not box.locator('.pv36-area').count()
    assert box.locator('[data-direction]').input_value()=='less'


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
                    setup(page,width)
                else:
                    audits(page,width)
                    normal(page,width)
                page.emulate_media(media='print')
                assert page.locator('.u3-paper:visible').count() == i+1
                assert not page.locator('.u3-live:visible').count()
                page.emulate_media(media='screen')
                assert page.locator('.u3-live:visible').count() == i+1
            page.close()
            print('Setup, null simulation and normal areas passed at',width,height,flush=True)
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
