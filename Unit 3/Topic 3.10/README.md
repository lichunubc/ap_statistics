# Topic 3.10 Constructing a Confidence Interval for the Difference Between Two Population Proportions

[Fall 2026 course description, printed pages 102–103](https://apcentral.collegeboard.org/media/pdf/ap-statistics-course-and-exam-description.pdf#page=107) · [Lesson](topic-3-10.qmd) · [Objective map](objectives.json) · [Practice](<../../Problem Bank/original/unit-3/topic-3-10.json>)

## Teaching sequence

1. Ask students to critique the manager's use of raw counts. Have pairs agree on an order and write the two population proportions in words. Which number in each fraction counts long waits? Which counts all sampled visits?
2. Use the dot to check the signed difference. Before revealing the endpoints, draw an interval by hand. Swap the order and ask which endpoint will become the lower endpoint. Repeat with 99% confidence so the interval extends across zero.
3. Hold confidence and the two sample rates fixed while doubling both sample sizes. Have students compare the margins with the original estimate of nine percentage points. Both variance contributions halve, so the margin decreases by a factor of one over the square root of two.
4. Assign each group one flawed study. Require them to identify the failed condition, cite evidence and propose a remedy. Contrast the four observed counts here with the four expected counts in [Topic 3.9](<../Topic 3.9/topic-3-9.qmd#conditions39>).
5. Work through the randomized map experiment. Ask why the sampling-fraction check is unnecessary and why random assignment does not guarantee a representative sample. Reserve formal claims based on intervals for Topic 3.11.

## Reference values

For Harbour minus Ridge, the original estimate is 0.09. The hypothetical population rates in Topic 3.9 do not enter the interval. The activity uses separate estimates for the two groups. It keeps the same axis limits in both directions and withholds the interval if any condition fails.

| Audit | Confidence | Standard error | Margin | Interval |
|:--|--:|--:|--:|:--|
| Original | 90% | 0.03916 | 0.06442 | (0.0256, 0.1544) |
| Original | 95% | 0.03916 | 0.07675 | (0.0132, 0.1668) |
| Original | 99% | 0.03916 | 0.10088 | (−0.0109, 0.1909) |
| Double | 95% | 0.02769 | 0.05427 | (0.0357, 0.1443) |

The [activity](assets/interval310.js) uses the same critical values as Topic 3.3. It carries full arithmetic precision after selecting the table value. Use unrounded intermediate values to reproduce the endpoints, especially the lower bound at 95%.

- **Volunteer reports** keep the original counts but lack random selection.
- **Small Ridge file** samples 150 visits from a file of 1,200. The usual approximation requires no more than 120.
- **Few long waits** records nine long waits out of 150 Ridge visits. A larger Harbour sample cannot repair a small Ridge count.

## Validation

[The source checks](tests/check_interval310.py) cover the objective map, all 30 combinations of study, confidence and order, the inclusive count and sampling-fraction boundaries and the worked experiment. [The browser checks](../../site/tests/check_two_sample_browser.py) exercise the rendered activity and practice. The printed lesson provides an equivalent comparison using the same audit data.
