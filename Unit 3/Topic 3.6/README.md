# Topic 3.6 p-Values

[Fall 2026 course description, printed pages 94–95](https://apcentral.collegeboard.org/media/pdf/ap-statistics-course-and-exam-description.pdf#page=99) · [Lesson](topic-3-6.qmd) · [Objective map](objectives.json) · [Practice](<../../Problem Bank/original/unit-3/topic-3-6.json>)

## Suggested sequence

1. Collect predictions for the chance of at most 36 long waits in a sample of 200 if the manager's benchmark holds. Ask what is fixed and what varies.
2. Draw one audit. Mark where 36 falls. Add more audits and decide whether ties should count. Reveal the tail and compare with the predictions. Move the observed count to 28 and ask why the evidence changes.
3. Choose **Load worked run**, then **Show tail** to replay the example. Assign each of three groups a different preselected direction. Keeping the audits fixed, ask each group to identify the bars it needs and justify including or excluding 36 and 44.
4. Use the standard normal model to compare left, right and two-sided probabilities for a supplied statistic. Ask how a negative statistic could give a large right-tail p-value. End with a full sentence explaining the manager's result.

## Simulation details

The audit uses the population size from the Topic 2.12 visitor file. The null file has exactly 20,000 long waits out of 100,000 visits. The known earlier rate of 0.1669 and the new observed rate of 0.18 serve different purposes. Neither generates the simulation.

Each draw uses the remaining fraction of long waits in the file. A new sample restores the full file. Each bar counts samples with one particular number of long waits. The horizontal scale expands if necessary. The vertical scale adjusts to the tallest bar. The table includes every nonempty bin. The simulated fraction includes ties and uses the total number of simulated audits. The two-sided comparison measures absolute distance in counts from 40. At an observation of 40, every simulated sample qualifies once.

The reproducible demonstration starts the Park–Miller generator at 20261221. The largest integer multiplication stays inside the exact integer range of JavaScript numbers. The ordinary draw buttons use fresh pseudorandom numbers. Changing the slider or alternative reuses the existing frequencies.

The normal activity uses standard normal probabilities for five supplied statistics. The graphic is drawn over four standard deviations on either side of zero. The displayed probability includes the full tails and uses unrounded probabilities before rounding to four decimals. The separate transit example uses results consistent with 357 and 345 on-time departures in 400 under a 90% null rate.

## Validation

[Arithmetic checks](tests/check_pvalues36.py) use an independent integer implementation of the seeded draws, exact finite-population probabilities and the Python standard normal distribution. [Browser tests](../../site/tests/check_hypothesis_browser.py) compare plotted and tabulated membership, verify all fifteen normal model settings and check the printable and non-scripted alternatives.
