# Topic 3.9 Sampling Distributions for the Difference Between Sample Proportions

[Fall 2026 course description, printed pages 100–101](https://apcentral.collegeboard.org/media/pdf/ap-statistics-course-and-exam-description.pdf#page=105) · [Lesson](topic-3-9.qmd) · [Objectives](objectives.json) · [Practice](<../../Problem Bank/original/unit-3/topic-3-9.json>)

## Teaching sequence

1. Give students the two counts and different sample sizes. Ask which sample has the higher long-wait rate. Have them write the subtraction order in words and predict the sign before doing the calculation.
2. Draw one sample from each centre. Ask what a single repetition contributes to the graph. Add 2,000 more pairs. Estimate the probability of a negative difference using the sign summary. The middle histogram bar can include small differences on either side of zero.
3. Reverse the order without drawing new samples. Ask students to predict the effect on the mean, the standard deviation, the proportion below zero and the proportion tied. The original events below zero become events above zero.
4. Show the model. Increase only Harbour's sample size, then change only Ridge's rate. Ask which change shifts the centre and which setting prevents use of the normal approximation. Check that students can explain why the two variance contributions add.
5. Have students justify the original sampling plan without replacement. Contrast that design with random assignment to two treatments. End by asking how the analysis changes once the two population proportions are unknown.

## Reference values

Harbour and Ridge are fictional. The population rates in this lesson are assumed for the simulation, independent of any observed audit. Each centre's designated success is a visit with a wait longer than six minutes.

| Design | Mean of Harbour minus Ridge | Standard deviation | Normal check |
|:--|--:|--:|:--|
| Original rates and sample sizes | 0.08 | 0.0388 | All four expected counts reach ten |
| Increase Harbour's sample to 400 | 0.08 | 0.0332 | Pass |
| Keep 400 at Harbour and set Ridge's rate to 0.05 | 0.15 | 0.0268 | Ridge has only 7.5 expected long waits |

The default normal approximation gives about 0.0196 for a negative difference. For the independent draws with replacement, summing the two binomial probability masses over strictly negative differences gives about 0.0191. A finite run also has simulation variability. The normal model applies approximately to the separate without-replacement example, where both sampling fractions are small.

## Implementation and checks

The [simulation](assets/difference39.js) draws independent Bernoulli outcomes for each sample. Integer cross-products preserve exact ties and frequency counts when sample sizes differ. Reversing order reflects the same records. Changes to rates or sample sizes start a new run. The simulated standard deviation uses all recorded differences with the number of repetitions as the denominator. It is omitted after one repetition.

Each graph shows percentages of sample pairs. A bin covers a multiple of the attainable spacing. In Harbour-first order, an exact halfway value goes to the upper bin, so every full bin contains the same number of lattice positions. The sign summary always uses the unrounded differences. The normal overlay scales density by the bin width and appears only when all four expected counts pass. The axis expands to include extreme draws and remains within the possible range of differences.

Run the [numerical check](tests/check_difference39.py) from the textbook root with the command below. It checks the curriculum map, the worked examples, 625 combinations of settings, bin boundaries, exact strict-tail probability and the normal approximation.

~~~sh
python "Unit 3/Topic 3.9/tests/check_difference39.py"
~~~
