"""Validate practice on confidence interval claims and two-proportion test setup."""
from collections import Counter
import json
from math import isclose, sqrt
from fractions import Fraction
from pathlib import Path
from statistics import NormalDist

ROOT = Path(__file__).resolve().parents[2]
BANKS = ROOT / 'Problem Bank' / 'original' / 'unit-3'
SEEN = set()


def questions(number, title, key, codes):
    topic = f'3.{number}'
    bank = json.loads((BANKS / f'topic-3-{number}.json').read_text(encoding='utf-8'))
    assert (bank['topic'], bank['title']) == (topic, title)
    assert bank['schema_version'] == 1 and bank['bank_id'] == 'mhs-ap-statistics-original'
    qs = bank['items']
    assert [q['type'] for q in qs] == ['mc'] * 8 + ['written']
    ids = {f'{topic}.{code}' for code in codes.split()}
    assert {e for q in qs for e in q['essential_knowledge']} == ids
    objectives = json.loads((ROOT / 'Unit 3' / f'Topic {topic}' / 'objectives.json').read_text())
    assert ids == set(objectives['essential_knowledge'])
    assert objectives['title'] == title
    assert Counter(q['answer'] for q in qs[:-1]) == Counter('AABBCCDD')
    for i, q in enumerate(qs, 1):
        assert q['id'] == f'MHS-U3-T3{number}-{i:03}' and q['id'] not in SEEN
        SEEN.add(q['id'])
        assert q['primary_topic'] == topic and q['rights'] == 'original'
        assert q['objectives'] and set(q['objectives']) == {
            '.'.join(e.split('.')[:3]) for e in q['essential_knowledge']
        }
        fields = [q['prompt'], q['hint'], q['solution']]
        if q['type'] == 'mc':
            answer = key[i-1]
            assert q['answer'] == answer and q['solution'].startswith(f'**{answer}.**')
            opts = q['options']
            assert [o['label'] for o in opts] == list('ABCD')
            assert len({o['text'] for o in opts}) == 4
            fields.extend(o['text'] for o in opts)
            hints = [o['feedback'] for o in opts if o['label'] != answer]
            assert len(set(hints)) == 3 and all(t and '$' not in t for t in hints)
        else:
            assert '10 points' in q['rubric']
            assert all(f'**({part})**' in q[k] for k in ['prompt', 'solution'] for part in 'abcd')
        assert all(t.strip() and t.count('$') % 2 == 0 for t in fields), q['id']
    return qs


def chosen(q):
    return next(o['text'] for o in q['options'] if o['label'] == q['answer'])


a = questions(11, 'Justifying a Claim Based on a Confidence Interval for the Difference Between Two Population Proportions',
              'CBDABDAC', 'A.1 A.2 A.3 B.1')
b = questions(12, 'Setting Up a Test for the Difference Between Two Population Proportions',
              'ADBCDCBA', 'A.1 A.2 B.1 C.1 C.1.i C.1.ii C.1.iii')


def check_values(text, *values):
    for value in values:
        assert str(value) in text, (value, text)


def bounds(p, n, q=0, m=1, confidence=.95):
    """Check the supplied bounds, using zero variance for an omitted second group."""
    difference = p-q
    se = sqrt(p*(1-p)/n + q*(1-q)/m)
    margin = NormalDist().inv_cdf((1+confidence)/2)*se
    return round(difference-margin, 4), round(difference+margin, 4)


def notation(ends):
    return f'({ends[0]:.4f},{ends[1]:.4f})'


# Direction, population target, long-run coverage and threshold reasoning.
blue = (-.084, -.016)
check_values(chosen(a[0]), 'all weekday trips', 'lower', *(f'{-v*100:.1f}' for v in blue))
check_values(chosen(a[1]), 'same sample sizes', 'contain the true difference')
check_values(a[1]['solution'], 150, 240, '90\\%', 'population difference stays fixed')
co_op = (-.018, .072)
assert co_op[0] < 0 < co_op[1] and isclose(sum(co_op)/2, .027)
assert 'insufficient' in chosen(a[2]) and '0.027' in a[2]['solution']
parcel = (.024, .096)
assert 0 < parcel[0] < .05 < sum(parcel)/2 < parcel[1]
check_values(chosen(a[3]), 'higher rate', 'does not establish')
check_values(a[3]['solution'], '0.05', f'{sum(parcel)/2:.3f}')
lake = (-.124, -.036)
hill = tuple(-v for v in reversed(lake))
check_values(chosen(a[4]), f'({hill[0]},{hill[1]})', 'higher early-voting rate in Hill')

# Reconstruct the recycling intervals using the rates and sizes behind the exercise.
low = bounds(.32, 500, .27, 500, .90)
high = bounds(.32, 500, .27, 500)
check_values(a[5]['prompt'], notation(low), notation(high))
assert high[0] < 0 < low[0] and isclose(sum(low), sum(high))
check_values(a[5]['solution'], *(f'{(u-l)/2:.4f}' for l,u in (low,high)))
assert 'makes zero plausible' in chosen(a[5])
assert Fraction(42-36, 100) == Fraction(6,100)
check_values(chosen(a[6]), f'{178/200:.0%}'.replace('%', '\\%'))
check_values(a[6]['solution'], '0.06', 200-178, 178/200)
north, south = bounds(.59, 200), bounds(.48, 200)
diff = bounds(.59, 200, .48, 200)
check_values(a[7]['prompt'], *map(notation, (north,south,diff)))
assert north[0] < south[1] and diff[0] > 0
assert 'higher population walking rate in North' in chosen(a[7])

# Captioning investigation. A positive interval can still span the sponsor's threshold.
plays, concerts = 272/400, 236/400
caps = bounds(plays, 400, concerts, 400)
assert notation(caps) in a[8]['prompt'] and 0 < caps[0] < .08 < plays-concerts < caps[1]
check_values(a[8]['solution'], plays, concerts, f'{plays-concerts:.2f}',
             *(f'{100*x:.2f}' for x in caps), notation((-caps[1],-caps[0])),
             'either contains it or misses it', '95\\%')


def null_counts(x, n, y, m):
    """Expected counts from the success and failure totals, kept exact at ten."""
    rate = Fraction(x+y, n+m)
    return rate, (n*rate, n*(1-rate), m*rate, m*(1-rate))


# Test selection and alternative hypotheses. Direction follows the stated question.
check_values(chosen(b[0]), 'two-sample', 'p_B-p_P', 'null difference of $0$')
assert .06-.04 > 0 and 'p_O-p_N>0' in chosen(b[1]) and 'hat' not in chosen(b[1])
check_values(chosen(b[2]), 'p_A=p_B', r'p_A\ne p_B')
assert isclose(.38-.44, -.06) and '-0.06' in b[2]['solution']
assert 'paired' in chosen(b[3]) and str(2*180) in b[3]['solution']

# Reclassification, assignment, sampling without replacement and pooled expectations.
rate, _ = null_counts(12, 80, 48+16, 320)
assert rate != (Fraction(12,80)+Fraction(64,320))/2
check_values(chosen(b[4]), f'{float(rate):.3f}')
rate, counts = null_counts(8, 60, 32, 140)
assert min(counts) >= 10 and 'Random assignment' in chosen(b[5])
check_values(b[5]['solution'], f'{float(rate):.2f}', *counts)
rate, counts = null_counts(30, 100, 42, 140)
assert 10*100 == 1000 and 10*140 > 1300 and min(counts) >= 10
assert 'Only B fails' in chosen(b[6])
check_values(b[6]['solution'], f'{float(rate):.2f}', *counts)
rate, counts = null_counts(30, 40, 150, 160)
assert counts == (36,4,144,16) and min(30,40-30,150,160-150) == 10
check_values(chosen(b[7]), 'A has only $4$ expected losses')
check_values(b[7]['solution'], f'{float(rate):.2f}', *counts)

# Ferry investigation. One corrected cancellation changes the normality decision.
ferries = b[8]['solution']
assert 10*75 == 750 and 10*225 <= 5000
check_values(ferries, 'p_I-p_M=0', 'p_I-p_M>0', 75/750, 225/5000)
rate, original = null_counts(15, 75, 25, 225)
assert min(original) == 10
check_values(ferries, rate, *original)
rate, changed = null_counts(15, 75, 24, 225)
assert min(changed) == Fraction(39,4) < 10
check_values(ferries, float(rate), *map(float, changed), '9.75<10')
print('Topics 3.11 and 3.12 passed. 18 original items, 48 distractors, 11 CED IDs, claim checks and pooled expectations.')
