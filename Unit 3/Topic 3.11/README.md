# Topic 3.11 Justifying a Claim Based on a Confidence Interval for the Difference Between Two Population Proportions

[Fall 2026 course description, printed pages 104–105](https://apcentral.collegeboard.org/media/pdf/ap-statistics-course-and-exam-description.pdf#page=109) · [Lesson](topic-3-11.qmd) · [Objectives](objectives.json) · [Original practice](<../../Problem Bank/original/unit-3/topic-3-11.json>)

## Teaching sequence

1. Put the two claims on the board before showing the graph. One group represents the visitor centre. Another must apply the funding rule. Have both groups mark their target and circle the endpoint that matters.
2. Ask for a plausible gap on each side of five percentage points. The audit supports a positive gap at 95% but leaves the funding decision unresolved. Try the two-point target at 90% and 95% to see how the same evidence looks at different confidence levels. Choose the level in advance for an actual study.
3. Swap the order and ask what must happen to the inequality and threshold to preserve the claim. The menus keep the original comparison. Read the displayed mathematical statement aloud before checking the answer.
4. Repeat sampling from two model populations. Identify the fixed quantity and the quantities that move. Ask how an interval could capture the gap while also containing zero. The paper example provides just such a case.
5. Finish with the museum experiment. Ask which feature of the design supports a causal comparison and which feature limits generalization.

## Reference results

The chapter continues [the two independent audits](<../Topic 3.10/topic-3-10.qmd#audit310>). The confidence intervals below estimate the population long-wait rate at Harbour minus the rate at Ridge, using 42 of 200 and 18 of 150 visits.

| Confidence | Interval | Can we rule out zero? | Can we establish a gap above 2 percentage points? |
|:--|:--|:--|:--|
| 90% | (0.0256,0.1544) | Yes | Yes |
| 95% | (0.0132,0.1668) | Yes | No |
| 99% | (-0.0109,0.1909) | No | No |

All comparisons use unrounded endpoints. Reversing the order maps each interval from (L, U) to (−U, −L). For a one-directional claim, look for the entire two-sided confidence interval on the required side of the target. The confidence level describes a method of constructing intervals. Avoid interpreting it as the probability that a fixed claim is correct.

## Repeated sampling

The activity draws independent samples with replacement from model populations with rates 0.20 and 0.12. Each new pair uses the same two sample sizes. The exact model gap is 0.08. Pairs with any of the four observed counts below ten are counted as skipped. The denominator is the number of intervals built. A skipped pair is never counted as a miss.

About 1.11% of pairs fail the count checks in this model. Summing the independent binomial probabilities for the qualifying pairs gives long-run capture rates of 90.33%, 95.23% and 99.08% at the three levels, respectively. These reference values account for discrete sample counts, the observed-count screen and the rounded critical values. They are useful for a teacher checking the simulation. Students only need the usual approximate confidence-level interpretation.

The [activity](assets/claims311.js) keeps cumulative capture counts for each confidence level on the same sample pairs. Only the latest 20 qualifying pairs need to be retained. The table lists their counts, intervals and optional capture indicators in graph order. All calculations stay in the page.

Run the [independent numerical check](tests/check_claims311.py) from the book root. It verifies all 72 choices of confidence level, cutoff, relationship and order, the paper examples, the randomized experiment and the long-run capture rates.

~~~sh
python "Unit 3/Topic 3.11/tests/check_claims311.py"
~~~
