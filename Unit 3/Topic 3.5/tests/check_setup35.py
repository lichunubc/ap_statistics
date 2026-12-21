"""Verify Topic 3.5 objectives, audit data and numerical condition checks."""
from fractions import Fraction
import json
from pathlib import Path
import re

base = Path(__file__).resolve().parents[1]
qmd = (base / 'topic-3-5.qmd').read_text(encoding='utf-8')
js = (base / 'assets/setup35.js').read_text(encoding='utf-8')
obj = json.loads((base / 'objectives.json').read_text(encoding='utf-8'))
assert obj['topic'] == '3.5'
assert obj['title'] == obj['official_title'] == 'Setting Up a Test for a Population Proportion'
assert qmd.startswith('# Topic 3.5 ' + obj['title'])
assert obj['ced_printed_pages'] == [92, 93] and obj['pdf_zero_index_pages'] == [96, 97]
assert obj['source'].endswith('#page=97') and obj['source'] in qmd
assert set(obj['learning_objectives']) == {'3.5.A', '3.5.B', '3.5.C'}
assert set(obj['skills']) == {'2.C', '2.E', '4.E'}
ids = {'3.5.' + i for i in 'A.1 A.2 B.1 B.2 B.3 C.1 C.1.i C.1.ii C.1.iii'.split()}
assert set(obj['essential_knowledge']) == ids
assert {i for item in obj['coverage'] for i in item['ids']} == ids
assert all('{' + item['section'] + '}' in qmd for item in obj['coverage'])
assert qmd.count('data-original-practice="3.5"') == 1
assert 'topic-3-6.qmd#null36' in qmd and '.u3-paper' in qmd
assert '36' not in qmd.split('data-lab="setup"')[0]
assert qmd.index('{#setup35}') < qmd.index('data-lab="setup"') < qmd.index('{#method35}')
for eq in (r'H_0\colon p=0.20', r'H_a\colon p<0.20', r'H_a\colon p>p_0', r'H_a\colon p\ne0.08'):
    assert eq in qmd
for key, value in [('parameter', 'population'), ('method', 'test'), ('null', '20'), ('direction', 'less')]:
    assert f"['{key}', '{value}'," in js
    choices = qmd.split(f'<select data-{key}>')[1].split('</select>')[0]
    assert f'value="{value}"' in choices

# Read the source arrays, then derive every check independently.
records = re.findall(r'(\w+): \[(\d+), (\d+), (\d+), (true|false)\]', js)
key = {
    'audit': (36, 164, 40, 160, True, True, True),
    'edge': (8, 42, 10, 40, True, True, True),
    'sparse': (12, 33, 9, 36, True, True, False),
    'large': (18, 82, 20, 80, True, False, True),
    'volunteer': (18, 82, 20, 80, False, True, True)
}
assert {r[0] for r in records} == set(key)
for name, population, size, observed, randomized in records:
    assert f'value="{name}"' in qmd
    N, n, k = map(int, [population, size, observed])
    expected = n * Fraction(1, 5)
    fraction = Fraction(n, N)
    observed_pass = min(k, n-k) >= 10
    test_pass = min(expected, n-expected) >= 10
    assert (k, n-k, expected, n-expected, randomized == 'true',
            fraction <= Fraction(1, 10), test_pass) == key[name]
    if name == 'audit':
        assert N == 100000 and Fraction(k, n) == Fraction(18, 100)
    if name == 'edge':
        assert fraction == Fraction(1, 10) and expected == 10 and not observed_pass
    if name == 'sparse':
        assert observed_pass and not test_pass

# Library extension tests both directions against the same benchmark.
assert 150 <= 6000 // 10
for rate in (8, 92):
    count = 150 * Fraction(rate, 100)
    assert count >= 10 and f'150(0.{rate:02})={count}' in qmd
print('Topic 3.5 passed. Curriculum, plan, five audits, count boundaries and library example.')
