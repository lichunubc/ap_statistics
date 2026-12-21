"""Verify worked examples, sampling frame and claim decisions from the source files."""
from pathlib import Path
from statistics import NormalDist
import json
import math
import re

folder = Path(__file__).resolve().parents[1]
root = folder.parents[1]
lesson = (folder / 'topic-3-4.qmd').read_text(encoding='utf-8')
obj = json.loads((folder / 'objectives.json').read_text(encoding='utf-8'))
assert lesson.startswith('# Topic 3.4 ' + obj['official_title'])
assert obj['ced_printed_pages'] == [90, 91] and obj['source'] in lesson
assert obj['pdf_zero_index_pages'] == [94, 95]
assert set(obj['learning_objectives']) == {'3.4.A', '3.4.B', '3.4.C'}
ids = {'3.4.'+s for s in 'A.1 A.2 A.3 B.1 C.1 C.1.i C.1.ii C.1.iii C.2'.split()}
assert ids == set(obj['essential_knowledge']) == {k for c in obj['coverage'] for k in c['ids']}
assert all('{' + c['section'] + '}' in lesson for c in obj['coverage'])
assert lesson.index('data-lab="claim"') < lesson.index('{#interpret34}')
assert lesson.index('data-lab="coverage"') < lesson.index('**Interpret the level.**')
assert lesson.count('.u3-paper') == 2 and lesson.count('data-original-practice="3.4"') == 1

source = (root / 'Unit 2/Topic 2.12/assets/sampling212.js').read_text(encoding='utf-8')
counts = json.loads(re.search(r'const counts\s*=\s*(\[.*?\])', source, re.S)[1])
truth = sum(counts[6:]) / sum(counts)
assert sum(counts) == 100_000 and truth == .1669
critical = {c: round(NormalDist().inv_cdf((1+c/100)/2),3) for c in [90,95,99]}


def bounds(k, n, level=95):
    assert min(k, n-k) >= 10 and 10*n <= sum(counts)
    p = k/n
    m = critical[level] * math.sqrt(p*(1-p)/n)
    return (p-m, p+m)


rows = re.findall(r'^\| \$(\d+)\$ \| \$\(([\d.]+),([\d.]+)\)\$ \| (Yes|No) \|', lesson, re.M)
assert [int(r[0]) for r in rows] == [21,28,36,46,36]
for k, left, right, result in rows:
    lo, hi = bounds(int(k),200)
    assert (left,right) == (f'{lo:.4f}', f'{hi:.4f}')
    assert (lo <= truth <= hi) == (result == 'Yes')
assert sum(r[-1]=='Yes' for r in rows) == 3
for level, z in critical.items():
    lo, hi = bounds(36,200,level)
    values = [rf'{level}\%',f'{z:.3f}',f'{(hi-lo)/2:.4f}',f'{hi-lo:.4f}']
    assert '| ' + ' | '.join('$'+v+'$' for v in values) + ' |' in lesson
    for n in (200,800,1800):
        a, b = bounds(round(.18*n),n,level)
        assert math.isclose((b-a)/(hi-lo),math.sqrt(200/n))
        assert (b < .20) == (n == 1800 and level != 99)
        if level == 95 or (level == 99 and n == 1800):
            assert f'({a:.4f},{b:.4f})' in lesson
lo, hi = bounds(36,200)
assert .10 < lo < .15 < .20 < .22 < hi < .25
print('Topic 3.4 passed. Coverage, endpoints, width ratios and decisions checked.')
