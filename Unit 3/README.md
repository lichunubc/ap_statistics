# Unit 3 · Inference for Categorical Data: Proportions

The first four lessons are implemented in source. This draft adds Topics 3.3 and 3.4 to the original pair. The unit landing page and the four separate sidebar entries follow the Unit 2 structure.

## Teaching sequence

| Lesson | Start with a prediction | Evidence to collect |
|---|---|---|
| [3.1 Estimators](<Topic 3.1/topic-3-1.qmd>) | Could a larger sample fix a timer that stops at six minutes? | Compare paired estimates, turn on exact centres and explain which rule has a nonzero mean error. |
| [3.2 Sampling Distributions for Sample Proportions](<Topic 3.2/topic-3-2.qmd>) | Could the fraction of long waits double by chance? | Recode waits, vary one setting at a time, justify a model and interpret an upper tail. |
| [3.3 Constructing an interval](<Topic 3.3/topic-3-3.qmd>) | How precise is an estimate of 18%? | Compare sample sizes and confidence levels, check observed counts and plan the next audit. |
| [3.4 Justifying a claim](<Topic 3.4/topic-3-4.qmd>) | Did the centre meet its 20% target? | Compare both endpoints with the target. Then test long-run coverage on a file with a known population proportion. |

The second pair of topics uses a new reporting period so the proportion being estimated is unknown. The coverage activity returns to the known earlier file, where a capture or miss can be verified.

Allow two class periods for 3.1 and one for 3.2. One possible break in 3.1 comes just before the shuttle example. For 3.2, try the library example with three groups assigned sample sizes 99, 100 and 101. Ask each to defend its conclusion before combining the answers. The longer practice sets also work as homework.

## Source and validation

See the [Fall 2026 course description](https://apcentral.collegeboard.org/media/pdf/ap-statistics-course-and-exam-description.pdf#page=91), printed pages 86–91. Each topic keeps its own chapter, objective map, implementation notes, JavaScript and independent arithmetic test. The original practice banks are in [Problem Bank/original/unit-3](<../Problem Bank/original/unit-3>). The common Lua filter supplies MathML, printable solutions and the non-scripted alternative.

The visitor counts and random sample without replacement come from [Topic 2.12](<../Unit 2/Topic 2.12/assets/sampling212.js>). Its read-only visitor interface exposes the existing counts, sample function and first draw. The original controls and return values remain available. The new shared footer loads the scripts in order only on pages with a Unit 3 lab. Shared drawing, dynamic LaTeX templates and controls use native HTML, MathML and SVG. The activities make no external requests and store no student responses. The reader loads its local JSON as elsewhere in the book.

From the repository root, run the existing Quarto render and course test runner. The topic tests check data and arithmetic without rendering. The [sampling](../site/tests/check_unit3_sequence.py) and [confidence interval](../site/tests/check_confidence_browser.py) browser suites use the rendered book, a local HTTP server and Playwright. The existing editorial practice suite also covers every new item and both print modes.

~~~sh
quarto render
python tools/check_all.py
~~~

For a targeted check with the course test dependencies installed, run the following after rendering.

~~~sh
python "Unit 3/Topic 3.1/tests/check_estimators31.py"
python "Unit 3/Topic 3.2/tests/check_proportions32.py"
python "Unit 3/Topic 3.3/tests/check_interval33.py"
python "Unit 3/Topic 3.4/tests/check_claims34.py"
python site/tests/check_interval_practice.py
python site/tests/check_confidence_browser.py
python site/tests/check_unit3_sequence.py
python site/tests/check_editorial_practice.py
~~~
