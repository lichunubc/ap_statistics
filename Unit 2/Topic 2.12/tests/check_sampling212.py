"""Verify the lesson's discovery order, numerical models, coverage and public bank."""
from pathlib import Path
from itertools import combinations, product
from collections import Counter
from math import erf
import json
import re
import subprocess

folder = Path(__file__).resolve().parents[1]
root = folder.parents[1]
qmd = (folder / 'topic-2-12.qmd').read_text(encoding='utf-8')
obj = json.loads((folder / 'objectives.json').read_text(encoding='utf-8'))
items = json.loads((root / 'Problem Bank/original/unit-2/topic-2-12.json').read_text(encoding='utf-8'))['items']
js_path = folder / 'assets/sampling212.js'
js = js_path.read_text(encoding='utf-8')
assert qmd.startswith('# Topic 2.12 Sampling Distributions')
assert qmd.count('## Practice') == 1 and qmd.count('data-original-practice="2.12"') == 1
assert obj['official_title'] == 'Sampling Distributions and the Central Limit Theorem'
assert obj['learning_objectives'] == ['2.12.A'] and obj['skills'] == ['4.C']
assert set(obj['essential_knowledge']) == {f'2.12.A.{i}' for i in range(1, 5)}
assert {x for entry in obj['coverage'] for x in entry['ids']} == set(obj['essential_knowledge'])
for entry in obj['coverage']:
    assert '{' + entry['section'] + '}' in qmd
steps = ['data-sampling212="build"', 'data-sampling212="compare"',
         'what is the most important theorem in statistics', 'central limit theorem',
         'data-sampling212="shuffle"', '## Practice']
positions = [qmd.lower().index(step.lower()) for step in steps]
assert positions == sorted(positions)
assert 'offline' in qmd and 'Optional enrichment' in qmd
assert 'ap23-frq-statistics.pdf#page=18' in qmd and 'ap23-sg-statistics.pdf#page=35' in qmd
assert len(items) >= 8 and len({item['id'] for item in items}) == len(items)
assert all(i['rights'] == 'original' and i['hint'] and i['solution'] for i in items)
mc = [i for i in items if i['type'] == 'mc']
assert len(mc) == 8 and ''.join(i['answer'] for i in mc) == 'CDABACBD'
for i in mc:
    assert [option['label'] for option in i['options']] == list('ABCD')
    assert i['solution'].startswith('**' + i['answer'] + '.**')
assert not any(x in js.lower() for x in ('fetch(', 'xmlhttprequest', 'localstorage', 'sendbeacon', 'eval('))
subprocess.run(['node', '--check', str(js_path)], check=True)

counts = json.loads(re.search(r'const counts = (\[.*?\]);', js).group(1))
assert len(counts) == 12 and sum(counts) == 100000
assert sum(v * n for v, n in enumerate(counts, 1)) == 400000
assert sum(counts[:2]) < 50000 < sum(counts[:3])
pairs = list(product((2, 4, 6), repeat=2))
assert Counter(sum(p)/2 for p in pairs) == {2:1, 3:2, 4:3, 5:2, 6:1}
assert sum(sum(p) >= 10 for p in product((1, 3, 7), repeat=2)) == 3
d = Counter((sum(a) - (36 - sum(a))) / 4 for a in combinations(range(1,9), 4))
assert sum(d.values()) == 70 and max(d) == 4 and d[4] == 1
assert all(d[v] == d[-v] for v in d)
assert sum(2 * sum(a) - 16 >= 10 for a in combinations((1,2,5,8), 2)) == 1
cells = [float(v) for v in re.findall(r'(\d+\.\d+)%', qmd.split('{#exam212}')[1].split('<details')[0])]
expected = []
for j in range(5):
    for sigma in (5, 8, 12):
        upper = erf((j + 1) * 5 / (2 * sigma)) if j < 4 else 1
        expected.append(round(100 * (upper - erf(j * 5 / (2 * sigma))), 1))
assert cells == expected
print('Topic 2.12 discovery, CED, visitor data, exact distributions, range model and practice passed.')
