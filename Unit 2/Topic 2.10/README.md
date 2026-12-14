# Topic 2.10 The Binomial Distribution

This chapter adapts Chun Li’s Topic 2.10 Quarto free-throw lesson, Topics 2.8–2.10 study guide and Maple Hill School midterm review. The shot probabilities describe a hypothetical model. Mulberry32 with seed 20261130 reproduces the classroom digit stream. Each set consumes five draws. The first 100 sets yield frequencies 0, 4, 8, 28, 37 and 23. Reset restarts that stream. No learner responses are stored.

## Coverage and disclosures

See [objectives.json](objectives.json) for the Fall 2026 CED, printed pages 72–73. BINS and the working-bulb example cover A. The simulation covers D and contextual interpretation in C. The count distribution, combinations and shaded-event lab address E. The mean and spread discussion covers B and C. The playlist brings the ideas together.

The five native explanations cover the estimate denominator, listing ten paths, counting success positions and multiplying their probabilities, cumulative endpoints, and the optional independent-score derivation of mean and variance. The 10% check is a rule of thumb for approximate independence. The simulation uses empirical variance with divisor M. The usual sample variance has divisor M−1.

## Sources

The [AP Central archive](https://apcentral.collegeboard.org/courses/ap-statistics/exam/past-exam-questions) includes [2025 Question 3, parts B and C](https://apcentral.collegeboard.org/media/pdf/ap25-frq-statistics.pdf#page=6) and its [scoring guidelines](https://apcentral.collegeboard.org/media/pdf/ap25-sg-statistics.pdf#page=14). These parts link a distribution choice to a mean, a tail and a contextual judgement. The chapter gives an original explanation and links to both documents. It includes no exam PDF or private question data. Calculator commands follow the [Desmos distribution documentation](https://help.desmos.com/hc/en-us/articles/360022401451-Probability-Distributions).

## Editing and checks

The chapter, topic assets and tests live here. Edit the [practice bank](<../../Problem Bank/original/unit-2/topic-2-10.json>) for the shared reader. The chart shows success counts from 0 through n. Change n from 1 to 20 or p from 0 to 1 in intervals of 0.05. Shading and underlines identify the selected event. Both labs provide equivalent text and tables. The main text retains complete worked examples, including simulated frequencies and exact probabilities for print and no-script reading.

Run `python tests/check_binomial210.py` here. After rendering the book, run `python tests/check_binomial210_browser.py` with Playwright and Chromium. Optional environment variables are `CHROMIUM_PATH` and `BINOMIAL210_BASE_URL`.
