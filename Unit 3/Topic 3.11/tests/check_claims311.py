"""Check Topic 3.11 against the original audit and both known sampling laws."""
import json
from math import comb, isclose, sqrt
from pathlib import Path
import re
from statistics import NormalDist

root = Path(__file__).resolve().parents[1]
obj = json.loads((root / 'objectives.json').read_text(encoding='utf-8'))
qmd = (root / 'topic-3-11.qmd').read_text(encoding='utf-8')
js = (root / 'assets/claims311.js').read_text(encoding='utf-8')
guide = (root / 'README.md').read_text(encoding='utf-8')

title = 'Justifying a Claim Based on a Confidence Interval for the Difference Between Two Population Proportions'
assert obj['topic'] == '3.11' and obj['title'] == obj['official_title'] == title
assert qmd.startswith('# Topic 3.11 ' + title)
assert obj['source'] in qmd and obj['source'].endswith('#page=109')
assert obj['ced_printed_pages'] == [104, 105] and obj['pdf_zero_index_pages'] == [108, 109]
assert obj['learning_objectives'] == ['3.11.A', '3.11.B']
ids = {'3.11.' + x for x in ('A.1', 'A.2', 'A.3', 'B.1')}
assert set(obj['essential_knowledge']) == ids == {s for row in obj['coverage'] for s in row['ids']}
assert obj['skills'] == ['4.F', '4.G']
assert all('{' + row['section'] + '}' in qmd for row in obj['coverage'])
assert qmd.index('data-lab="claims"') < qmd.index('{#meaning311}') < qmd.index('data-lab="coverage311"')
assert qmd.count('data-original-practice="3.11"') == 1 and qmd.count('.u3-paper') == 2
assert all(s in js for s in ['sample(200,.20)', 'sample(150,.12)', 'Math.min(h,200-h,r,150-r)<10',
                             'const gap = 0.08', 'lo <= gap && gap <= hi', 'interval(42,18,level.value)'])

z = {int(k): float(v) for k,v in re.findall(r'(\d\d): ([\d.]+)', js)}
assert z == {k: round(NormalDist().inv_cdf(.5+k/200),3) for k in (90,95,99)}
thresholds = re.findall(r'value="(\d+)"', qmd.split('<select data-cut>')[1].split('</select>')[0])
assert thresholds == ['0','2','5','18']


def bounds(h, r, confidence):
    d = (150*h-200*r)/30000
    margin = z[confidence]*sqrt(h*(200-h)/200**3 + r*(150-r)/150**3)
    return d-margin,d+margin


def check_claim(low, high, cutoff, direction):
    if low <= cutoff <= high:
        return 'inconclusive'
    if direction == 'different' or (direction == 'greater') == (low > cutoff):
        return 'supported'
    return 'opposite'


trials = 0
reverse = {'greater':'less', 'less':'greater', 'different':'different'}
for level in z:
    lo, hi = bounds(42,18,level)
    assert isclose((lo+hi)/2,.09)
    assert -.2 < lo < hi < .2
    assert f'({lo:.4f},{hi:.4f})' in guide
    for threshold in thresholds:
        target = int(threshold)/100
        for direction, reflected in reverse.items():
            claim = check_claim(lo,hi,target,direction)
            assert check_claim(-hi,-lo,-target,reflected) == claim
            trials += 2
assert trials == 72
lo,hi = bounds(42,18,95)
assert f'({lo:.4f},{hi:.4f})' in qmd and f'({-hi:.4f},{-lo:.4f})' in qmd
assert check_claim(lo,hi,0,'greater') == 'supported'
assert check_claim(lo,hi,.05,'greater') == 'inconclusive'
assert check_claim(lo,hi,.18,'greater') == 'opposite'
assert check_claim(lo,hi,lo,'greater') == check_claim(lo,hi,hi,'less') == 'inconclusive'
assert check_claim(*bounds(42,18,99),0,'different') == 'inconclusive'

# Check the paper investigation and link to the earlier randomized experiment.
paper = [(42,18),(34,24),(30,28)]
for h,r in paper:
    low, high = bounds(h,r,95)
    assert f'({low:.4f},{high:.4f})' in qmd
assert [sum(lo <= .08 <= hi for lo,hi in (bounds(h,r,c) for h,r in paper))
        for c in sorted(z)] == [1,2,2]
margin = z[90] * sqrt(64*36/100**3 + 48*52/100**3)
assert f'({.16-margin:.4f},{.16+margin:.4f})' in qmd
assert 0 < .16-margin < .10 < .16+margin

# Sum the independent binomial masses. Screen both groups first, exactly as in
# the lab, then divide by the probability of getting a qualifying sample pair.
def mass(n,p):
    return {k:comb(n,k)*p**k*(1-p)**(n-k) for k in range(10,n-9)}


harbour, ridge = mass(200,.20), mass(150,.12)
qualified = sum(harbour.values())*sum(ridge.values())
assert isclose(qualified,.9888662729,abs_tol=1e-9)
assert f'{100*(1-qualified):.2f}%' in guide
rates = {}
for level in sorted(z):
    captures = 0
    for h, ph in harbour.items():
        for r, pr in ridge.items():
            low, high = bounds(h,r,level)
            if low <= .08 <= high:
                captures += ph*pr
    rates[level] = captures/qualified
    assert abs(rates[level]-level/100) < .005
    assert f'{rates[level]*100:.2f}%' in guide
assert rates[90] < rates[95] < rates[99]
print('Topic 3.11 passed. CED map, 72 settings, audit, experiment and conditional coverage',
      ', '.join(f'{rates[k]*100:.2f}%' for k in rates))
