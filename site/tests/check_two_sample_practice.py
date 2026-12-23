"""Check the two-proportion practice, including sampling distributions and confidence limits."""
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


a = questions(9, 'Sampling Distributions for the Difference Between Sample Proportions',
              'CADBBDAC', 'A.1 B.1 B.1.i B.1.ii B.2 B.3 C.1')
b = questions(10, 'Constructing a Confidence Interval for the Difference Between Two Population Proportions',
              'DBADCACB', 'A.1 A.2 B.1 B.1.i B.1.ii B.1.iii C.1 C.2 D.1 D.2')


def spread(n, p, m, q):
    """Scale each binomial count SD to a proportion and combine by quadrature."""
    s = sqrt(n*p*(1-p))/n
    t = sqrt(m*q*(1-q))/m
    return sqrt(s*s + t*t)


def counts(n, successes, m, other):
    return (successes, n-successes, other, m-other)


def check_numbers(text, *numbers):
    for value, places in numbers:
        assert format(float(value), f'.{places}f') in text, (text, value)


# Sampling distribution. Direction, independent variability, pairing and conditions.
check_numbers(chosen(a[0]), (Fraction(23-31,100), 2))
check_numbers(chosen(a[1]), (spread(100,.30,100,.10), 4))
assert 'paired' in chosen(a[2])
assert 80*10 == 800 and 60*10 > 500 and 'A meets it and B fails' in chosen(a[3])
assert counts(100,91,100,78) == (91,9,78,22)
assert 'video group' in chosen(a[4]) and 'failures' in chosen(a[4])

# Compare the second orchard minus the first, so B leads in the upper tail.
assert min(counts(150,.32*150,100,.40*100)) >= 10
orchard = NormalDist(.32-.40,spread(150,.32,100,.40))
check_numbers(chosen(a[5]), (1-orchard.cdf(0), 4))
check_numbers(chosen(a[6]), (.045*100,1))
allocations = [(200,400),(150,450),(100,500)]
sds = [spread(n,.5,m,.5) for n,m in allocations]
assert sds[0] < sds[1] < sds[2] and 'in A' in chosen(a[7])
check_numbers(a[7]['solution'], *((sd,4) for sd in sds))

# Archive investigation, recomputed from population counts.
archive = a[8]['solution']
p, q = Fraction(6000,20000), Fraction(5500,25000)
for mult in [1,4]:
    assert 10*200*mult <= 20000 and 10*250*mult <= 25000
    assert min(counts(200*mult,p*200*mult,250*mult,q*250*mult)) >= 10
for x in counts(200,p*200,250,q*250):
    assert '$'+str(x)+'$' in archive
first = NormalDist(float(p-q),spread(200,p,250,q))
second = NormalDist(float(p-q),spread(800,p,1000,q))
check_numbers(archive,(first.mean,2),(first.stdev,5),((.15-first.mean)/first.stdev,2),
              (1-first.cdf(.15),4))
assert isclose(second.stdev, first.stdev/2) and second.cdf(.15) > first.cdf(.15)


def interval(x,n,y,m,level):
    """Use rational sample rates and the critical values specified to three decimals."""
    p, q = Fraction(x,n), Fraction(y,m)
    assert min(counts(n,x,m,y)) >= 10
    se = spread(n,p,m,q)
    z = round(NormalDist().inv_cdf((1+level)/2),3)
    me = se*z
    return p-q, se, me, p-q-me, p-q+me


assert 'p_E-p_W' in chosen(b[0])
check_numbers(chosen(b[1]), (Fraction(60,150)-Fraction(60,200),2))
assert counts(60,42,60,50) == (42,18,50,10) and 'conditions hold' in chosen(b[2])
assert counts(100,92,150,126) == (92,8,126,24)
assert 100*10 == 1000 and 150*10 <= 3000 and '$8$' in chosen(b[3])
_, se, _, _, _ = interval(84,120,90,200,.95)
check_numbers(chosen(b[4]), (se,4))
pooled = Fraction(84+90,120+200)
assert not isclose(se, spread(120,pooled,200,pooled))
centre, se, me, lo, hi = interval(64,100,72,150,.95)
check_numbers(chosen(b[5]), (lo,4),(hi,4))
check_numbers(b[5]['solution'], (centre,2),(se,5),(me,5))
lo, hi = -.02, .14
check_numbers(chosen(b[6]), (-(lo+hi)/2,2),((hi-lo)/2,2))
check_numbers(b[6]['solution'], (-hi,2),(-lo,2))
new = interval(128,200,144,300,.99)[2]
assert new < me
check_numbers(chosen(b[7]), (new/me,3))

# Repair investigation. Hold the original estimate and SE fixed when changing level.
repair = b[8]['solution']
assert 10*250 <= 5000 and 10*200 <= 4000
for x in counts(250,90,200,56):
    assert '$'+str(x)+'$' in repair
c90 = interval(90,250,56,200,.90)
c95 = interval(90,250,56,200,.95)
assert c90[:2] == c95[:2] and c90[2] < c95[2]
check_numbers(repair,*zip(c90,(2,5,5,4,4)),(c95[2],4))
assert Fraction(90+56,250+200) == Fraction(146,450)
print('Topics 3.9 and 3.10 passed. 18 original items, 48 distractors, 17 CED IDs, model probabilities and interval calculations.')
