"""Check Topic 3.7's curriculum, contrasts and decisions independently of the browser."""
import json
from math import comb, exp, isclose, pi, sqrt
from pathlib import Path
import re
from statistics import NormalDist

root = Path(__file__).resolve().parents[1]
qmd = (root / 'topic-3-7.qmd').read_text(encoding='utf-8')
js = (root / 'assets/test37.js').read_text(encoding='utf-8')
obj = json.loads((root / 'objectives.json').read_text(encoding='utf-8'))

title = 'Carrying Out a Test for a Population Proportion'
assert obj['topic'] == '3.7' and obj['official_title'] == obj['title'] == title
assert qmd.startswith('# Topic 3.7 ' + title)
assert obj['source'].endswith('#page=101') and obj['source'] in qmd
assert obj['ced_printed_pages'] == [96, 97] and obj['pdf_zero_index_pages'] == [100, 101]
assert obj['learning_objectives'] == ['3.7.A', '3.7.B']
assert set(obj['skills']) == {'3.E', '4.G'}
ids = {'3.7.' + item for item in 'A.1 A.2 A.3 B.1 B.2 B.3 B.4 B.5 B.6'.split()}
assert set(obj['essential_knowledge']) == ids == {k for block in obj['coverage'] for k in block['ids']}
assert all('{' + b['section'] + '}' in qmd for b in obj['coverage'])
assert qmd.index('data-lab="test"') < qmd.index('{#statistic37}') < qmd.index('{#decision37}')
assert qmd.count('data-original-practice="3.7"') == 1 and '.u3-paper' in qmd
assert r'p-value $\le\alpha$' in qmd and r'p-value $>\alpha$' in qmd
assert 'area <= alpha' in js and '0.0504' in qmd
assert 'min="24" max="56" step="1" value="36"' in qmd

normal = NormalDist()
cdf = normal.cdf


def statistic(k, n=200, p0=.20):
    return (k-n*p0) / sqrt(n*p0*(1-p0))


def area(z, direction):
    return {'less':cdf(z), 'greater':cdf(-z), 'both':2*cdf(-abs(z))}[direction]


def series(z):
    """Validate the convergent normal-area series used by the activity."""
    term = total = z
    for j in range(1,41):
        term *= z*z/(2*j+1)
        total += term
    return .5 + exp(-z*z/2)*total/sqrt(2*pi)


assert 10*200 <= 100000 and 200*.20 == 40 and 200*.80 == 160
assert f'{sqrt(.2*.8/200):.5f}' in qmd
for k in (36,31,30,27,26):
    z = statistic(k)
    assert f'{cdf(z):.4f}' in qmd
    if k in (36,30):
        assert f'{z:.4f}' in qmd
assert f'{2*cdf(statistic(30)):.4f}' in qmd
assert f'{cdf(round(statistic(36),2)):.4f}' in qmd
assert '0.2735' in qmd and 547/2000 == .2735
# Independently check the size of the discrepancy discussed in the worked run.
exact = sum(comb(20000,k)*comb(80000,200-k) for k in range(37)) / comb(100000,200)
assert abs(exact-547/2000) < .003 and abs(exact-cdf(statistic(36))) > .03

# Verify every displayed z cutoff and each nominal test decision. The rejection
# region of this continuous model uses equality at the boundary.
rows = re.findall(r"'(0\.\d{2})': \[([\d.]+),([\d.]+)\]",js)
assert len(rows) == 3 and {float(r[0]) for r in rows} == {.01,.05,.10}
cases = 0
for level, single, double in rows:
    alpha = float(level)
    assert isclose(float(single), normal.inv_cdf(1-alpha), abs_tol=1e-9)
    assert isclose(float(double), normal.inv_cdf(1-alpha/2), abs_tol=1e-9)
    for k in range(24,57):
        z = statistic(k)
        assert abs(z) < 3 and abs(series(z)-cdf(z)) < 1e-14
        for side, crosses in [('less',z <= -float(single)),
                              ('greater',z >= float(single)),
                              ('both',abs(z) >= float(double))]:
            pvalue = area(z,side)
            assert (pvalue <= alpha) == crosses
            assert (round(pvalue,4) <= alpha) == crosses
            cases += 1
assert cases == 297
for level, boundary in [(.01,26),(.05,30),(.10,32)]:
    assert cdf(statistic(boundary)) <= level < cdf(statistic(boundary+1))
assert area(statistic(30),'less') < .05 < area(statistic(30),'both')
assert area(0,'both') == 1

assert 10*150 <= 6000 and 150*.08 == 12 and 150*.92 == 138
library_z = statistic(17,150,.08)
library_area = area(library_z,'both')
assert library_area > .05
for value in (17/150,library_z,library_area):
    assert f'{value:.4f}' in qmd
print(f'Topic 3.7 passed. Audit and library examples, {cases} model comparisons and CED mapping.')
