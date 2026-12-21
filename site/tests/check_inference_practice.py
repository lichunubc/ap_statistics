"""Check the two original inference banks, including normal tails and design powers."""
from collections import Counter
import json
from math import comb, isclose, sqrt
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


a = questions(7, 'Carrying Out a Test for a Population Proportion',
              'BDCACDAB', 'A.1 A.2 A.3 B.1 B.2 B.3 B.4 B.5 B.6')
b = questions(8, 'Potential Errors When Performing Tests',
              'DABCCBAD', 'A.1 A.2 A.3 B.1 B.2 C.1 C.1.i C.1.ii C.1.iii C.1.iv D.1 D.2 D.3')
normal = NormalDist()


def z(k, n, p0):
    """Compute on the count scale to cross-check the proportion calculations."""
    assert min(n*p0, n*(1-p0)) >= 10
    return (k-n*p0)/sqrt(n*p0*(1-p0))


def reject(p_value, level):
    return p_value <= level


assert f'{z(96,400,.20):.2f}' in chosen(a[0])
assert f'{sqrt(.8*.2/625):.3f}' in chosen(a[1])
assert f'{z(475,625,.8):.2f}' in a[1]['solution']
left = normal.cdf(z(31,400,.10))
assert not reject(left,.05) and reject(left,.10) and f'{left:.4f}' in chosen(a[2])
two = 2*normal.cdf(-abs(z(221,400,.50)))
assert not reject(two,.02) and f'{two:.4f}' in chosen(a[3])
assert 'fail to reject' in chosen(a[3])
assert reject(.05,.05) and chosen(a[4]).startswith('Reject')
assert f'{normal.cdf(1.8):.4f}' in chosen(a[5]) and 'insufficient' in chosen(a[5])
assert reject(.012,.05) and 'all trips on this trail this month' in chosen(a[6])
boundary = max(k for k in range(401) if reject(normal.cdf(z(k,400,.20)),.05))
assert boundary == 66 and str(boundary) in chosen(a[7])
for k in (boundary,boundary+1):
    assert f'{normal.cdf(z(k,400,.20)):.4f}' in a[7]['solution']

# Archive investigation. The two benchmarks give different standard deviations.
archive = a[8]['solution']
assert 10*525 <= 12000 and str(126/525) in archive
for p0, significant in [(.30,True), (.25,False)]:
    p_value = normal.cdf(z(126,525,p0))
    assert reject(p_value,.05) is significant
    assert format(p_value,'.5f' if significant else '.4f') in archive
    for count in (525*p0, 525*(1-p0)):
        assert str(count) in archive
assert f'{z(126,525,.25):.4f}' in archive

# Error states, expected counts, and the two conditional simulation denominators.
assert 'funds' in chosen(b[0]) and '60' in chosen(b[0])
assert 'keeps' in chosen(b[1]) and '3' in chosen(b[1])
assert all(str(round(x)) in chosen(b[2]) for x in (800*.025,500*(1-.88)))
for p, trials, hits in [(.5,2000,93),(.6,5000,3100)]:
    exact = sum(comb(100,k)*p**k*(1-p)**(100-k) for k in range(59,101))
    assert abs(hits-trials*exact) < 3*sqrt(trials*exact*(1-exact))
    assert str(hits/trials) in chosen(b[3])
assert isclose(1-3100/5000,.38) and '0.38' in b[3]['solution']


def upper_power(n, p0, p1, alpha):
    """Evaluate the alternative tail beyond the model's upper rejection cutoff."""
    cutoff = p0 + normal.inv_cdf(1-alpha)*sqrt(p0*(1-p0)/n)
    return normal.cdf((p1-cutoff)/sqrt(p1*(1-p1)/n))


assert upper_power(400,.12,.16,.01) < upper_power(400,.12,.16,.05)
assert isclose(sqrt(225/900),.5)
assert upper_power(225,.25,.29,.05) < upper_power(900,.25,.29,.05)
# Recode a decrease in lapses as an increase in renewals.
beta = [1-upper_power(100,.6,1-p,.05) for p in (.25,.32,.38)]
assert beta[0] < beta[1] < beta[2]
assert 'Lower' in chosen(b[7]) and 'increase the sample size' in chosen(b[7])

# Nursery investigation. Check the supplied powers against the model rather
# than deriving them from the rounded Type II probabilities in the key.
eligible = []
for label,n,level in [('A',400,.05),('B',400,.01),('C',900,.01)]:
    power = upper_power(n,.08,.12,level)
    assert f'{power:.3f}' in b[8]['prompt']
    assert f'{1-power:.3f}' in b[8]['solution']
    if level <= .02 and 1-power <= .10:
        eligible.append(label)
assert eligible == ['C']
assert upper_power(900,.08,.10,.01) < upper_power(900,.08,.12,.01)
assert isclose(sqrt(400/900),2/3)
print('Topics 3.7 and 3.8 passed. 18 original items, 48 distractors, all 22 CED IDs, tails and powers.')
