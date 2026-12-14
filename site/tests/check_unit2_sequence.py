"""Check Unit 2 navigation, the linked café questions, and the complete practice experience."""
from collections import Counter
from fractions import Fraction
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from statistics import NormalDist
from threading import Thread
from urllib.parse import quote, unquote
import csv
import json
import os

from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
DOCS = ROOT / 'docs'


def read_json(path):
    return json.loads((ROOT / path).read_text(encoding='utf-8'))


def page(path):
    return BeautifulSoup((DOCS / path).read_text(encoding='utf-8'), 'html.parser')


def cafe():
    with (ROOT / 'Unit 2/Topic 2.1/data/cafe_orders.csv').open(encoding='utf-8-sig') as source:
        rows = list(csv.DictReader(source))
    app = {i for i, row in enumerate(rows) if row['ordering_channel'] == 'App'}
    coffee = {i for i, row in enumerate(rows) if row['drink_type'] == 'Coffee'}
    assert (len(rows), len(app), len(coffee), len(app & coffee), len(app | coffee)) == (24, 8, 8, 4, 12)
    n = len(rows)
    x = [int(row['total_items']) for row in rows]
    assert Counter(x) == {1: 13, 2: 8, 3: 3} and sum(i <= 2 for i in x) / n == .875
    mu = Fraction(sum(x), n)
    assert mu == Fraction(19, 12) and sum((i - mu)**2 for i in x) / n == Fraction(71, 144)
    p = x.count(3) / n
    assert round(1 - (1 - p)**8 - 8*p*(1 - p)**7, 4) == .2637
    waits = NormalDist(4.2, .6)
    assert waits.cdf(4.8) < .9 and 4.9 < waits.inv_cdf(.9) < 5
    assert round(waits.cdf(5), 3) == .909


def chapters():
    ids = [f'2.{i}' for i in range(1, 13)]
    assert read_json('project/unit-status.json')['units'][1]['available_topics'] == ids
    topics = [t for t in read_json('project/topic-status.json')['topics'] if t['id'].startswith('2.')]
    assert [t['id'] for t in topics] == ids
    paths = [str(Path(t['chapter']).with_suffix('.html')) for t in topics]
    landing = page('Unit 2/unit-2.html')
    assert ['Unit 2/' + unquote(a['href']).removeprefix('./')
            for a in landing.select('main .topic-grid .route-card a')] == paths
    all_ids = set()
    for t, path in zip(topics[6:], paths[6:]):
        chapter = page(path)
        topic = t['id']
        assert chapter.h1.get_text(' ', strip=True) == 'Topic ' + topic + ' ' + t.get('display_title', t['title'])
        assert not chapter.select('merror') and chapter.select_one('main math')
        obj = read_json(Path(t['directory']) / 'objectives.json')
        for key in ('essential_knowledge', 'learning_objectives', 'skills', 'title'):
            assert t[key] == obj[key], (topic, key)
        assert all(chapter.select_one(part['section']) for part in obj['coverage']), topic
        assert set(obj['essential_knowledge']) == {ek for part in obj['coverage'] for ek in part['ids']}
        bank = read_json('Problem Bank/original/unit-2/topic-' + topic.replace('.', '-') + '.json')
        assert len(bank['items']) == t['practice_count'] == 9
        assert [q['type'] for q in bank['items']] == ['mc'] * 8 + ['written']
        assert 'school café' in bank['items'][-1]['prompt'] and bank['items'][-1]['rubric']
        assert len(chapter.select('.original-nojs > ol > li')) == 9
        for item in bank['items']:
            assert item['id'] not in all_ids and item['primary_topic'] == topic
            all_ids.add(item['id'])
            assert set(item['objectives']) <= set(t['learning_objectives'])
            assert item['rights'] == 'original' and item['hint'] and item['solution']
        yield path, bank['items']


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def practice(browser, url, items):
    p = browser.new_page(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    assert p.goto(url).ok
    p.locator('.original-question-title').wait_for(timeout=9000)
    results = p.evaluate("""items => {
      const host = document.querySelector('.original-practice');
      const get = s => host.querySelector(s);
      const act = a => get('[data-action=' + a + ']').click();
      const assertOK = (value, msg) => { if(!value) throw Error(msg) };
      for (const [i, q] of items.entries()) {
        assertOK(get('h3').textContent === 'Question ' + (i+1) + ' of 9', 'Number');
        assertOK(!get(':checked') && get('.original-solution').hidden && get('.original-hint').hidden, 'Reset');
        if (q.type === 'mc') {
          get('input[value=' + q.answer + ']').click();
          act('check');
          assertOK(get('.original-feedback').textContent.startsWith('Correct'), 'Key ' + i);
        } else {
          get('textarea').value = 'My reasoning';
          act('check');
          assertOK(get('.original-feedback').textContent.includes('Compare'), 'Written feedback');
        }
        act('hint');
        act('solution');
        assertOK(!get('.original-solution').hidden && !get('.original-hint').hidden, 'Disclosure');
        assertOK(document.documentElement.scrollWidth <= innerWidth + 2, 'Width at item ' + (i+1));
        assertOK(!host.innerText.includes('MHS-U2-'), 'Visible metadata');
        if (i < 8) act('next');
      }
      assertOK(get('.original-solution').textContent.includes('Self-check'), 'Rubric');
      window.dispatchEvent(new Event('beforeprint'));
      const n = host.querySelectorAll('.original-print-question').length;
      window.dispatchEvent(new Event('afterprint'));
      assertOK(!get('.original-print-set') && get('textarea').value === 'My reasoning', 'Print restoration');
      act('reset');
      assertOK(get('textarea').value === '' && get('.original-solution').hidden, 'Clear');
      act('previous');
      assertOK(!get(':checked'), 'Previous');
      return n;
    }""", items)
    assert results == 9 and not errors, (url, errors)
    p.close()


if __name__ == '__main__':
    cafe()
    entries = list(chapters())
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(DOCS))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'), args=['--no-sandbox'])
                for path, items in entries:
                    practice(browser, f'http://127.0.0.1:{server.server_port}/' + quote(path), items)
                browser.close()
        finally:
            server.shutdown()
    print('Unit 2 routes, coverage, café calculations, 54 questions, solutions and print restoration passed.')
