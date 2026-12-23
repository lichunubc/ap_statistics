"""Check the 3.9 model, CED map, display bins and probability examples."""
from itertools import product
import json
from math import comb, floor, isclose, lcm, sqrt
from pathlib import Path
import re
from statistics import NormalDist

root = Path(__file__).resolve().parents[1]
qmd = (root/'topic-3-9.qmd').read_text(encoding='utf-8')
obj = json.loads((root/'objectives.json').read_text(encoding='utf-8'))
js = (root/'assets/difference39.js').read_text(encoding='utf-8')
assert obj['topic'] == '3.9'
assert obj['title'] == obj['official_title'] == 'Sampling Distributions for the Difference Between Sample Proportions'
assert qmd.startswith('# Topic 3.9 ' + obj['title'])
assert obj['source'].endswith('#page=105') and obj['source'] in qmd
assert obj['ced_printed_pages'] == [100,101] and obj['pdf_zero_index_pages'] == [104,105]
assert obj['learning_objectives'] == ['3.9.A','3.9.B','3.9.C']
assert set(obj['skills']) == {'3.D','4.D','4.E'}
knowledge = {'3.9.' + k for k in 'A.1 B.1 B.1.i B.1.ii B.2 B.3 C.1'.split()}
assert knowledge == set(obj['essential_knowledge']) == {k for row in obj['coverage'] for k in row['ids']}
assert all('{'+row['section']+'}' in qmd for row in obj['coverage'])
assert qmd.index('data-lab="difference"') < qmd.index('{#model39}') < qmd.index('{#conditions39}')
assert 'data-original-practice="3.9"' in qmd and '.u3-paper' in qmd
assert 'randomly assigns' in qmd and 'without replacement' in qmd and 'with replacement' in qmd

def options(key):
    body = re.search('<select data-'+key+r'\b[^>]*>(.*?)</select>',qmd,re.S)[1]
    return [float(v) for v in re.findall(r'<option[^>]*>([\d.]+)</option>',body)]

def spread(n,m,p=.20,q=.12):
    return sqrt(p*(1-p)/n + q*(1-q)/m)

assert options('n1') == options('n2') == [50,100,150,200,400]
assert options('p1') == options('p2') == [.05,.12,.20,.50,.95]
sizes = [int(n) for n in options('n1')]
rates = [round(100*p) for p in options('p1')]
passed = total = 0
for n,m,a,b in product(sizes,sizes,rates,rates):
    counts = [n*a,n*(100-a),m*b,m*(100-b)]
    p,q = a/100,b/100
    model_counts = (n*p, n*(1-p), m*q, m*(1-q))
    assert (min(counts)>=1000) == (min(model_counts)>=10-1e-10)
    passed += min(counts)>=1000
    assert isclose(sqrt((a*(100-a)/n + b*(100-b)/m)/10000),spread(n,m,p,q))
    assert spread(n,m,p,q)==spread(m,n,q,p)
    assert isclose((a-b)/100,p-q,abs_tol=1e-12)
    total+=1
assert (total,passed) == (625,324)

# Every full bin must contain the same number of lattice positions, including
# the central one. Rounding half-values away from zero would create a dip.
assert 'sign * Math.floor(delta*scale/den + .5)' in js
for n,m in product(sizes,repeat=2):
    scale = 50 if n==50 or m==50 or n==m==150 else 100
    lattice = lcm(n,m)
    assert lattice%scale == 0
    width = lattice//scale
    indices = [floor(k/width+.5) for k in range(-lattice,lattice+1)]
    assert all(indices.count(i)==width for i in range(1-scale,scale))
    assert min(indices)==-scale and max(indices)==scale
    # Swapping groups reflects a previously classified bin, including ties.
    for k in range(-lattice,lattice+1):
        delta = k*(n*m//lattice)
        assert floor(delta*scale/(n*m)+.5) == indices[k+lattice]

assert 200<=.10*100000 and 150<=.10*60000
paper = [x/200-y/150 for x,y in [(36,30),(40,18),(42,18),(50,12)]]
assert [round(x,2) for x in paper]==[-.02,.08,.09,.17] and isclose(sum(paper)/4,.08)
sd = spread(200,150)
assert isclose(sd**2,.001504)
z = -.08/sd
area = NormalDist().cdf(z)
for v in (sd,spread(400,150),sqrt(.000704),z,area):
    assert f'{v:.4f}' in qmd
assert isclose(spread(800,600),sd/2)
assert isclose(area,1-NormalDist().cdf(-z))
# The independent binomial model is discrete. Check the strict inequality
# separately from the normal approximation and the probability of ties.
def mass(n,p):
    return [comb(n,i)*p**i*(1-p)**(n-i) for i in range(n+1)]
h,r = mass(200,.2),mass(150,.12)
strict = sum(u*v for i,u in enumerate(h) for j,v in enumerate(r) if i*150 < j*200)
ties = sum(u*v for i,u in enumerate(h) for j,v in enumerate(r) if i*150 == j*200)
assert 0 < ties < strict and abs(strict-area)<.002
print(f'Topic 3.9 passed. {total} designs, {passed} pass all four counts. Exact reversal {strict:.5f}, normal {area:.5f}.')
