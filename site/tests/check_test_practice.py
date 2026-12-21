"""Verify the two original one-proportion test banks without a browser or render."""
from collections import Counter
from math import ceil, comb, isclose
from pathlib import Path
from statistics import NormalDist
import json

ROOT = Path(__file__).resolve().parents[2]
BANKS = ROOT / 'Problem Bank' / 'original' / 'unit-3'
SEEN = set()


def questions(num, title, answer_key, codes):
    topic = f'3.{num}'
    bank = json.loads((BANKS / f'topic-3-{num}.json').read_text(encoding='utf-8'))
    assert (bank['topic'], bank['title']) == (topic, title)
    assert bank['schema_version'] == 1 and bank['bank_id'] == 'mhs-ap-statistics-original'
    qs = bank['items']
    assert [q['type'] for q in qs] == ['mc'] * 8 + ['written']
    ek_ids = {f'{topic}.{code}' for code in codes.split()}
    assert {e for q in qs for e in q['essential_knowledge']} == ek_ids
    assert Counter(q['answer'] for q in qs[:-1]) == Counter('AABBCCDD')
    for i, q in enumerate(qs, 1):
        assert q['id'] == f'MHS-U3-T3{num}-{i:03}' and q['id'] not in SEEN
        SEEN.add(q['id'])
        assert q['primary_topic'] == topic and q['rights'] == 'original'
        assert q['objectives'] and set(q['objectives']) == {
            '.'.join(e.split('.')[:3]) for e in q['essential_knowledge']
        }
        texts = [q['prompt'], q['hint'], q['solution']]
        if q['type'] == 'mc':
            key = answer_key[i - 1]
            assert q['answer'] == key and q['solution'].startswith(f'**{key}.**')
            assert [o['label'] for o in q['options']] == list('ABCD')
            assert len({o['text'] for o in q['options']}) == 4
            texts.extend(o['text'] for o in q['options'])
            feedback = [o['feedback'] for o in q['options'] if o['label'] != key]
            assert len(set(feedback)) == 3 and all(f and '$' not in f for f in feedback)
        else:
            assert '10 points' in q['rubric']
            assert all(f'**({part})**' in q[k] for k in ['prompt', 'solution'] for part in 'abcd')
        assert all(t.strip() and t.count('$') % 2 == 0 for t in texts), q['id']
    return qs


def chosen(q):
    return next(o['text'] for o in q['options'] if o['label'] == q['answer'])


a = questions(5, 'Setting Up a Test for a Population Proportion',
              'CADBADBC', 'A.1 A.2 B.1 B.2 B.3 C.1 C.1.i C.1.ii C.1.iii')
b = questions(6, 'p-Values', 'DBACBACD',
              'A.1 A.1.i A.1.ii A.1.iii A.2 A.2.i A.2.ii A.2.iii A.3 A.4 A.5')


def allowed(random, n, N, percent):
    return random and 10*n <= N and n*min(percent, 100-percent) >= 1000


def tail(n, k):
    """Probability of at most k successes in n independent fair trials."""
    return sum(comb(n, i) for i in range(k+1)) / 2**n


# Procedure, direction, and the boundary value.
assert str(18 / 150) in a[0]['solution'] and 'all' in chosen(a[0])
assert 'one-sample $z$-test for a population proportion' in chosen(a[1])
for q, direction in zip(a[2:5], ['p<0.16', r'p\ne0.24', 'p>0.04']):
    assert direction in chosen(q)
assert not allowed(True, 100, 5000, 8) and '8' in chosen(a[5])
designs = [(False, 100), (True, 100), (True, 99), (True, 101)]
assert [allowed(r, n, 1000, 90) for r, n in designs] == [False, True, False, False]
assert not any(allowed(True, n, 3200, 3) for n in range(1, 3201))
assert all(str(x) in chosen(a[7]) for x in (ceil(10/.03), 3200//10))
assert allowed(True, 200, 12000, 5) and 7 < 10 and 200*.05 == 10 and 200*.95 == 190
assert all(s in a[8]['solution'] for s in [str(7/200), 'p<0.05', 'q>0.95', '190'])

# Check model probabilities separately from the empirical proportions.
assert f'{tail(100,40):.3f}' in b[0]['prompt'] and 'at least' in chosen(b[0])
normal = NormalDist()
assert f'{normal.cdf(.8):.4f}' in chosen(b[1])
assert f'{2*normal.cdf(-.8):.4f}' in b[1]['options'][3]['text']
assert f'{2*normal.cdf(-1.5):.4f}' in chosen(b[2])
for q, count, runs, model in [
    (b[3], 14+7, 1000, tail(25,7)),
    (b[4], 115+148, 2000, tail(20,7)),
    (b[5], 143+136, 5000, 2*tail(100,40)),
]:
    assert str(count/runs) in chosen(q)
    assert abs(count-runs*model) < 3*(runs*model*(1-model))**.5
assert 115+148+1737 == 2000
assert .003 < .032 and 'R has stronger' in chosen(b[6])
assert isclose(1-.74, .26) and 'uncertain' in chosen(b[7])
left, centre, right = 92+74, 9676, 70+88
assert left+centre+right == 10000 and 80-30 == 50
assert abs(tail(80,30)-left/10000) < .001
for amount in [30/80, left/10000, (left+right)/10000]:
    assert str(amount) in b[8]['solution']
print('Topics 3.5 and 3.6 passed. 18 original items, 48 distractors, all CED IDs, conditions and tail calculations.')
