# Topic 3.2 Sampling Distributions for Sample Proportions

[Course description, printed page 87](https://apcentral.collegeboard.org/media/pdf/ap-statistics-course-and-exam-description.pdf#page=92) · [Objective map](objectives.json) · [Lesson](topic-3-2.qmd) · [Practice](<../../Problem Bank/original/unit-3/topic-3-2.json>)

Students calculate the mean and SD (3.2.A, skill 3.D), check sampling and normality conditions (3.2.B, skill 4.E) and explain centre, spread and probability in context (3.2.C, skill 4.D).

## Data and implementation

The constructed visitor population in Topic 2.12 has 16,690 records strictly over six minutes. Independent Bernoulli draws with probability 0.1669 give the same binary distribution as selecting a record uniformly with replacement. The other population settings are hypothetical. Each sample contributes one count divided by the sample size. The bar height is its fraction of all samples. The sample SD readout describes the plotted dataset, with the number of repetitions as divisor. The theoretical spread uses the population proportion. The displayed curve uses normal density multiplied by the spacing between possible proportions. It is a visual comparison, not an exact probability at a point. The display suppresses the curve and explains why if this scaling would exceed 100%.

Stored histograms retain every possible success count. At most 2,000 groups are regenerated after changing a parameter. Repetitions can be added without retaining all raw observations. The saved histogram is a separate copy. The optional threshold includes every count at least as large as the ceiling of 28 times the sample size divided by 100. At sample size 100 and population proportion 0.20, the normal calculation without continuity correction gives 0.0228 and the exact binomial upper tail gives 0.0342.

The library example is a separate without-replacement design. Comparing integer products avoids misclassifying equality, including ten expected failures when the proportion is 0.90 and the size is 100. A voluntary response design still fails the randomization check. The [source checks](tests/check_proportions32.py) independently evaluate the classroom examples and practice calculations.
