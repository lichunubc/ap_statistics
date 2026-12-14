# Topic 2.7 · Independent Events and Unions of Events

The November 17 preview supplied the fair-die explorer, topic structure and eight multiple-choice questions. A ninth, written question revisits the café dataset and asks students to critique a claim about app orders and coffee. This chapter builds on the same three-red, two-blue bag as Topic 2.6. It uses the 755 successful groups of four spins out of 1,000 simulated groups recorded in the Maple Hill School probability lesson, slide 30. The results illustrate a simulation and the separate exact model. No classroom records or slide bundle are required.

## Coverage and editing

The [Fall 2026 AP Statistics course description](https://apcentral.collegeboard.org/media/pdf/ap-statistics-course-and-exam-description.pdf#page=73), printed p. 68, assigns skill 3.C to 2.7.A. Edit the chapter in [topic-2-7.qmd](topic-2-7.qmd) and section coverage in [objectives.json](objectives.json). Original practice uses the [central bank](<../../Problem Bank/original/unit-2/topic-2-7.json>).

| Required knowledge | Check in this lesson |
|---|---|
| 2.7.A.1 | Compare conditional, marginal and joint probabilities on the die. Use replacement to explain a product. |
| 2.7.A.2 | Distinguish either or both, exactly one, both and neither on the card diagram. |
| 2.7.A.3 | Count shared outcomes once and apply the addition rule to the die and deck. |

The formula disclosures are `why-product27` for the equivalence of the independence tests, `why-union27` for inclusion–exclusion and `why-complement27` for repeated misses. Controls in `assets/event27.js` highlight the results directly. The static die table and all four deck counts remain available in print or without scripts.

## Released applications

The [College Board public archive](https://apcentral.collegeboard.org/courses/ap-statistics/exam/past-exam-questions) supplied two brief contexts. The lesson summarizes the relevant numeric data and gives original reasoning with links to the question and scoring documents. No question-page copies or secure assessments are included.

- [2025 Q3A](https://apcentral.collegeboard.org/media/pdf/ap25-frq-statistics.pdf#page=6) and [scoring, p. 13](https://apcentral.collegeboard.org/media/pdf/ap25-sg-statistics.pdf#page=13) connect replay to multiplying two equal probabilities.
- [2026 Q5C](https://apcentral.collegeboard.org/media/pdf/ap26-frq-statistics.pdf#page=8) and [scoring, p. 27](https://apcentral.collegeboard.org/media/pdf/ap26-sg-statistics.pdf#page=27) require separate evidence about event overlap and independence.

Run `python tests/check_event27.py` for source checks. After rendering the book, run `python tests/check_event27_browser.py` with Playwright and Chromium installed. The browser test also accepts `CHROMIUM_PATH` and `EVENT27_BASE_URL`.
