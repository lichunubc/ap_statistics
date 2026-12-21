"""Check the Topic 3.2 sources, probability calculations and practice without a render."""
from fractions import Fraction
import json
from math import comb, isclose, sqrt
from pathlib import Path
import re
from statistics import mean, NormalDist

folder = Path(__file__).resolve().parents[1]
root = folder.parents[1]
topic, page, key = '3.2', 87, 'CADBADBC'
slug = 'topic-' + topic.replace('.', '-')


def read(path):
    return path.read_text(encoding='utf-8')


qmd = read(folder / f'{slug}.qmd')
obj = json.loads(read(folder / 'objectives.json'))
bank = json.loads(read(root / f'Problem Bank/original/unit-3/{slug}.json'))
topics = json.loads(read(root / 'project/topic-status.json'))['topics']
record = next(t for t in topics if t['id'] == topic)
assert obj['topic'] == bank['topic'] == topic
assert obj['official_title'] == record['title'] == bank['title'] == 'Sampling Distributions for Sample Proportions'
assert obj['ced_printed_pages'] == [page] and obj['pdf_zero_index_pages'] == [page + 4]
assert obj['source'].endswith(f'#page={page + 5}')
assert qmd.count(f'data-original-practice="{topic}"') == 1
for field in ('learning_objectives', 'essential_knowledge', 'skills'):
    assert set(obj[field]) == set(record[field]), field
expected = {topic + '.' + suffix for suffix in 'A.1 B.1 B.1.i B.1.ii B.2 C.1'.split()}
assert set(obj['essential_knowledge']) == expected
assert {ek for section in obj['coverage'] for ek in section['ids']} == expected
assert all('{' + section['section'] + '}' in qmd for section in obj['coverage'])

items = bank['items']
assert len(items) == len({q['id'] for q in items}) == record['practice_count'] == 9
assert {ek for q in items for ek in q['essential_knowledge']} == expected
assert {lo for q in items for lo in q['objectives']} == set(obj['learning_objectives'])
for q in items:
    assert q['primary_topic'] == topic and q['rights'] == 'original'
    assert q['prompt'] and q['hint'] and q['solution']
    assert {'.'.join(ek.split('.')[:3]) for ek in q['essential_knowledge']} == set(q['objectives'])
for q, correct in zip(items, key):
    assert q['type'] == 'mc' and q['answer'] == correct, q['id']
    assert [o['label'] for o in q['options']] == list('ABCD')
    assert all(o.get('feedback') for o in q['options'] if o['label'] != correct)
    assert q['solution'].startswith('**' + correct + '.**')
frq = items[-1]
assert frq['type'] == 'written' and '10' in frq['rubric']

# Read the original population independently of the Unit 3 activities.
source = read(root / 'Unit 2/Topic 2.12/assets/sampling212.js')
counts = json.loads(re.search(r'const counts\s*=\s*(\[.*?\])', source, re.S)[1])
assert len(counts) == 12 and sum(counts) == 100_000

long_waits = sum(counts[6:])
p = Fraction(long_waits, sum(counts))
assert long_waits == 16_690 and f'{long_waits:,}' in qmd.replace('{,}', ',')
assert p == Fraction(1669, 10000) and f'{float(p):.4f}' in qmd
assert (20 * p).denominator > 1 and 20 * p == Fraction(3338, 1000)
sequences = re.findall(r'^\|[^|]+\|\s*\$([\d,\\ ]+)\$', qmd, re.M)
waits, bits = [list(map(int, re.findall(r'\d+', seq))) for seq in sequences]
assert waits == [2, 7, 6, 3, 9, 1, 8, 5]
assert bits == [int(t > 6) for t in waits] and mean(bits) == 0.375
assert round(mean([1, 4, 2, 6, 3, 4]) / 20, 4) == 0.1667


def sd(p, n):
    return sqrt(p * (1 - p) / n)


def checks(population, percent, n):
    # Integer comparisons include exact equality even when p = 0.90.
    return 10 * n <= population, n * percent >= 1000, n * (100 - percent) >= 1000


assert isclose(sd(0.2, 25), 0.08) and isclose(sd(0.2, 100), 0.04)
assert isclose(sd(0.05, 100), sd(0.95, 100)) and sd(0.05, 100) < sd(0.50, 100)
for percent in (10, 90):
    passing = [n for n in range(1, 1001) if all(checks(1000, percent, n))]
    assert passing == [100]

# Read back the three rows of the without-replacement worked example.
rows = [line for line in qmd.splitlines() if line.startswith('|') and r'\%' in line]
values = [list(map(Fraction, re.findall(r'\d+(?:\.\d+)?', row))) for row in rows]
assert values == [[n, Fraction(n, 10), Fraction(n, 10), Fraction(9 * n, 10)]
                  for n in (99, 100, 101)]

# Include exactly 28 long visits. The discrete and normal tail areas differ.
normal = NormalDist()
z = (0.28 - 0.20) / sd(0.20, 100)
exact = sum(comb(100, k) * 4 ** (100 - k) for k in range(28, 101)) / 5 ** 100
assert isclose(z, 2) and round(exact, 4) == 0.0342
assert f'{exact:.4f}' in qmd and f'{1 - normal.cdf(z):.4f}' in qmd

# Practice: separate design, expected counts, spread and probability.
chosen = [next(o['text'] for o in q['options'] if o['label'] == q['answer']) for q in items[:-1]]
assert f'{sd(0.20, 64):.2f}' in chosen[0] and f'{sd(0.25, 75):.2f}' in chosen[4]
assert all(checks(1000, 90, 100))
assert checks(400, 50, 80) == (False, True, True)
assert checks(5000, 6, 150) == (True, False, True)
assert all(checks(12000, 40, 200))  # The volunteer sample still fails randomization.
valid = [n for n in range(1, 1501) if all(checks(1500, 92, n))]
assert valid == list(range(125, 151)) and str(min(valid)) in chosen[6]
nursery = NormalDist(0.20, sd(0.20, 400))
central = nursery.cdf(0.23) - nursery.cdf(0.17)
assert round(central, 4) == 0.8664 and f'{central:.4f}' in chosen[7]

# Audit FRQ: verify both tails, both spreads and all four expected counts.
for n, spread, tail in [(144, 0.04, 0.1587), (576, 0.02, 0.0228)]:
    assert all(checks(12000, 36, n)) and isclose(sd(0.36, n), spread)
    assert round(1 - NormalDist(0.36, spread).cdf(0.40), 4) == tail
    for number in (spread, tail, 0.36 * n, 0.64 * n):
        assert str(round(number, 4)) in frq['solution']
print('Topic 3.2 passed: CED, visitor file, model conditions, tail areas and nine questions.')
