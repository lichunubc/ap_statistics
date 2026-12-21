# Unit 3 · Inference for Categorical Data: Proportions

The first two lessons are implemented in source. Topics 3.3 onward are outside this revision. The unit landing page and the two separate sidebar entries follow the Unit 2 structure.

## Teaching sequence

| Lesson | Start with a prediction | Evidence to collect |
|---|---|---|
| [3.1 Estimators](<Topic 3.1/topic-3-1.qmd>) | Could a larger sample fix a timer that stops at six minutes? | Compare paired estimates, turn on exact centres and explain which rule has a nonzero mean error. |
| [3.2 Sampling Distributions for Sample Proportions](<Topic 3.2/topic-3-2.qmd>) | Could the fraction of long waits double by chance? | Recode waits, vary one setting at a time, justify a model and interpret an upper tail. |

Allow two class periods for 3.1 and one for 3.2. One possible break in 3.1 comes just before the shuttle example. For 3.2, try the library example with three groups assigned sample sizes 99, 100 and 101. Ask each to defend its conclusion before combining the answers. The longer practice sets also work as homework.

## Source and validation

See the [Fall 2026 course description](https://apcentral.collegeboard.org/media/pdf/ap-statistics-course-and-exam-description.pdf#page=91), printed pages 86–87. Each topic keeps its own chapter, objective map, implementation notes, JavaScript and independent arithmetic test. The original practice banks are in [Problem Bank/original/unit-3](<../Problem Bank/original/unit-3>). The common Lua filter supplies MathML, printable solutions and the non-scripted alternative.

The visitor counts and random sample without replacement come from [Topic 2.12](<../Unit 2/Topic 2.12/assets/sampling212.js>). Its read-only visitor interface exposes the existing counts, sample function and first draw. The original controls and return values remain available. The new shared footer loads the scripts in order only on pages with a Unit 3 lab. Shared drawing, dynamic LaTeX templates and controls use native HTML, MathML and SVG. The activities make no external requests and store no student responses. The reader loads its local JSON as elsewhere in the book.

From the repository root, run the existing Quarto render and course test runner. The two topic tests check data and arithmetic without rendering. The [browser suite](../site/tests/check_unit3_sequence.py) uses the rendered book, a local HTTP server and Playwright. The existing editorial practice suite also covers every new item and both print modes.

~~~sh
quarto render
python tools/check_all.py
~~~

For a targeted check with the course test dependencies installed, run the following after rendering.

~~~sh
python "Unit 3/Topic 3.1/tests/check_estimators31.py"
python "Unit 3/Topic 3.2/tests/check_proportions32.py"
python site/tests/check_unit3_sequence.py
python site/tests/check_editorial_practice.py
~~~
