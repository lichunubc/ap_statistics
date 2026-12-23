"""Exercise Topics 3.11 and 3.12 in the rendered Quarto book."""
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
          if t['id'] in ('3.11', '3.12')]
assert [t['id'] for t in topics] == ['3.11', '3.12']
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


def claims(page, width):
    box = page.locator('[data-lab=claims]')
    level = box.locator('[data-level]')
    cut = box.locator('[data-cut]')
    direction = box.locator('[data-direction]')
    feedback = box.locator('[data-feedback]')
    swap = box.locator('[data-swap]')

    def defaults():
        assert [e.input_value() for e in (level, cut, direction)] == ['95','0','greater']
        assert swap.get_attribute('aria-pressed') == 'false' and not feedback.is_visible()
        assert numbers(box, 'ends')[-2:] == ['0.0132','0.1668']

    def decide(expected):
        assert not feedback.is_visible()
        box.locator('[data-decide]').press('Enter')
        assert feedback.is_visible() and feedback.get_attribute('data-verdict') == expected

    defaults()
    decide('supported')
    snapshot(box, 'claim311', width)
    check_layout(page, width)
    swap.click()
    assert numbers(box, 'ends')[-2:] == ['-0.1668','-0.0132']
    decide('supported')
    swap.click()
    level.select_option('99')
    decide('inconclusive')
    level.select_option('95')
    cut.select_option('18')
    decide('opposite')
    direction.select_option('different')
    decide('supported')
    box.locator('[data-reset]').click()
    defaults()
    if width == 390:
        states = box.evaluate("""lab => {
          const field = key => lab.querySelector('[data-'+key+']');
          const set = (key,value) => {
            field(key).value=value;
            field(key).dispatchEvent(new Event('change',{bubbles:true}));
          };
          const list = key => [...field(key).options].map(o=>o.value);
          const rows = [];
          for(const level of list('level')) for(const cut of list('cut'))
          for(const direction of list('direction')) {
            set('level',level); set('cut',cut); set('direction',direction);
            for(const rev of [false,true]) {
              const result = field('feedback');
              if(!result.hidden) throw Error('stale verdict');
              field('decide').click();
              const ends = [...field('ends').querySelectorAll('mn')].map(n=>{
                const sign = n.previousElementSibling?.textContent.trim();
                return Number((sign==='−'||sign==='-' ? '-' : '')+n.textContent.replace('−','-'));
              });
              const range = field('range').style;
              const plot = [field('marker').style.left, range.left, range.width].map(parseFloat);
              const signs = [...field('claim').querySelectorAll('mo')].map(n=>n.textContent);
              rows.push([+level,+cut,direction,rev,ends.slice(-2),result.dataset.verdict,plot,signs]);
              field('swap').click();
            }
          }
          return rows;
        }""")
        assert len(states) == 72
        for confidence, threshold, side, rev, ends, verdict, plot, signs in states:
            margin = {90:1.645, 95:1.96, 99:2.576}[confidence]*sqrt(.21*.79/200+.12*.88/150)
            d = -.09 if rev else .09
            assert ends == [round(d-margin,4),round(d+margin,4)], (confidence, rev, ends)
            target = threshold / (-100 if rev else 100)
            # The claim chart spans -0.20 to +0.20 in either order.
            expected_plot = [(target+.2)*250, (d-margin+.2)*250, margin*500]
            assert all(abs(a-b)<.0002 for a,b in zip(plot, expected_plot)), (plot, expected_plot)
            symbol = {'different':'≠', 'greater':'<' if rev else '>', 'less':'>' if rev else '<'}[side]
            assert symbol in signs, (side, rev, signs)
            gap = .09-threshold/100
            supports = side == 'different' or (side == 'greater') == (gap > 0)
            expected = 'inconclusive' if abs(gap) <= margin else 'supported' if supports else 'opposite'
            assert verdict == expected, (confidence, threshold, side, rev, verdict)
        box.locator('[data-reset]').click()
        defaults()
    coverage(page, width)


def coverage(page, width):
    box = page.locator('[data-lab=coverage311]')
    level = box.locator('[data-level]')
    reveal = box.locator('[data-reveal]')
    summary = box.locator('[data-summary]')
    results = box.locator('[data-results]')

    def defaults():
        assert not results.is_visible() and not reveal.is_checked() and level.input_value() == '95'

    def counts():
        return summary.evaluate('e=>[+e.dataset.attempts,+e.dataset.valid,+e.dataset.skipped]')

    defaults()
    # Simulate a failed count check, a clear hit, and an interval that captures
    # 0.08 at 99% confidence but misses at 95%. Restore random draws immediately.
    box.locator('[data-add="1"]').evaluate("""button => {
      const original = Math.random;
      try {
        for(const [x,y] of [[0,0],[40,18],[38,30]]) {
          let i=0;
          Math.random=()=>{const j=i++;return j<x || (j>=200 && j<200+y) ? 0 : .99;};
          button.click();
        }
      } finally {Math.random=original;}
    }""")
    assert counts() == [3,2,1] and results.is_visible()
    assert summary.get_attribute('data-hits') is None
    assert results.locator('[data-marker]').count() == 0
    reveal.check()
    assert summary.get_attribute('data-hits') == '1'
    assert results.locator('[data-marker]').count() == 1
    assert results.locator('tbody tr td:last-child').all_text_contents() == ['Yes','No']
    level.select_option('99')
    assert counts() == [3,2,1] and summary.get_attribute('data-hits') == '2'
    level.select_option('90')
    assert counts() == [3,2,1] and summary.get_attribute('data-hits') == '1'
    box.locator('[data-add="100"]').click()
    box.locator('[data-add="2000"]').click()
    total, valid, skipped = counts()
    assert total == valid+skipped == 2103 and 0 <= int(summary.get_attribute('data-hits')) <= valid
    assert results.locator('tbody tr').count() == min(valid,20)
    snapshot(box, 'coverage311', width)
    check_layout(page, width)
    box.locator('[data-reset]').click()
    defaults()


def pooled(page, width):
    box = page.locator('[data-lab=pooled]')
    study = box.locator('[data-study]')
    question = box.locator('[data-question]')
    swap = box.locator('[data-swap]')
    plan = box.locator('[data-plan]')
    evidence = box.locator('[data-evidence]')
    report = box.locator('[data-report]')

    def defaults():
        assert study.input_value() == 'audit' and question.input_value() == 'greater'
        assert swap.get_attribute('aria-pressed') == 'false'
        assert plan.is_visible() and not evidence.is_visible() and not report.is_visible()

    def reveal():
        assert not evidence.is_visible() and not report.is_visible()
        box.locator('[data-open]').press('Enter')
        assert evidence.is_visible() and not report.is_visible()
        box.locator('[data-check]').click()
        assert report.is_visible()

    defaults()
    reveal()
    snapshot(box, 'pooled312', width)
    check_layout(page, width)
    swap.click()
    assert swap.get_attribute('aria-pressed') == 'true'
    assert report.is_visible() and evidence.is_visible()
    swap.click()
    question.select_option('different')
    reveal()
    box.locator('[data-open]').click()
    assert not evidence.is_visible() and not report.is_visible()
    for case in ('sparse', 'boundary', 'voluntary', 'fraction', 'maps'):
        study.select_option(case)
        reveal()
        check_layout(page, width)
    box.locator('[data-reset]').click()
    defaults()
    if width == 390:
        # Collect states in-page to keep all 36 combinations practical for CI.
        states = box.evaluate("""lab => {
          const field = key => lab.querySelector('[data-'+key+']');
          const set = (key,value) => {
            field(key).value=value;
            field(key).dispatchEvent(new Event('change',{bubbles:true}));
          };
          const list = key => [...field(key).options].map(o=>o.value);
          const nums = key => [...field(key).querySelectorAll('mn')].map(n=>n.textContent);
          const rows = [];
          for (const study of list('study')) for (const question of list('question')) {
            set('study',study); set('question',question);
            field('open').click(); field('check').click();
            for (const rev of [false,true]) {
              if(field('report').hidden || field('evidence').hidden) throw Error('missing report');
              const signs = [...field('plan').querySelectorAll('mo')].map(m=>m.textContent);
              const bars = [...field('rates').querySelectorAll('.p312-fill')].map(e=>parseFloat(e.style.width));
              const markers = [...field('rates').querySelectorAll('.p312-marker')].map(e=>parseFloat(e.style.left));
              const checks = [...field('reasons').querySelectorAll('[data-pass]')].map(e=>e.dataset.pass==='true');
              rows.push([study,question,rev,signs,nums('pool').at(-1),nums('cells'),
                         field('report').dataset.pass,bars,markers,checks]);
              field('swap').click();
            }
          }
          return rows;
        }""")
        assert len(states) == 36
        for case, direction, reverse, signs, pool, cells, passed, bars, markers, checks in states:
            x1, n1, x2, n2 = {'sparse': (10,200,10,150), 'boundary': (12,200,8,200),
                              'maps': (64,100,48,100)}.get(case, (42,200,18,150))
            if reverse:
                n1, n2 = n2, n1
                x1, x2 = x2, x1
            sign = {'different': '≠', 'less': '>' if reverse else '<',
                    'greater': '<' if reverse else '>'}[direction]
            assert '=' in signs and sign in signs, (case, direction, reverse, signs)
            p = (x1+x2)/(n1+n2)
            assert len(bars) == len(markers) == 2
            assert abs(bars[0] - 100*x1/n1) < .0002 and abs(bars[1] - 100*x2/n2) < .0002
            assert all(abs(pos - 100*p)<.0002 for pos in markers), (case, markers)
            expected = [n1*p, n1*(1-p), n2*p, n2*(1-p)]
            assert pool == f'{p:.4f}' and cells == [f'{n:.2f}' for n in expected], (case, cells)
            ok = case not in ('voluntary','fraction') and min(expected) >= 10
            assert passed == str(ok).lower(), (case, expected, passed)
            flags = [case!='voluntary', case!='fraction', min(expected)>=10]
            assert checks == ([True,True] if case == 'maps' else flags), (case, checks)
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
            for topic, url, activity in zip(topics, urls, (claims, pooled)):
                assert page.goto(url).ok
                page.locator('.u3lab[data-ready]').last.wait_for()
                assert page.locator('.u3lab[data-ready]').count() == (2 if topic['id']=='3.11' else 1)
                activity(page, width)
                practice(page, topic['id'])
                check_layout(page, width)
                page.emulate_media(media='print')
                page.locator('.u3-paper').first.wait_for()
                assert not page.locator('.u3-live:visible').count()
                page.emulate_media(media='screen')
                page.locator('.u3-live').last.wait_for()
            page.close()
            print(ENGINE, 'interval claims, coverage and two-sample test setup passed at', width, height, flush=True)
        assert not failures, failures
        plain = browser.new_page(java_script_enabled=False, viewport=dict(width=390, height=844))
        for url in urls:
            assert plain.goto(url).ok
            plain.locator('.u3-paper').last.wait_for()
            assert not plain.locator('.u3-live:visible').count()
            assert plain.locator('.original-nojs > ol > li').count() == 9
        browser.close()
finally:
    server.shutdown()
    server.server_close()
