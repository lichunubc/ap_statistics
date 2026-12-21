"""Check the Topic 3.1 sources, exact estimates and practice without a render."""
from collections import Counter
from fractions import Fraction
from itertools import combinations, product
import json
from pathlib import Path
import re
from statistics import mean

folder = Path(__file__).resolve().parents[1]
root = folder.parents[1]
topic, page, key = '3.1', 86, 'BDACDACB'
slug = 'topic-' + topic.replace('.', '-')


def read(path):
    return path.read_text(encoding='utf-8')


qmd = read(folder / f'{slug}.qmd')
obj = json.loads(read(folder / 'objectives.json'))
bank = json.loads(read(root / f'Problem Bank/original/unit-3/{slug}.json'))
topics = json.loads(read(root / 'project/topic-status.json'))['topics']
record = next(t for t in topics if t['id'] == topic)
assert obj['topic'] == bank['topic'] == topic
assert obj['official_title'] == record['title'] == bank['title'] == 'Estimators'
assert obj['ced_printed_pages'] == [page] and obj['pdf_zero_index_pages'] == [page + 4]
assert obj['source'].endswith(f'#page={page + 5}')
assert qmd.count(f'data-original-practice="{topic}"') == 1
for field in ('learning_objectives', 'essential_knowledge', 'skills'):
    assert set(obj[field]) == set(record[field]), field
expected = {topic + '.' + suffix for suffix in 'A.1 B.1'.split()}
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

actual = sum(t * count for t, count in enumerate(counts, 1))
capped = sum(min(t, 6) * count for t, count in enumerate(counts, 1))
assert (actual, capped, actual - capped) == (400_000, 357_950, 42_050)
for minutes in (actual, capped, actual - capped):
    assert f'{minutes:,}' in qmd.replace('{,}', ',')
for value in (capped, capped - actual):
    assert f'{value / sum(counts):.4f}' in qmd

# Timer table, paper comparisons and same-sample proportion.
for waits, full, limited in [([1, 2, 3, 3, 11], 4, 3), ([1, 1, 2, 4, 5], 2.6, 2.6),
                             ([2, 3, 4, 5, 8], 4.4, 4)]:
    assert ','.join(map(str, waits)) in qmd
    assert mean(waits) == full and mean(min(t, 6) for t in waits) == limited
waits = [2, 7, 6, 3, 9, 1, 8, 5]
assert ','.join(map(str, waits)) in qmd and mean(waits) == 5.125
assert mean(t > 6 for t in waits) == 0.375 and max(min(t, 6) for t in waits) == 6

# The shuttle table combines reversed pairs. Count each ordered outcome once.
rows = re.findall(r'^\|\s*\$([(),\d]+)\$\s*\|\s*\$(\d+)\$\s*\|\s*\$(\d+)\$', qmd, re.M)
pairs = []
for draws, average, shorter in rows:
    for a, b in re.findall(r'\((\d+),(\d+)\)', draws):
        pair = (int(a), int(b))
        assert (mean(pair), min(pair)) == (int(average), int(shorter))
        pairs.append(pair)
assert sorted(pairs) == list(product([2, 4, 6], repeat=2))
assert Counter(map(mean, pairs)) == {2: 1, 3: 2, 4: 3, 5: 2, 6: 1}
assert Counter(map(min, pairs)) == {2: 5, 4: 3, 6: 1}
assert Fraction(sum(map(min, pairs)), 9) - 4 == Fraction(-8, 9)

# Independently recompute the numerical conclusions of the eight MCQs.
chosen = [next(o['text'] for o in q['options'] if o['label'] == q['answer']) for q in items[:-1]]
assert str((18 + 15) / (30 + 20)) in chosen[0]
assert str(mean([2, 3, 4, 7, 14])) in chosen[1]
assert 0.30 not in [k / 5 for k in range(6)]
error = sum(x * w for x, w in [(30, 20), (40, 50), (60, 30)]) / 100 - 45
assert error == -1 and f'{error / 100:.2f}' in items[3]['solution']
volumes = [(499, 1), (502, 2), (500, 8), (500, 3)]
best_sd = min(sd for m, sd in volumes if m == 500)
assert best_sd == 3 and str(best_sd) in chosen[4]
assert f'{18.03 - 18:.2f}' in items[5]['solution']
assert (4 * 98 + 108) / 5 == 100 and f'{64 / 0.80:g}' in chosen[7]

# Bikes: construct the whole finite distribution and compare every answer row.
bikes = [2, 4, 6, 12]
answers = [(a, b, mean((a, b)), max(a, b)) for a, b in combinations(bikes, 2)]
rows = re.findall(r'^\|\s*\$(\d+),(\d+)\$\s*\|\s*\$(\d+)\$\s*\|\s*\$(\d+)\$', frq['solution'], re.M)
assert sorted(tuple(map(int, row)) for row in rows) == answers
assert mean(row[2] for row in answers) == mean(bikes) == 6
bias = Fraction(sum(row[3] for row in answers), len(answers)) - mean(bikes)
assert bias == Fraction(8, 3) and str(bias) in frq['solution']
print('Topic 3.1 passed: CED, visitor file, both timers, exact distributions and nine questions.')
