"""Coverage, arithmetic, practice and model checks for Topic 2.10."""
from pathlib import Path
from math import comb, isclose, sqrt
import json
import subprocess

topic = Path(__file__).resolve().parents[1]
root = topic.parents[1]
qmd = (topic / 'topic-2-10.qmd').read_text(encoding='utf-8')
mapping = json.loads((topic / 'objectives.json').read_text(encoding='utf-8'))
bank = json.loads((root / 'Problem Bank/original/unit-2/topic-2-10.json').read_text(encoding='utf-8'))
assert qmd.startswith('# Topic 2.10 The Binomial Distribution')
assert qmd.count('## Practice') == 1 and 'data-original-practice="2.10"' in qmd
assert set(mapping['learning_objectives']) == {'2.10.' + c for c in 'ABCDE'}
assert set(mapping['essential_knowledge']) == {o + '.1' for o in mapping['learning_objectives']}
assert set(mapping['skills']) == {'4.B', '3.D', '4.D', '3.C'}
covered = set()
for section in mapping['coverage']:
    assert '{' + section['section'] + '}' in qmd
    covered.update(section['ids'])
assert covered == set(mapping['essential_knowledge'])
for summary in ('Why divide', 'Why does the formula', 'Why shift', 'Optional derivation'):
    assert '<summary>' + summary in qmd
assert bank['topic'] == '2.10'
assert len(set(item['id'] for item in bank['items'])) == len(bank['items']) >= 8
assert ''.join(q['answer'] for q in bank['items'][:8]) == 'BDACBDCA'
for q in bank['items'][:8]:
    assert q['rights'] == 'original' and q['hint'] and q['solution']
    assert [opt['label'] for opt in q['options']] == list('ABCD')
    assert q['solution'].startswith('**' + q['answer'] + '.**')
    assert set(q['objectives']) <= set(mapping['learning_objectives'])

def pmf(n, p):
    return [comb(n, k) * p**k * (1-p)**(n-k) for k in range(n+1)]

# Check the actual browser recurrence against the formula at every UI setting.
source = topic / 'assets/binomial210.js'
js = source.read_text(encoding='utf-8')
assert not any(s in js.lower() for s in ('fetch(', 'xmlhttprequest', 'localstorage', 'sendbeacon', 'eval('))
subprocess.run(['node', '--check', str(source)], check=True)
recurrence = js[js.index('function masses('):js.index('function prob(')]
exercise = """
for (let n=1;n<=20;n++) {
  for(let t=0;t<=20;t++) console.log(JSON.stringify([n,t,masses(n,t/20)]));
}
"""
lines = subprocess.check_output(['node', '-e', recurrence + exercise], text=True).splitlines()
assert len(lines) == 420
for line in lines:
    n, t, values = json.loads(line)
    p = t/20
    assert len(values) == n+1 and min(values) >= 0 and isclose(sum(values), 1)
    assert all(isclose(x, y) for x, y in zip(values, pmf(n, p)))
    assert isclose(sum(k*x for k,x in enumerate(values)), n*p)
    assert isclose(sum((k-n*p)**2*x for k,x in enumerate(values)), n*p*(1-p))
v = pmf(5, .7)
assert [round(x, 5) for x in v] == [.00243, .02835, .13230, .30870, .36015, .16807]
assert [round(sum(v[:k+1]), 5) for k in range(6)] == [.00243,.03078,.16308,.47178,.83193,1]
assert isclose(sum(v[2:5]), .80115) and isclose(sum(v[3:]), .83692)
assert isclose(sum(v[4:]), .52822) and isclose(sum(v[1:]), .99757)
assert round(sum(pmf(20,.10)[4:]), 5) == .13295
assert isclose(pmf(6,.4)[2], .31104)
assert isclose(77/500, .154)
assert round(sum(pmf(8,.25)[2:5]), 6) == .605621
assert round(sum(pmf(8,.25)[3:]), 4) == .3215
assert round(sqrt(12*.8*.2), 2) == 1.39
assert round(sqrt(10*.3*.7), 2) == 1.45
assert isclose(10*.4*.6, 2.4)
print('Topic 2.10 coverage, worked arithmetic, practice and 420 binomial models passed.')
