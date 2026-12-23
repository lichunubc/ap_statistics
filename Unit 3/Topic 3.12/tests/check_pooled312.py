"""Verify pooled expected counts, study designs and hypotheses without a browser."""
from fractions import Fraction
from itertools import product
from pathlib import Path
import json
import re

topic = Path(__file__).resolve().parents[1]
qmd = (topic/'topic-3-12.qmd').read_text()
js = (topic/'assets/pooled312.js').read_text()
obj = json.loads((topic/'objectives.json').read_text())
assert obj['topic'] == '3.12' and obj['ced_printed_pages'] == [106,107]
assert obj['learning_objectives'] == ['3.12.A','3.12.B','3.12.C']
assert set(obj['essential_knowledge']) == {
    '3.12.A.1','3.12.A.2','3.12.B.1','3.12.C.1','3.12.C.1.i','3.12.C.1.ii','3.12.C.1.iii'}
assert set(obj['essential_knowledge']) == {k for group in obj['coverage'] for k in group['ids']}
assert all('{'+g['section']+'}' in qmd for g in obj['coverage'])
assert qmd.startswith('# Topic 3.12 '+obj['title']+'\n')
assert 'data-original-practice="3.12"' in qmd

def choices(key):
    menu=qmd.split('<select data-'+key+'>')[1].split('</select>')[0]
    return re.findall(r'option value="([a-z]+)"',menu)

cases = {
    'audit': (42,200,18,150),
    'sparse': (10,200,10,150),
    'boundary': (12,200,8,200),
    'fraction': (42,200,18,150),
    'voluntary': (42,200,18,150),
    'maps': (64,100,48,100),
}
assert set(choices('study')) == set(cases)
assert choices('question') == ['greater','less','different']
data = js.partition('const designs = {')[2].partition('};')[0]
for name,counts in cases.items():
    src=re.search(name+r':\s*\[([\d, ]+)\]',data)[1]
    assert tuple(map(int,src.split(','))) == counts

def pool(x,n,y,m):
    p = Fraction(x+y,n+m)
    return p, [n*p,n*(1-p),m*p,m*(1-p)]

tested = 0
for name,question,reverse in product(cases,choices('question'),(False,True)):
    x,n,y,m=cases[name]
    keys='NO' if name=='maps' else 'HR'
    p,expected=pool(x,n,y,m)
    if reverse:
        x,n,y,m=y,m,x,n
        keys=keys[::-1]
        assert pool(x,n,y,m)==(p,expected[2:]+expected[:2])
    assert sum(expected)==n+m and expected[0]+expected[2]==x+y
    signs={'greater':('<' if reverse else '>'),'less':('>' if reverse else '<'),'different':r'\ne '}
    for index,relation in [('0','='),('a',signs[question])]:
        assert f'H_{index}:p_{keys[0]}-p_{keys[1]}{relation}0' in qmd
    adequate=min(expected)>=10
    fraction=name=='maps' or (n<=10000 and m<=(120 if name=='fraction' else 6000))
    assert (name!='voluntary' and fraction and adequate)==(name in ('audit','boundary','maps'))
    tested+=1
p,audit=pool(*cases['audit'])
assert p==Fraction(6,35) and p!=Fraction(33,200)
assert all(f'{float(v):.2f}' in qmd for v in audit)
assert min(pool(*cases['sparse'])[1])==Fraction(60,7)
assert pool(*cases['boundary'])[1]==[10,190,10,190]
assert pool(*cases['maps'])[1]==[56,44,56,44]
# Catch rounding across the cutoff, even if the displayed value is 10.00.
_,near=pool(11,5001,9,5000)
assert min(near)<10 and round(float(min(near)),2)==10
assert 'numerator>=10*size' in js
assert tested==36
print('Topic 3.12 passed. Six studies, 36 plans, exact expected counts and curriculum mapping.')
