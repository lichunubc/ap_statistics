# Topic 3.4 Justifying a Claim Based on a Confidence Interval for a Population Proportion

[Fall 2026 course description, printed pages 90–91](https://apcentral.collegeboard.org/media/pdf/ap-statistics-course-and-exam-description.pdf#page=95) · [Lesson](topic-3-4.qmd) · [Objectives](objectives.json) · [Original practice](<../../Problem Bank/original/unit-3/topic-3-4.json>)

## Suggested sequence

1. Ask students to vote on the manager's announcement. Ask for two possible population values that would lead to opposite answers. Move the target to 10%, 20% and 25% while keeping the interval fixed. Ask students to say what the evidence supports each time.
2. Hold the observed proportion at 18% and the target at 20%. Increase the sample size to 1,800 and compare 95% with 99% confidence. The conclusion changes because the latter interval includes the target.
3. Switch to the earlier file. Draw before revealing the population value. Ask students what moved across samples. After revealing the value, read the table for one miss and one capture. Change the level with the same samples and compare the count across all intervals.
4. Close with a written report about the new period. Look for the parameter and context, both endpoints and an explicit comparison with the goal. Ask separately how the confidence level describes a procedure.

## Data and implementation

The claim activity uses hypothetical simple random samples from the **new** period in Topic 3.3. The true proportion is unknown. The display shows the one-proportion normal interval centred at 0.18, with 1.645, 1.96 and 2.576 as critical values. Decisions use unrounded endpoints, including equality when deciding whether a value is plausible.

The repeated-sampling activity uses the constructed **earlier** file in Topic 2.12. Of 100,000 visits, 16,690 involved waits above six minutes. Within each simple random sample, the chance of another long wait equals the number of remaining long waits divided by the number of remaining visits. Each new sample begins with the full file. Samples with fewer than ten of either outcome are counted separately and excluded from the interval denominator. The observed capture fraction can vary and the normal procedure is approximate.

The plot and table display the most recent 20 eligible intervals. The summary retains every eligible sample count for the current sample size. Changing the level recomputes those same intervals. Changing the size clears the sample history. All calculations run locally. The activity uses the Unit 3 MathML helper and has paper alternatives.

[Source checks](tests/check_claims34.py) recompute the worked examples, widths and decisions. [Browser checks](../../site/tests/check_confidence_browser.py) cover both lessons.
