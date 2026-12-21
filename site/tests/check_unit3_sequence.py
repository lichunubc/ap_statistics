"""Exercise the local Quarto book over HTTP, including both Unit 3 sampling labs."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import quote, unquote
import json
import os
import re

from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
DOCS = ROOT / 'docs'
QA = ROOT / 'qa'
QA.mkdir(exist_ok=True)
topics = [x for x in json.loads((ROOT / 'project/topic-status.json').read_text())['topics']
          if x['id'] in ('3.1', '3.2')]
paths = [str(Path(t['chapter']).with_suffix('.html')) for t in topics]
assert [t['id'] for t in topics] == ['3.1', '3.2']
search = json.loads((DOCS / 'search.json').read_text())
for t, path in zip(topics, paths):
    assert any(unquote(s['href']).split('#')[0] == path for s in search), path
    doc = BeautifulSoup((DOCS / path).read_text(), 'html.parser')
    assert doc.h1.get_text(' ', strip=True) == 'Topic ' + t['id'] + ' ' + t['title']
    assert not doc.select('merror') and len(doc.select('main math annotation')) > 40
    assert len(doc.select('.original-nojs > ol > li')) == 9
    obj = json.loads((ROOT / t['directory'] / 'objectives.json').read_text())
    assert all(doc.select_one(o['section']) for o in obj['coverage'])


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def within_page(page, width):
    assert page.evaluate('document.documentElement.scrollWidth') <= width + 2
    raw = page.evaluate("""() => {
      const copy = document.querySelector('main').cloneNode(true);
      copy.querySelectorAll('math,script,style,template').forEach(x=>x.remove());
      return copy.textContent;
    }""")
    assert not re.search(r'\\(?:frac|hat|mu|bar|sqrt)|\$\w|NaN|Infinity', raw)
    for box in page.locator('.u3-live :is(select,button,input):visible').all():
        rect = box.bounding_box()
        assert rect['x'] >= 0 and rect['x'] + rect['width'] <= width + 1, (width, rect)


def frequencies(box):
    return box.locator('tbody tr').evaluate_all(
        r"rows=>rows.map(r=>Number(r.cells[r.cells.length-2].textContent.replaceAll(',','')))")


def timers(page):
    box = page.locator('[data-lab=timers]')
    assert not box.locator('svg').count()
    box.locator('[data-add="1"]').focus()
    page.keyboard.press('Enter')
    waits = [int(x) for x in box.locator('[data-waits] span math').evaluate_all(
        'nodes=>nodes.map(x=>x.querySelector("mn").textContent)')]
    assert len(waits) == 5 and waits == sorted(waits)
    numbers = [float(x) for x in box.locator('[data-latest] mn').all_text_contents()]
    assert numbers == [sum(waits)/5, sum(min(6, x) for x in waits)/5]
    box.locator('[data-add="2000"]').click()
    full, limited = box.locator('.u3-panel').all()
    assert sum(frequencies(full)) == sum(frequencies(limited)) == 2001
    assert abs(float(full.locator('.u3-meta mn').first.text_content()) - 4) < .17
    assert abs(float(limited.locator('.u3-meta mn').first.text_content()) - 3.5795) < .13
    before = frequencies(full)
    box.locator('[data-exact]').check()
    assert box.locator('.u3-actual').count() == 1
    assert '-0.4205' in limited.locator('annotation').all_text_contents()
    box.locator('[data-rule]').select_option('first')
    assert before == frequencies(full) and sum(frequencies(limited)) == 2001
    assert not box.locator('.u3-actual').count()
    assert all(i % 5 == 0 for i, count in enumerate(frequencies(limited)) if count)
    box.locator('[data-n]').select_option('80')
    assert sum(frequencies(full)) == 2000
    assert float(full.locator('.u3-meta mn').nth(1).text_content()) < .4
    assert float(limited.locator('.u3-meta mn').nth(1).text_content()) > 2
    box.locator('[data-reset]').click()
    assert box.locator('[data-n]').input_value() == '5'
    assert not box.locator('svg').count() and not box.locator('[data-exact]').is_checked()
    box.locator('[data-add="2000"]').click()


def change_size(box, value):
    size = box.locator('[data-n]')
    size.fill(str(value))
    size.press('Tab')


def proportions(page):
    box = page.locator('[data-lab=proportions]')
    assert box.locator('[data-p]').input_value() == '1669'
    box.locator('[data-add="1"]').click()
    assert box.locator('[data-strip] i').count() == 20
    k = box.locator('[data-strip] .long').count()
    values = [float(x) for x in box.locator('[data-latest] mn').all_text_contents()]
    assert values == [k, 20, k/20]
    live = box.locator('[data-plots]')
    assert frequencies(live)[k] == 1
    box.locator('[data-add="2000"]').click()
    before = frequencies(live)
    box.locator('[data-overlay]').check()
    assert before == frequencies(live) and sum(before) == 2001
    assert box.locator('[data-counts]').get_attribute('data-pass') == 'false'
    assert box.locator('.u3-curve').count() == 1
    box.locator('[data-pin]').click()
    box.locator('[data-p]').select_option('9000')
    change_size(box, 99)
    assert box.locator('[data-counts]').get_attribute('data-pass') == 'false'
    box.locator('[data-slide]').focus()
    page.keyboard.press('ArrowRight')
    assert box.locator('[data-n]').input_value() == '100'
    assert box.locator('[data-counts]').get_attribute('data-pass') == 'true'
    assert frequencies(box.locator('[data-saved]')) == before
    box.locator('[data-p]').select_option('2000')
    box.locator('[data-clear]').click()
    assert not box.locator('.saved').count()
    new = frequencies(live)
    box.locator('[data-tail]').check()
    assert new == frequencies(live) and len(new) == 101 and sum(new) == 2000
    assert live.locator('rect.tail').count() == sum(c > 0 for c in new[28:])
    assert 'in ' + str(sum(new[28:])) + ' of' in live.inner_text()
    assert '0.0400' in live.locator('mn').all_text_contents()
    assert abs(sum(k*c for k,c in enumerate(new))/200000 - .20) < .01
    change_size(box, 500)
    assert len(frequencies(live)) == 501
    box.locator('[data-reset]').click()
    assert not box.locator('svg,:checked[type=checkbox]').count()
    assert box.locator('[data-p]').input_value() == '1669'
    box.locator('[data-add="2000"]').click()
    box.locator('[data-overlay]').check()

    design = page.locator('[data-lab=conditions]')
    assert not design.locator('.u3-check').count()
    for percent in ['10%', '90%']:
        design.locator('[data-percent]').select_option(percent)
        for n, passes in [(99, [True,True,False]), (100, [True]*3), (101, [True,False,True])]:
            design.locator(f'[data-size="{n}"]').click()
            assert not design.locator('.u3-check').count()
            design.locator('[data-check]').click()
            assert design.locator('.u3-check').evaluate_all(
                "els=>els.map(el=>el.dataset.pass==='true')") == passes
    design.locator('[data-design]').select_option('volunteer')
    design.locator('[data-size="100"]').click()
    design.locator('[data-check]').click()
    assert design.locator('.u3-check').first.get_attribute('data-pass') == 'false'
    design.locator('[data-reset]').click()
    assert not design.locator('.u3-check').count()
    assert design.locator('[data-n]').input_value() == '99'


def exercise(browser, base):
    errors = []
    for width, height in [(1440,1000), (768,1024), (390,844), (320,720), (844,390)]:
        page = browser.new_page(viewport=dict(width=width,height=height), has_touch=width<1000,
                                is_mobile=width<1000, reduced_motion='reduce')
        page.set_default_timeout(9000)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
        for i, path in enumerate(paths):
            assert page.goto(base + quote(path)).ok
            page.locator('.u3lab[data-ready=true]').first.wait_for()
            page.locator('.original-question-title').wait_for()
            assert not page.locator('main details.solution[open]').count()
            page.locator('details.solution summary').first.focus()
            page.keyboard.press('Enter')
            assert page.locator('details.solution').first.evaluate('x=>x.open')
            if width in [390,1440]:
                (timers if i == 0 else proportions)(page)
            else:
                page.locator('[data-add="2000"]').first.tap()
                if i:
                    page.locator('[data-overlay]').tap()
                    page.locator('[data-check]').tap()
            within_page(page, width)
            view = page.locator('.u3lab').first
            before = frequencies(view.locator('.u3-panel').first)
            page.evaluate("window.dispatchEvent(new Event('beforeprint'))")
            page.emulate_media(media='print')
            assert view.locator('.u3-paper').is_visible() and view.locator('.u3-live').is_hidden()
            assert page.locator('.original-print-question').count() == 9
            page.emulate_media(media='screen')
            page.evaluate("window.dispatchEvent(new Event('afterprint'))")
            assert frequencies(view.locator('.u3-panel').first) == before
            assert page.locator('details.solution[open]').count() == 1
            assert not page.locator('.original-print-question').count()
            if width in [1440,390]:
                page.screenshot(path=str(QA/f'unit3-lesson-{i+1}-{width}.png'), full_page=True)
        page.close()
    page = browser.new_page(java_script_enabled=False, viewport=dict(width=320,height=800))
    for path in paths:
        page.goto(base + quote(path))
        assert page.locator('.u3-paper').first.is_visible()
        assert page.locator('.original-nojs > ol > li').count() == 9
        page.locator('.original-nojs summary').last.click()
        assert page.locator('.original-nojs details').last.evaluate('x=>x.open')
        assert page.evaluate('document.documentElement.scrollWidth') <= 322
    page.close()
    assert not errors,errors


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(DOCS))) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--no-sandbox'])
                exercise(browser, f'http://127.0.0.1:{server.server_port}/')
                browser.close()
        finally:
            server.shutdown()
    print('Unit 3 passed. Both chapters, simulations, boundaries, print, keyboard, touch and no-script views.')
