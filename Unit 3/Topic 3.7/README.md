# Topic 3.7 Carrying Out a Test for a Population Proportion

[Fall 2026 course description, printed pages 96–97](https://apcentral.collegeboard.org/media/pdf/ap-statistics-course-and-exam-description.pdf#page=101) · [Lesson](topic-3-7.qmd) · [Objectives](objectives.json) · [Original practice](<../../Problem Bank/original/unit-3/topic-3-7.json>)

## Teaching sequence

1. Compare 36 and 30 long waits out of 200. Ask for a prediction of the largest count that could meet a lower-tailed 5% decision rule. Reveal the original test and let pairs search for the boundary.
2. Hold the count at 30. Ask students what could move the dashed line and what could move the solid line. Assign groups different plans in advance to distinguish changing the level from changing the alternative.
3. Reconstruct the calculation on paper. Compare the smooth normal tail with the discrete worked simulation in Topic 3.6. Ask why increasing the number of simulations need not remove the difference.
4. Require a full contextual conclusion for each of the two sample counts. Finish with the library's two-sided question and a discussion of exactly equal versus rounded p-values.

## Reference results

The audit uses a simple random sample of 200 visits from the constructed 100,000-visit reporting period in Topic 3.5. The outcome is a wait exceeding six minutes. The assumed rate of 0.20 supplies both the centre and null standard deviation. No additional visits or datasets are generated.

| Long waits | Lower-tail p-value | Decision at 5% |
|---:|---:|---|
| 36 | 0.2398 | Fail to reject |
| 31 | 0.0558 | Fail to reject |
| 30 | 0.0385 | Reject |
| 26 | 0.0067 | Reject |

The largest count leading to rejection for the lower-tailed normal test is 26 at 1%, 30 at 5% and 32 at 10%. These are boundaries for the specified normal procedure. The discrete simulation from Topic 3.6 includes the entire observed count, which can yield a different tail area. The lesson compares both methods for 36 long waits.

The separate library example returns to the 17 late returns among 150 loans in Topic 3.5. Its two-sided p-value is approximately 0.1324.

## Implementation and checks

The [activity](assets/test37.js) uses the existing Unit 3 MathML helper and chapter-local templates. The continuous graph shows four standard deviations on either side of zero. It shades the p-value and marks the rejection cutoff or cutoffs implied by the specified plan. The full normal probability uses a convergent series on the slider range. No area is truncated in the calculation. The comparison uses the unrounded p-value, with equality leading to rejection.

The static investigation covers the same neighbouring counts in print and without JavaScript. The [source checks](tests/check_test37.py) verify the objective map, both worked examples, all 297 combinations of count, alternative and significance level, and the implied normal rejection regions using the Python standard library.
