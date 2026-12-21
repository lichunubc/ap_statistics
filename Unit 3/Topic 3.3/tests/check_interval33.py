"""Check the one-proportion interval lesson and sample-size calculations."""
from fractions import Fraction
from html.parser import HTMLParser
from itertools import product
import json
import math
from pathlib import Path
import re
from statistics import NormalDist

folder = Path(__file__).resolve().parents[1]
qmd = (folder / 'topic-3-3.qmd').read_text(encoding='utf-8')
obj = json.loads((folder / 'objectives.json').read_text(encoding='utf-8'))
js = (folder / 'assets/interval33.js').read_text(encoding='utf-8')
assert obj['topic'] == '3.3'
assert obj['title'] == obj['official_title'] == 'Constructing a Confidence Interval for a Population Proportion'
assert qmd.startswith('# Topic 3.3 ' + obj['title'])
assert obj['ced_printed_pages'] == [88, 89] and obj['pdf_zero_index_pages'] == [92, 93]
assert obj['source'].endswith('#page=93') and obj['source'] in qmd
assert set(obj['learning_objectives']) == {'3.3.' + x for x in 'ABCD'}
assert set(obj['skills']) == {'2.C', '4.E', '3.E'}
ids = {'3.3.' + x for x in 'A.1 A.2 B.1 B.1.i B.1.ii B.1.iii C.1 C.2 D.1 D.2 D.3 D.4'.split()}
assert set(obj['essential_knowledge']) == ids
assert {ek for entry in obj['coverage'] for ek in entry['ids']} == ids
assert all('{' + entry['section'] + '}' in qmd for entry in obj['coverage'])
assert qmd.count('data-original-practice="3.3"') == 1
assert qmd.index('data-lab="interval"') < qmd.index('{#choose33}') < qmd.index('{#calculate33}')
assert '.u3-paper' in qmd and 'template class="u3-formulae"' in qmd


class Settings(HTMLParser):
    """Read the selectable values from the activity itself."""
    def __init__(self):
        super().__init__()
        self.values = {}
        self.current = None

    def handle_starttag(self, tag, attrs):
        if tag == 'select':
            self.current = next(key[5:] for key, _ in attrs if key.startswith('data-'))
            self.values[self.current] = []
        elif tag == 'option' and self.current:
            self.values[self.current].append(dict(attrs)['value'])

    def handle_endtag(self, tag):
        if tag == 'select':
            self.current = None


parser = Settings()
parser.feed(qmd)
values = parser.values
sizes = list(map(int, values['n']))
assert sizes == [50, 100, 200, 800, 2000]
assert values['prior'] == ['none', 'pilot']
assert values['goal'] == ['2', '3', '4', '5']
assert values['level'] == ['90', '95', '99']
p = Fraction(36, 200)
assert p == Fraction(144, 800) == Fraction(18, 100)
assert all((n*p).denominator == 1 and 10*n <= 100000 for n in sizes)
assert [n for n in sizes if min(n*p, n*(1-p)) < 10] == [50]

normal = NormalDist()
critical = {c: Fraction(round(normal.inv_cdf((100+c)/200) * 1000), 1000) for c in (90,95,99)}
assert all(f'{c}: {float(z)}' in js for c,z in critical.items())


def interval(n, c):
    se = math.sqrt(p * (1-p) / n)
    margin = float(critical[c]) * se
    return float(p)-margin, float(p)+margin


for n in sizes[1:]:
    intervals = [interval(n, c) for c in critical]
    assert all(0 < lo < float(p) < hi < .36 for lo, hi in intervals)
    assert intervals[2][0] < intervals[1][0] < intervals[0][0]
    assert intervals[2][1] > intervals[1][1] > intervals[0][1]
    for c in critical:
        lo, hi = interval(n, c)
        assert math.isclose((lo + hi) / 2, float(p))
lo, hi = interval(200, 95)
assert math.isclose(interval(800, 95)[1] - interval(800, 95)[0], (hi - lo) / 2)
se = math.sqrt(p*(1-p)/200)
for expression in [f'{se:.5f}', f'{(hi-lo)/2:.5f}', f'{(hi-lo)*100:.2f}', f'{(hi-lo)*50:.2f}',
                   f'{lo*100:.2f}', f'{hi*100:.2f}']:
    assert expression in qmd, expression

# Recompute each paper row from its sample size and confidence level.
rows = re.findall(r'^\| \$(\d+)\$ \| \$(\d+)\\%\$ \| \$\(([\d.]+),([\d.]+)\)\$', qmd, re.M)
assert len(rows) == 3
for size, percent, left, right in rows:
    assert [left, right] == [f'{v:.4f}' for v in interval(int(size), int(percent))]

# Every proposed minimum meets the target, while one fewer visit falls short.
for c, points, prior in product(critical, map(int,values['goal']), [p,Fraction(1,2)]):
    target = Fraction(points, 100)
    factor = critical[c]**2 * prior * (1-prior)
    bound = factor / target**2
    minimum = math.ceil(bound)
    assert factor / minimum <= target**2 < factor / (minimum-1)
    assert minimum <= 10000
    if points == 3 and c == 95:
        assert str(minimum) in qmd.replace('{,}', ''), minimum
        shown = f'{float(bound):.4f}' if prior == p else f'{float(bound):.2f}'
        assert shown in qmd

exact = normal.inv_cdf(.975)**2 * float(p * (1-p)) / .03**2
assert math.ceil(exact) == 630 and f'{exact:.5f}' in qmd
print('Topic 3.3 passed. Curriculum, count boundaries, interval endpoints and all 24 plans.')
