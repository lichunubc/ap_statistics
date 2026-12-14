"""Verify chapter coverage and compare normal arithmetic against Python's standard library."""
import json
from math import comb, isclose
from pathlib import Path
from statistics import NormalDist
import subprocess
from xml.etree import ElementTree

topic = Path(__file__).resolve().parents[1]
root = topic.parents[1]
lesson = (topic / 'topic-2-11.qmd').read_text(encoding='utf-8')
objectives = json.loads((topic / 'objectives.json').read_text(encoding='utf-8'))
items = json.loads((root / 'Problem Bank/original/unit-2/topic-2-11.json').read_text(encoding='utf-8'))['items']
assert lesson.startswith('# Topic 2.11 The Normal Distribution')
assert lesson.count('## Practice') == lesson.count('data-original-practice="2.11"') == 1
assert lesson.count('<details class="solution">') >= 5
assert objectives['learning_objectives'] == ['2.11.' + c for c in 'ABCDEF']
assert {ek for row in objectives['coverage'] for ek in row['ids']} == set(objectives['essential_knowledge'])
for row in objectives['coverage']:
    assert '{' + row['section'] + '}' in lesson
assert len(items) >= 8 and len(items) == len({q['id'] for q in items})
assert ''.join(q['answer'] for q in items[:8]) == 'BDACBDAC'
for q in items:
    assert q['rights'] == 'original' and q['solution'] and q['hint']
    assert set(q['objectives']) <= set(objectives['learning_objectives'])
    if q['type'] == 'mc':
        assert ''.join(o['label'] for o in q['options']) == 'ABCD'
        assert q['answer'] in 'ABCD'
for image in ['normal211-rule.svg', 'normal211-shading.svg']:
    ElementTree.parse(topic / 'assets' / image)
    assert image in lesson

model = NormalDist(500, 12)
assert round(model.cdf(518) - model.cdf(488), 4) == .7745
assert round(model.cdf(500.5) - model.cdf(499.5), 4) == .0332
assert [round(model.inv_cdf(p), 2) for p in [.05, .1, .9, .95, .975]] == [480.26, 484.62, 515.38, 519.74, 523.52]
assert round(18/1.956, 2) == 9.2 and round(84+.674*18/1.956, 2) == 90.2
p = 1 - NormalDist(109, 16).cdf(120)
assert round(p, 4) == .2459
assert round(1-sum(comb(10, k)*p**k*(1-p)**(10-k) for k in range(3)), 4) == .462
assert round(.68 + (.95-.68)/2, 3) == .815
assert round(NormalDist(12, 2).cdf(15)-NormalDist(12, 2).cdf(8), 5) == .91044
assert round(NormalDist(820, 30).inv_cdf(.92)) == 862
assert [round(NormalDist(40, 3).inv_cdf(p), 2) for p in (.02, .98)] == [33.84, 46.16]
assert round(100*(NormalDist().cdf(1.5)-NormalDist().cdf(1.25)), 1) == 3.9
assert round(8/1.282, 2) == 6.24

script = topic / 'assets/normal211.js'
subprocess.run(['node', '--check', str(script)], check=True)
# Exercise the same private helper functions without adding a public API to the page.
helpers = script.read_text(encoding='utf-8').split('document.querySelectorAll(')[0]
harness = """
console.log(JSON.stringify({
  areas: Array.from({length: 211}, (_,i) => cdf((i-105)/20)),
  cutoffs: Array.from({length: 399}, (_,i) => inverse((i+1)/400)),
  events: ['left','right','between','outside'].map(kind => {
    const levels = bounds(kind, 0.137);
    return probability(kind, levels.map(p => cdf(inverse(p))));
  })
}));
})();
"""
results = json.loads(subprocess.check_output(['node', '-'], input=(helpers + harness).encode()))
for i, value in enumerate(results['areas']):
    assert isclose(value, NormalDist().cdf((i-105)/20), abs_tol=1e-9)
for i, value in enumerate(results['cutoffs']):
    assert isclose(value, NormalDist().inv_cdf((i+1)/400), abs_tol=1e-7)
assert all(isclose(value, .137, abs_tol=1e-10) for value in results['events'])
print('Topic 2.11 coverage, practice, example arithmetic, CDF and inverse checks passed.')
