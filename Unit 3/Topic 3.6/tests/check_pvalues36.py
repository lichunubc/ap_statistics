"""Independently verify the worked null distribution, normal areas and CED mapping."""
from collections import Counter
import json
import re
from math import comb, isclose
from pathlib import Path
from statistics import NormalDist

folder = Path(__file__).resolve().parents[1]
qmd = (folder/'topic-3-6.qmd').read_text(encoding='utf-8')
js = (folder/'assets/pvalues36.js').read_text(encoding='utf-8')
obj = json.loads((folder/'objectives.json').read_text(encoding='utf-8'))
assert qmd.startswith('# Topic 3.6 ' + obj['official_title'])
assert obj['ced_printed_pages'] == [94,95] and obj['source'] in qmd
assert obj['pdf_zero_index_pages'] == [98,99]
assert obj['skills'] == ['4.F'] and obj['learning_objectives'] == ['3.6.A']
ek = {'3.6.A.'+item for item in '1 1.i 1.ii 1.iii 2 2.i 2.ii 2.iii 3 4 5'.split()}
assert set(obj['essential_knowledge']) == {k for c in obj['coverage'] for k in c['ids']} == ek
assert all('{' + row['section'] + '}' in qmd for row in obj['coverage'])
assert qmd.index('data-lab="null"') < qmd.index('{#meaning36}') < qmd.index('data-lab="normal"')
assert qmd.count('data-original-practice="3.6"') == 1 and qmd.count('.u3-paper') == 2

# Exact integer comparisons against the remaining long and total visits. Only
# the worked run is seeded. The ordinary "Add" buttons use new random draws.
seed = 20261221
modulus = 2147483647
counts = Counter()
for _ in range(2000):
    k = 0
    for i in range(200):
        seed = (16807*seed) % modulus
        k += seed*(100000-i) < (20000-k)*modulus
    counts[k] += 1
assert sum(counts.values()) == 2000 and '20261221' in js
groups = [sum(v for k,v in counts.items() if k<36),counts[36],
          sum(v for k,v in counts.items() if 36<k<44),sum(v for k,v in counts.items() if k>=44)]
assert groups == [451,96,929,524] and all(str(v) in qmd for v in groups)
left = sum(groups[:2])
right = 2000-groups[0]
both = left+groups[-1]
assert left+right == 2000+counts[36]
assert both == sum(v for k,v in counts.items() if abs(k-40)>=4)
assert sum(v for k,v in counts.items() if k<=28) == 36
for value in (left,right,both):
    assert (format(value,',')+'/2,000').replace(',','{,}') in qmd
assert f'{left/2000:.4f}' in qmd and '0.018' in qmd

# The hypergeometric distribution is used for validation only. Simulated
# fractions should be close to its probabilities, not identically equal.
denominator = comb(100000,200)
prob = [comb(20000,x)*comb(80000,200-x)/denominator for x in range(201)]
assert isclose(sum(prob),1) and isclose(sum(i*p for i,p in enumerate(prob)),40)
for f, exact in [(left,sum(prob[:37])), (right,sum(prob[36:])),
                 (both,sum(prob[:37])+sum(prob[44:])), (36,sum(prob[:29]))]:
    assert abs(f/2000-exact) < 3*(exact*(1-exact)/2000)**.5

std = NormalDist()
for z in (1.5,2):
    supplied = float(re.search(rf'{z}:(\.[0-9]+)',js)[1])
    assert isclose(supplied,std.cdf(-z),abs_tol=1e-14)
for q in [std.cdf(-1.5),std.cdf(1.5),2*std.cdf(-1.5)]:
    assert f'{q:.4f}' in qmd
for count in (357,345):
    z = (count-360)/6
    assert f'{std.cdf(z):.4f}' in qmd
print('Topic 3.6 passed. Replayed 2,000 SRS counts and checked discrete and normal probabilities.')
