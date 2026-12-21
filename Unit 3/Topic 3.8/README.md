# Topic 3.8 Potential Errors When Performing Tests

[Fall 2026 course description, printed pages 98–99](https://apcentral.collegeboard.org/media/pdf/ap-statistics-course-and-exam-description.pdf#page=103) · [Lesson](topic-3-8.qmd) · [Objectives](objectives.json) · [Practice](<../../Problem Bank/original/unit-3/topic-3-8.json>)

## Teaching sequence

1. Before defining either error, ask what could go wrong if the manager transferred a staff member from the desk or left one there unnecessarily. For the same observed sample, change the assumed population rate. Ask students to point to the part of the audit that stayed fixed. Use the four cases to name the errors.
2. Have students sketch the distribution of sample proportions at a true rate of 20% and at 14%. Mark the decision boundary on both. Discuss why the same left-hand region represents a false claim in one model and a correct detection in the other.
3. Pin the original model. Change one design setting at a time. Start with the significance level, then compare sample sizes and effect sizes. Ask students which changes can improve power without raising the chosen Type I error rate.
4. Use the parts supplier to distinguish an error from a consequence. Return to the visitor centre and defend the smallest offered design that gives at least 90% power at a true rate of 14% with a 5% significance level.

## Model and checks

The first activity reuses the Topic 3.7 normal approximation and lower-tail decisions at the 20% boundary. It keeps the policy fixed so each decision has a clear consequence. Selecting a true rate is a hypothetical comparison. A real sample does not reveal that truth.

The power activity uses continuous normal sampling distributions for the sample proportion. All settings meet the count and sampling-fraction checks in the visitor-centre example. The upper curve has the null standard deviation. The lower curve uses its own true rate to find its standard deviation. The rejection boundary comes from the null quantile and stays fixed across a pair of curves. Both curves share the same horizontal and vertical scales within a design. The area of a region gives its probability. The display window covers sample proportions from 0 to 0.40. Numerical probabilities include the full tails.

The model omits continuity and finite population corrections, consistent with the classroom one-proportion z-test. The optional calculation in the chapter gives the boundary for teachers and interested students. Very small error probabilities display as inequalities so that a rounded value cannot imply certainty. The comparison table saves one design in memory until reset, replacement or reload.

[Source tests](tests/check_power38.py) verify the objectives, the four possible outcomes, the 48 designs and power relationships. The [browser checks](../../site/tests/check_decisions_browser.py) cover both chapter activities in the rendered book.
