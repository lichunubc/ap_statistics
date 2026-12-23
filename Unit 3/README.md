# Unit 3 · Inference for Categorical Data: Proportions

The first twelve lessons are implemented in source. The unit landing page and the twelve sidebar entries follow the Unit 2 structure.

## Teaching sequence

| Lesson | Start with a prediction | Evidence to collect |
|---|---|---|
| [3.1 Estimators](<Topic 3.1/topic-3-1.qmd>) | Could a larger sample fix a timer that stops at six minutes? | Compare paired estimates, turn on exact centres and explain which rule has a nonzero mean error. |
| [3.2 Sampling Distributions for Sample Proportions](<Topic 3.2/topic-3-2.qmd>) | Could the fraction of long waits double by chance? | Recode waits, vary one setting at a time, justify a model and interpret an upper tail. |
| [3.3 Constructing an interval](<Topic 3.3/topic-3-3.qmd>) | How precise is an estimate of 18%? | Compare sample sizes and confidence levels, check observed counts and plan the next audit. |
| [3.4 Justifying a claim](<Topic 3.4/topic-3-4.qmd>) | Did the centre meet its 20% target? | Compare both endpoints with the target. Then test long-run coverage on a file with a known population proportion. |
| [3.5 Setting up a test](<Topic 3.5/topic-3-5.qmd>) | What would count as evidence before seeing the sample? | Specify a population parameter, a method and hypotheses. Check expected counts at the null rate. |
| [3.6 p-Values](<Topic 3.6/topic-3-6.qmd>) | How often would this audit give 36 or fewer long waits? | Simulate the null distribution, shade the appropriate tails and explain the probability in context. |
| [3.7 Carrying out a test](<Topic 3.7/topic-3-7.qmd>) | How few long waits would convince you? | Calculate a test statistic and p-value, make a formal decision and justify a conclusion in context. |
| [3.8 Errors and power](<Topic 3.8/topic-3-8.qmd>) | Could the same decision be right in one population and wrong in another? | Classify outcomes, assess consequences and compare test designs at a specific alternative. |
| [3.9 Sampling differences](<Topic 3.9/topic-3-9.qmd>) | Could the sample rates put the centres in the opposite order? | Model the difference between independent sample proportions and check all four expected counts. |
| [3.10 Estimating the difference](<Topic 3.10/topic-3-10.qmd>) | How precisely can the two audits estimate the gap? | Check the design and four observed counts, then construct a two-sample z-interval using a separate estimate for each group. |
| [3.11 Using the interval](<Topic 3.11/topic-3-11.qmd>) | Could a higher long-wait rate still fall short of a funding rule? | Match a claim to an interval, explain confidence and check long-run coverage. |
| [3.12 Planning a test](<Topic 3.12/topic-3-12.qmd>) | Would a manager and a reporter ask the same question? | Define the populations, specify a test and verify the design and pooled expected counts. |

The second pair of topics uses a new reporting period so the proportion being estimated is unknown. The coverage activity returns to the known earlier file, where a capture or miss can be verified. Topics 3.5 and 3.6 return to the new period. The 20% benchmark is hypothetical. It differs from both the 18% sample result and the known earlier rate. Topic 3.7 returns to the same sample, distinguishing simulated counts from a normal approximation. Topic 3.8 uses the decision threshold to investigate error probabilities and design a future audit.

For Topics 3.9 and 3.10, keep the order Harbour minus Ridge on the board. In the simulation the two population rates are given. In the new audit the rates are unknown. Ask students which quantities can go under the square root in each setting. Reverse the order and check what happens to the signs, the endpoints and the width.

In Topic 3.11, ask the class to distinguish any increase from an increase of more than five percentage points. In Topic 3.12, return to the study plan and set the alternative before opening the results. The equality test assumes a common rate. Ask students to explain why that changes which counts they must check.

Allow two class periods for 3.1 and one for 3.2. One possible break in 3.1 comes just before the shuttle example. For 3.2, try the library example with three groups assigned sample sizes 99, 100 and 101. Ask each to defend its conclusion before combining the answers. The longer practice sets also work as homework.

## Source and validation

See the [Fall 2026 course description](https://apcentral.collegeboard.org/media/pdf/ap-statistics-course-and-exam-description.pdf#page=91), printed pages 86–107. Each topic keeps its own chapter, objective map, implementation notes, JavaScript and independent arithmetic test. The original practice banks are in [Problem Bank/original/unit-3](<../Problem Bank/original/unit-3>). The common Lua filter supplies MathML, printable solutions and the non-scripted alternative.

The visitor counts and random sample without replacement come from [Topic 2.12](<../Unit 2/Topic 2.12/assets/sampling212.js>). Its read-only visitor interface exposes the existing counts, sample function and first draw. The original controls and return values remain available. The new shared footer loads the scripts in order only on pages with a Unit 3 lab. Shared drawing, dynamic LaTeX templates and controls use native HTML, MathML and SVG. The activities make no external requests and store no student responses. The reader loads its local JSON as elsewhere in the book.

From the repository root, run the existing Quarto render and course test runner. The topic tests check data and arithmetic without rendering. The [sampling](../site/tests/check_unit3_sequence.py), [confidence interval](../site/tests/check_confidence_browser.py), [hypothesis test](../site/tests/check_hypothesis_browser.py), [decision and power](../site/tests/check_decisions_browser.py), [two-sample](../site/tests/check_two_sample_browser.py) and [claims and test setup](../site/tests/check_claims_setup_browser.py) browser suites use the rendered book, a local HTTP server and Playwright. The existing editorial practice suite also covers every new item and both print modes.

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
python "Unit 3/Topic 3.5/tests/check_setup35.py"
python "Unit 3/Topic 3.6/tests/check_pvalues36.py"
python site/tests/check_test_practice.py
python site/tests/check_hypothesis_browser.py
python "Unit 3/Topic 3.7/tests/check_test37.py"
python "Unit 3/Topic 3.8/tests/check_power38.py"
python site/tests/check_inference_practice.py
python site/tests/check_decisions_browser.py
python "Unit 3/Topic 3.9/tests/check_difference39.py"
python "Unit 3/Topic 3.10/tests/check_interval310.py"
python site/tests/check_two_sample_practice.py
python site/tests/check_two_sample_browser.py
python "Unit 3/Topic 3.11/tests/check_claims311.py"
python "Unit 3/Topic 3.12/tests/check_pooled312.py"
python site/tests/check_claims_setup_practice.py
python site/tests/check_claims_setup_browser.py
python site/tests/check_unit3_sequence.py
python site/tests/check_editorial_practice.py
~~~
