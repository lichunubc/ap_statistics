# Topic 3.1 Estimators

[Course description, printed page 86](https://apcentral.collegeboard.org/media/pdf/ap-statistics-course-and-exam-description.pdf#page=91) · [Objective map](objectives.json) · [Lesson](topic-3-1.qmd) · [Practice](<../../Problem Bank/original/unit-3/topic-3-1.json>)

Students calculate a point estimate (3.1.B, skill 3.D) and justify whether a rule is unbiased by comparing the sampling mean with its target (3.1.A, skill 4.B). A simulation motivates the definition. The full visitor totals and enumeration of the shuttle pairs establish the exact conclusions.

## Data and implementation

The constructed visitor file is the one in Topic 2.12. Each simple random sample uses distinct record IDs. All records are eligible again at the start of the next sample. The three rules use the same observations. Timer A uses all actual waits. Timer B replaces every value above six by six. The first-draw rule records a single uniformly selected value before sorting. The two sample means have targets of 4 and 3.5795 minutes respectively when interpreted as means of the two recorded populations. Relative to actual time, Timer B has bias −0.4205 minute at every sample size.

Each graph uses intervals of width 0.2 minute, including the lower endpoint. Full-sample means for groups of five are spaced 0.2 minute apart. The SD describes the displayed estimates using the number of repetitions as divisor. The horizontal scales match, while vertical scales show percentages specific to each graph. Only the latest raw sample and the per-sample summaries are retained. Size changes draw up to 2,000 new samples. Changing rules retains the paired data.

The independent shuttle exercise uses the three values from Topic 2.12 with replacement. Reversing a pair of unequal values gives a second outcome. The written practice problem deliberately uses sampling without replacement instead. All prompts and solutions are original. The [source checks](tests/check_estimators31.py) verify both distributions and the answer key.
