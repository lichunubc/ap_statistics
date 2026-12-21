"""Check the one-proportion error examples and all normal-model power designs."""
from html.parser import HTMLParser
from itertools import product
import json
from math import isclose, sqrt
from pathlib import Path
from statistics import NormalDist

folder = Path(__file__).resolve().parents[1]
qmd = (folder/'topic-3-8.qmd').read_text(encoding='utf-8')
obj = json.loads((folder/'objectives.json').read_text(encoding='utf-8'))
js = (folder/'assets/power38.js').read_text(encoding='utf-8')
assert obj['topic']=='3.8' and obj['official_title']==obj['title']=='Potential Errors When Performing Tests'
assert qmd.startswith('# Topic 3.8 '+obj['title']) and obj['source'] in qmd
assert obj['ced_printed_pages']==[98,99] and obj['pdf_zero_index_pages']==[102,103]
assert set(obj['skills'])=={'2.D','3.C','4.D'}
assert obj['learning_objectives']==['3.8.'+c for c in 'ABCD']
ek={'3.8.'+s for s in 'A.1 A.2 A.3 B.1 B.2 C.1 C.1.i C.1.ii C.1.iii C.1.iv D.1 D.2 D.3'.split()}
assert set(obj['essential_knowledge'])=={i for c in obj['coverage'] for i in c['ids']}==ek
assert all('{' + c['section'] + '}' in qmd for c in obj['coverage'])
assert qmd.index('data-lab="errors"')<qmd.index('{#classify38}')<qmd.index('data-lab="power"')
assert qmd.count('data-original-practice="3.8"')==1 and qmd.count('.u3-paper')==2


class Choices(HTMLParser):
    def __init__(self):
        super().__init__()
        self.select=None
        self.table={}
    def handle_starttag(self,tag,attrs):
        if tag=='select':
            self.select=next(k[5:] for k,v in attrs if k.startswith('data-'))
            self.table[self.select]=[]
        elif tag=='option':
            self.option=dict(attrs).get('value')
    def handle_data(self,txt):
        if self.select and txt.strip():
            self.table[self.select].append(self.option or txt.strip())
    def handle_endtag(self,tag):
        if tag=='select':
            self.select=None


menu=Choices()
menu.feed(qmd)
assert menu.table['truth']==['null','alternative']
sizes=list(map(int,menu.table['n']))
rates=list(map(float,menu.table['rate']))
levels=list(map(float,menu.table['level']))
assert sizes==[100,200,400,800] and rates==[.18,.16,.14,.12] and levels==[.01,.05,.10]
null=.20
normal=NormalDist()


def model(n,p):
    return NormalDist(p,sqrt(p*(1-p)/n))


for k,decision in [(30,True),(36,False)]:
    probability=model(200,null).cdf(k/200)
    assert (probability<=.05) == decision
    assert f'{probability:.4f}' in js and f'{probability:.4f}' in qmd
for key,label in [('reject-null','Type I error'),('retain-alternative','Type II error'),
                  ('reject-alternative','Correct decision'),('retain-null','Correct decision')]:
    assert f"'{key}':['{label}'" in js
power={}
for n,p,alpha in product(sizes,rates,levels):
    assert n<=10000 and min(n*p,n*(1-p),n*null,n*(1-null))>=10
    cutoff=model(n,null).inv_cdf(alpha)
    assert isclose(model(n,null).cdf(cutoff),alpha)
    power[n,p,alpha]=model(n,p).cdf(cutoff)
    assert 0<alpha<power[n,p,alpha]<1
    if n>100:
        assert power[n,p,alpha]>power[n//2,p,alpha]
    if p!=rates[0]:
        assert power[n,p,alpha]>power[n,rates[rates.index(p)-1],alpha]
    if alpha!=levels[0]:
        assert power[n,p,alpha]>power[n,p,levels[levels.index(alpha)-1]]
assert len(power)==48
for n,alpha in [(200,.05),(200,.01),(400,.05)]:
    a=power[n,.14,alpha]
    assert f'{a:.4f}' in qmd and f'{1-a:.4f}' in qmd
assert min(n for n in sizes if power[n,.14,.05]>=.9)==400
assert f'{power[200,.18,.05]:.4f}' in qmd
assert f'{model(200,null).inv_cdf(.05):.4f}' in qmd
assert f'{model(200,.14).stdev:.5f}' in qmd
assert 1-power[800,.12,.10]<.0001 and 'nearzero38' in qmd
print('Topic 3.8 passed. Verified four outcomes, 48 power settings and the worked calculations.')
