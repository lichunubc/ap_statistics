# Topic 2.8 Introduction to Random Variables and Probability Distributions

Edit the chapter in `topic-2-8.qmd`, models in its tables, and behaviour in `assets/random28.js`. The reading-days chart uses the printed cumulative row for its calculations. Each bar’s percentage before scaling equals its probability divided by 0.20. The coin chart compares fresh independent simulated trials with the exact head-count distribution. Neither widget stores responses or uses external services.

## Coverage and sources

- [Fall 2026 CED](https://apcentral.collegeboard.org/media/pdf/ap-statistics-course-and-exam-description.pdf#page=74), printed p. 69. Objective 2.8.A and skill 3.A. See `objectives.json` for the full section map. Sections on recording, modelling, simulation, repairs and reading days cover EK 1–5 respectively, followed by independent construction.
- Chun Li's Maple Hill School Topics 2.8 and 2.9 slides and Topics 2.8–2.10 study guide supply the illustrative coin record, hypothetical shop and reading-day models, and two-toss check. The hour model continues into Topic 2.9.
- Reviewed the [official archive](https://apcentral.collegeboard.org/courses/ap-statistics/exam/past-exam-questions). [2023 Q3(a)](https://apcentral.collegeboard.org/media/pdf/ap23-frq-statistics.pdf#page=8) directly tests a missing probability and an inclusive tail. A new explanation uses its data and links to the [scoring guide](https://apcentral.collegeboard.org/media/pdf/ap23-sg-statistics.pdf#page=12). The 2026 Q3(b) distribution requires binomial methods taught later.
- The original questions live in [the central bank](<../../Problem Bank/original/unit-2/topic-2-8.json>). The released exam example is separate from that bank.
- The four explanatory disclosures cover mass and total probability, relative frequency, the CDF endpoint convention, and interval subtraction including the jump formula.

## Checks

Run `python tests/check_random28.py` here. After rendering the book, run `python tests/check_random28_browser.py`. Optional environment variables are `CHROMIUM_PATH` and `RANDOM28_BASE_URL`. The printed activity gives manual simulation instructions and a fresh unmarked graph, leaving the onscreen trial history and interval unchanged.
