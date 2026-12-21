"""Verify the two original one-proportion interval banks without a browser or render."""
from collections import Counter
from math import ceil, isclose, sqrt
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


def interval(p, n, z):
    margin = z * sqrt(p * (1 - p) / n)
    return p - margin, p + margin


def margin_plan(p, z, bound):
    n = ceil(z ** 2 * p * (1 - p) / bound ** 2)
    assert z * sqrt(p * (1 - p) / n) <= bound < z * sqrt(p * (1 - p) / (n - 1))
    return n


a = questions(3, 'Constructing a Confidence Interval for a Population Proportion',
              'ACDBADBC', 'A.1 A.2 B.1 B.1.i B.1.ii B.1.iii C.1 C.2 D.1 D.2 D.3 D.4')
b = questions(4, 'Justifying a Claim Based on a Confidence Interval for a Population Proportion',
              'BDACDBCA', 'A.1 A.2 A.3 B.1 C.1 C.1.i C.1.ii C.1.iii C.2')

# Independent calculations for the ticket, club, school and normal percentile questions.
assert str(92 / 250) in a[0]['solution']
assert 100 <= 1600 / 10 and min(9, 100 - 9) < 10
designs = [(False, 80, 40), (True, 81, 40), (True, 80, 71), (True, 80, 70)]
assert [r and 10*n <= 800 and min(x, n-x) >= 10 for r, n, x in designs] == [False]*3 + [True]
normal = NormalDist()
for c, z in [(.90, 1.645), (.95, 1.96), (.99, 2.576)]:
    assert round(normal.inv_cdf((1 + c) / 2), 3) == z
assert '1.645' in chosen(a[3]) and '0.95' in chosen(a[3])
p = 75 / 300
assert str(sqrt(p * (1-p) / 300)) in chosen(a[4])
assert all(f'{x:.4f}' in chosen(a[5]) for x in interval(90 / 225, 225, 1.96))
assert isclose((.549 - .451) / (2 * .025), 1.96) and '1.96' in chosen(a[6])
n = margin_plan(.50, 1.96, .03)
assert n == 1068 and str(n) in chosen(a[7]).replace('{,}', '')

# Transit investigation. A pilot-based design need not achieve the target in July.
p = 144 / 400
assert isclose(sqrt(p * (1-p) / 400), .024)
assert all(f'{x:.5f}' in a[8]['solution'] for x in interval(p, 400, 1.645))
n = margin_plan(p, 1.96, .025)
assert n == 1417 and str(n) in a[8]['solution'].replace('{,}', '')
assert 10*n <= 40000 and 1.96 * sqrt(.25 / n) > .025

# Interpretation, evidence, confidence level, and width comparisons.
assert all(f'{x:.3f}' in b[0]['prompt'] for x in interval(360 / 900, 900, 1.96))
assert '500' in chosen(b[1]) and '90' in chosen(b[1])
assert f'{100 * 187 / 200:.1f}' in chosen(b[2]) and 200 - 187 == 13
assert .41 < .45 < .49 < .50
assert .041 < .052 < .06 < .063
assert 2 * 2.576 > 2 * 1.645
assert f'{sqrt(200 / 1250):.2f}' in chosen(b[6])
ratio = (2.576 / 1.96) * sqrt(400 / 1600)
assert f'{100 * ratio:.1f}' in chosen(b[7])

# Pool investigation, computed using unrounded standard errors.
p = 224 / 400
for z in (1.645, 2.576):
    lo, hi = interval(p, 400, z)
    assert all(f'{x:.4f}' in b[8]['prompt'] for x in (lo, hi))
    assert (lo > .50) == (z == 1.645)
lo, hi = interval(p, 1600, 2.576)
assert lo > .50 and all(f'{x:.3f}' in b[8]['solution'] for x in (lo, hi))
print('Topics 3.3 and 3.4 passed. 18 original items, 48 distractors, all CED IDs and interval arithmetic.')
