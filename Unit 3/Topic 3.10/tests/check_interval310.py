"""Validate the two-sample interval lesson and all its designs without browser dependencies."""
import json
from math import isclose, sqrt
from pathlib import Path
import re
from statistics import NormalDist

root = Path(__file__).resolve().parents[1]
qmd = (root / 'topic-3-10.qmd').read_text(encoding='utf-8')
js = (root / 'assets/interval310.js').read_text(encoding='utf-8')
obj = json.loads((root / 'objectives.json').read_text(encoding='utf-8'))

title = 'Constructing a Confidence Interval for the Difference Between Two Population Proportions'
assert obj['topic'] == '3.10' and obj['official_title'] == obj['title'] == title
assert qmd.startswith('# Topic 3.10 ' + title)
assert obj['source'].endswith('#page=107') and obj['source'] in qmd
assert obj['ced_printed_pages'] == [102, 103] and obj['pdf_zero_index_pages'] == [106, 107]
assert obj['learning_objectives'] == ['3.10.' + c for c in 'ABCD']
assert set(obj['skills']) == {'2.C', '3.E', '4.E'}
ids = {'3.10.' + s for s in 'A.1 A.2 B.1 B.1.i B.1.ii B.1.iii C.1 C.2 D.1 D.2'.split()}
assert set(obj['essential_knowledge']) == ids == {k for row in obj['coverage'] for k in row['ids']}
assert all('{' + row['section'] + '}' in qmd for row in obj['coverage'])
assert qmd.index('data-lab="twointerval"') < qmd.index('{#target310}') < qmd.index('{#calculate310}')
assert qmd.count('data-original-practice="3.10"') == 1 and '.u3-paper' in qmd
assert r'\frac{\hat p_1(1-\hat p_1)}{n_1}' in qmd and r'+\frac{\hat p_2(1-\hat p_2)}{n_2}' in qmd
assert 'first.variance + second.variance' in js

critical = {int(k): float(v) for k, v in re.findall(r'(\d\d): ([\d.]+)', js)}
assert set(critical) == {90, 95, 99}
for level, z in critical.items():
    assert z == round(NormalDist().inv_cdf(.5 + level / 200), 3)
    assert f'{z:.3f}' in qmd

# Use count arithmetic to independently reconstruct each variance.
def interval(a, b, level):
    def variance(group):
        x, n, _ = group
        return x * (n-x) / n**3
    d = a[0] / a[1] - b[0] / b[1]
    se = sqrt(variance(a) + variance(b))
    me = critical[level] * se
    return d, se, me, d-me, d+me


def failures(random, groups):
    checks = (random, all(n*10 <= pop for _, n, pop in groups),
              all(min(x, n-x) >= 10 for x, n, _ in groups))
    return [i for i, passed in enumerate(checks) if not passed]


harbour = (42, 200, 100000)
ridge = (18, 150, 60000)
studies = {
    'audit': (harbour, ridge, []),
    'double': ((84, 400, 100000), (36, 300, 60000), []),
    'voluntary': (harbour, ridge, [0]),
    'fraction': (harbour, (18, 150, 1200), [1]),
    'sparse': (harbour, (9, 150, 60000), [2]),
}
design_options = qmd.split('<select data-design>')[1].split('</select>')[0]
assert set(re.findall(r'option value="(\w+)"', design_options)) == set(studies)
assert not failures(True, [(10, 20, 200), (10, 100, 1000)])
assert failures(True, [(91, 100, 1000), ridge]) == [2]
cases = 0
for name, (a, b, failed) in studies.items():
    for first, second in [(a, b), (b, a)]:
        last_margin = 0
        for level in sorted(critical):
            cases += 1
            assert failures(name != 'voluntary', [first, second]) == failed
            if failed:
                continue
            d, se, me, lo, hi = interval(first, second, level)
            assert -.20 < lo < d < hi < .20 and isclose(d, (lo + hi)/2)
            assert me > last_margin and isclose(2*me, hi-lo)
            last_margin = me
            if name == 'double':
                assert isclose(me*sqrt(2), interval(harbour, ridge, level)[2])
            if level == 95 or (level == 99 and name == 'audit' and d > 0):
                if name == 'audit' or d > 0:
                    assert f'({lo:.4f},{hi:.4f})' in qmd
            if level == 95 and name == 'audit':
                assert f'{se:.5f}' in qmd and f'{me:.5f}' in qmd

# In the experiment the third field is unused because no sampling fraction is needed.
d, se, me, lo, hi = interval((64, 100, None), (48, 100, None), 90)
assert all(min(x, 100-x) >= 10 for x in (64, 48))
assert f'{se:.5f}' in qmd and f'{me:.5f}' in qmd and f'({lo:.4f},{hi:.4f})' in qmd
assert cases == 30
print('Topic 3.10 passed. CED map, 30 study settings, boundary conditions and randomized experiment.')
