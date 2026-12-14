"""Verify the chapter against its model tables, mappings and central practice."""
from collections import Counter
from itertools import accumulate, product
from pathlib import Path
import json
import re
import subprocess

topic = Path(__file__).resolve().parents[1]
root = topic.parents[1]
qmd = (topic / 'topic-2-8.qmd').read_text(encoding='utf-8')
obj = json.loads((topic / 'objectives.json').read_text(encoding='utf-8'))
assert qmd.startswith('# Topic 2.8 ' + obj['official_title'])
assert obj['learning_objectives'] == ['2.8.A'] and obj['skills'] == ['3.A']
expected = {f'2.8.A.{i}' for i in range(1, 6)}
assert set(obj['essential_knowledge']) == expected
assert {ek for section in obj['coverage'] for ek in section['ids']} == expected
for section in obj['coverage']:
    assert '{' + section['section'] + '}' in qmd
assert qmd.count('## Practice') == 1 and 'data-original-practice="2.8"' in qmd
assert qmd.count('<details class="solution">') >= 6

def row(name):
    return qmd.split('<tr data-' + name + '>')[1].split('</tr>')[0]

def hundredths(name):
    return [round(100 * float(n)) for n in re.findall(r'<td>([.0-9]+)', row(name))]

mass = hundredths('pmf')
cdf = hundredths('cdf')
assert mass == [8, 11, 14, 19, 17, 13, 10, 8]
assert list(accumulate(mass)) == cdf and cdf[-1] == 100
assert [int(n) for n in re.findall(r'height:(\d+)%', row('pmf'))] == [5*p for p in mass]
assert cdf[5] - cdf[2] == 49 and cdf[5] - cdf[1] == 63 and 100 - cdf[4] == 31
heads = Counter(tuple(tosses).count('H') for tosses in product('HT', repeat=3))
assert [heads[x] for x in range(4)] == [1, 3, 3, 1]
assert (78 + 26) / (24 + 72 + 78 + 26) == 0.52
assert list(accumulate([10, 30, 40, 20])) == [10, 40, 80, 100]
assert 100 - sum([20, 5, 5, 1, 1]) == 68 and sum([5, 5, 1, 1]) == 12
bank = json.loads((root / 'Problem Bank/original/unit-2/topic-2-8.json').read_text(encoding='utf-8'))
items = bank['items']
assert len({q['id'] for q in items}) == len(items) >= 8
assert all(q['rights'] == 'original' and q['hint'] and q['solution'] for q in items)
mc = [q for q in items if q['type'] == 'mc']
assert ''.join(q['answer'] for q in mc[:8]) == 'CADBBDAC'
assert all([o['label'] for o in q['options']] == list('ABCD') for q in mc)
assert 54 / 150 == 0.36 and 91 - 43 == 48 and 92 - 21 == 71
script = topic / 'assets/random28.js'
assert not any(token in script.read_text(encoding='utf-8').lower() for token in
               ('fetch(', 'xmlhttprequest', 'localstorage', 'sendbeacon', 'eval('))
subprocess.run(['node', '--check', str(script)], check=True)
print('Topic 2.8 mappings, probability tables, chart heights, bank and JavaScript passed.')
