"""Verify the Topic 2.9 source, question records and probability calculations."""
from fractions import Fraction
from pathlib import Path
import json
import subprocess

topic = Path(__file__).resolve().parents[1]
project = topic.parents[1]
chapter = (topic / "topic-2-9.qmd").read_text(encoding="utf-8")
objectives = json.loads((topic / "objectives.json").read_text(encoding="utf-8"))
bank = json.loads((project / "Problem Bank/original/unit-2/topic-2-9.json").read_text(encoding="utf-8"))
assert chapter.startswith("# Topic 2.9 Parameters of Random Variables\n")
assert chapter.count("## Practice") == 1 and 'data-original-practice="2.9"' in chapter
assert set(objectives["skills"]) == {"3.B", "4.D"}
assert set(objectives["learning_objectives"]) == {"2.9.A", "2.9.B"}
expected = {"2.9.A.1", "2.9.A.2", "2.9.A.3", "2.9.B.1"}
assert expected == set(objectives["essential_knowledge"])
assert expected == {key for record in objectives["coverage"] for key in record["ids"]}
for record in objectives["coverage"]:
    assert "{" + record["section"] + "}" in chapter
for anchor in objectives["disclosures"].values():
    assert 'id="' + anchor[1:] + '"' in chapter
assert chapter.count("<summary>") == chapter.count("</summary>") >= 5
assert chapter.count("data-expected29=") == 2
assert "ap25-frq-statistics.pdf#page=8" in chapter and "ap25-sg-statistics.pdf#page=25" in chapter
script = topic / "assets/expected29.js"
subprocess.run(["node", "--check", str(script)], check=True)
assert all((topic / "assets" / ("expected29" + ext)).is_file() for ext in (".css", "-footer.html"))
assert not any(bad in script.read_text(encoding="utf-8").lower()
               for bad in ("fetch(", "localstorage", "xmlhttprequest", "sendbeacon", "eval("))

assert bank["topic"] == "2.9" and bank["title"] == objectives["title"]
items = bank["items"]
assert len({item["id"] for item in items}) == len(items) >= 8
mc = [item for item in items if item["type"] == "mc"]
assert "".join(item["answer"] for item in mc[:8]) == "BCADBDAC"
for item in items:
    assert item["rights"] == "original" and item["primary_topic"] == "2.9"
    assert item["solution"] and item["hint"]
    if item["type"] == "mc":
        assert [opt["label"] for opt in item["options"]] == list("ABCD")
        assert item["answer"] in "ABCD"
    elif item["type"] == "written":
        assert item["rubric"]


def moments(values, weights):
    """Use E(X²) − E(X)² to cross-check the chapter's squared-deviations method."""
    assert sum(weights) == 100 and min(weights) >= 0 and len(weights) == len(values)
    mean = Fraction(sum(x * p for x, p in zip(values, weights)), 100)
    second = Fraction(sum(x * x * p for x, p in zip(values, weights)), 100)
    return mean, second - mean * mean


assert moments([0, 1, 2, 3], [10, 30, 40, 20]) == (Fraction("1.7"), Fraction("0.81"))
for d in (1, 2):
    for centre in range(0, 101, 10):
        tail = (100 - centre) // 2
        assert moments([2 - d, 2, 2 + d], [tail, centre, tail]) == (2, Fraction((100-centre)*d*d, 100))
assert moments([-3, 1, 17], [70, 25, 5]) == (-1, 20)
assert moments([-2, 2, 18], [70, 25, 5]) == (0, 20)
bedrooms = [12, 22, 28, 22, 14, 2]
assert sum(bedrooms[:2]) == 34 and moments(range(1, 7), bedrooms)[0] == Fraction("3.1")
assert moments([0, 2, 5], [50, 30, 20])[0] == Fraction("1.6")
assert moments([0, 1, 2], [25, 65 - 25, 100 - 65])[0] == Fraction("1.1")
assert moments([1, 3, 7], [50, 25, 25]) == (3, 6)
assert moments([-4, 2, 36], [80, 15, 5])[0] == Fraction("-1.1")
assert moments([1, 3, 5], [25, 50, 25]) == (3, 2)
assert moments([0, 3, 6], [10, 80, 10]) == (3, Fraction("1.8"))
print("Topic 2.9 source, model edge cases, arithmetic and original practice passed.")
