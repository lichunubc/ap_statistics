# Topic 3.3 Constructing a Confidence Interval for a Population Proportion

[Fall 2026 course description, printed pages 88–89](https://apcentral.collegeboard.org/media/pdf/ap-statistics-course-and-exam-description.pdf#page=93) · [Lesson](topic-3-3.qmd) · [Objectives](objectives.json) · [Original practice](<../../Problem Bank/original/unit-3/topic-3-3.json>)

## Suggested sequence

1. Give students the two audits before naming the procedure. Ask them to draw two ranges and justify the centre and relative width. Use the activity to compare the ranges, identify the population and check the three conditions. Ask why the count check has changed since Topic 3.2.
2. Construct the interval by hand and use the graph to connect the middle area to the critical value. Work backward from an interval to its midpoint and half-width. Finish by planning a new audit under two assumptions about the expected proportion. Topic 3.4 revisits the original audit for interpretation and claims.

## Data and implementation

The hypothetical reporting period has 100,000 visits and an unknown long-wait rate. The earlier period's 0.1669 describes a different file. Each comparison fixes the observed proportion at 0.18, with possible sample sizes chosen to produce whole counts. The audit is a simple random sample without replacement. All available sample sizes meet the 10% condition. The smallest setting has only nine long waits, so the activity withholds the interval.

The display uses the one-sample normal interval for a population proportion. Endpoints are based on the unrounded standard error. The proportion scale stays fixed from 0% to 36%. The standard normal display uses a separate axis from −3.5 to 3.5. Its cutoffs change with the confidence level. Numeric expressions are Quarto-compiled LaTeX templates populated with the shared Unit 3 MathML helper.

The planner uses a new sample and the same confidence level, with a prior planning estimate of 0.18 or the conservative value 0.50. The sample-size calculation uses integer thousandths for the critical values and whole percentages for the planning estimates and target margins before taking a ceiling. Explicit classroom multipliers of 1.645, 1.96 and 2.576 make the last required observation reproducible. The lesson addresses the special case in which the full 95% quantile and the rounded textbook value fall on opposite sides of the 630-visit boundary.

[Source checks](tests/check_interval33.py) use only the Python standard library. The paper table and planning example remain available without scripts and in print.
