# Topic 2.11 The Normal Distribution

Edit the chapter in `topic-2-11.qmd` and its activities and static plots in `assets/`. The original question bank lives at `../../Problem Bank/original/unit-2/topic-2-11.json`. The shared practice filter produces MathML and an offline reading alternative. The live panel uses the shared reader over HTTP.

## Coverage and sources

See `objectives.json` for individual section anchors. The [Fall 2026 CED](https://apcentral.collegeboard.org/media/pdf/ap-statistics-course-and-exam-description.pdf#page=79) covers this topic on printed pages 74–76, with skills 3.C, 3.D and 4.C.

| Objective | Chapter coverage |
| --- | --- |
| A | Measurement, probability as area, model suitability, symmetry, centre and spread |
| B | Standard normal parameters and recovering a mean and SD from two quantiles |
| C | Empirical rule, strips and tails, benchmark versus computed area |
| D | Left, right and interval CDF calculations, continuous boundaries and a released example |
| E | Inverse CDF for lower, upper, middle and extreme regions, including E.2.i–iv |
| F | Percentile ranks for a specified group and comparisons across scales |

The five mathematical disclosures explain point probability, symmetric strips, standardization and its inverse, CDF subtraction and complements, and the cumulative inputs for equal tails. A further check distinguishes the 97.5th percentile from the two-SD benchmark. The binomial count reuses Topic 2.10.

The bottle, test score and repair examples draw from Chun Li’s Topic 2.11 Quarto slides and Midterm 2 preparation guide. These are instructional models. The real [SAT table](https://research.collegeboard.org/reports/sat-suite/understanding-scores/sat) reports user percentile 92 and nationally representative percentile 97 at 1390 in the table consulted in December 2026. [Desmos documentation](https://help.desmos.com/hc/en-us/articles/360022401451-Probability-Distributions) supplies the command syntax.

Reviewed the [released question archive](https://apcentral.collegeboard.org/courses/ap-statistics/exam/past-exam-questions) and the two examples in the classroom slides. Selected [2026 Question 3 A–B](https://apcentral.collegeboard.org/media/pdf/ap26-frq-statistics.pdf#page=6) and checked the [scoring guide](https://apcentral.collegeboard.org/media/pdf/ap26-sg-statistics.pdf#page=11) for the normal-to-binomial connection. [2023 Question 6(a)](https://apcentral.collegeboard.org/media/pdf/ap23-frq-statistics.pdf#page=16) and its [scoring guide](https://apcentral.collegeboard.org/media/pdf/ap23-sg-statistics.pdf#page=30) offer an alternative bounded interval, already developed through the bottles. The selected task is briefly paraphrased with an original solution. No exam image, full exam, student records or restricted material is bundled.

## Lab and validation

The curve uses fixed horizontal and vertical scales. The horizontal window runs from 444 to 556 mL. Probabilities include the full tails. The static SVGs sample the normal density at 18 intervals per standard deviation. The live graph samples every 0.5 mL or finer. Its probability calculation uses 128-panel Simpson integration about zero, with 40 bisections for inverse quantiles. Native controls support keyboard input. The print view shows the same reference as the no-script view while preserving the live state.

From the repository root, run these checks after a Quarto render.

```sh
python "Unit 2/Topic 2.11/tests/check_normal211.py"
python "Unit 2/Topic 2.11/tests/check_normal211_browser.py"
```

The source test compares 211 probabilities and 399 quantiles against Python's standard library. The browser test serves `docs/` on loopback by default. Set `CHROMIUM_PATH` to choose a browser and `NORMAL211_BASE_URL` to check another existing build.
