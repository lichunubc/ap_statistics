# Topic 2.9 Parameters of Random Variables

The chapter follows Chun Li’s Maple Hill School Topics 2.8–2.9 slide sequence and Topics 2.8–2.10 study guide. The repair counts, packing times and game payouts are hypothetical models. The repair distribution matches Topic 2.8. In the first activity, each independent uniform draw is mapped to one hour’s count with cut points 0.10, 0.40 and 0.80. In the second, students hold the mean fixed at two minutes while varying the distance and probability of the outer values.

## Coverage and editing

The [Fall 2026 course framework](https://apcentral.collegeboard.org/media/pdf/ap-statistics-course-and-exam-description.pdf#page=75) covers Topic 2.9 on printed pages 70–71. See `objectives.json` for the section mapping and four disclosure anchors.

- 2.9.A.1 covers fixed parameters and the difference between model and observed means.
- 2.9.A.2 covers probability weights, expected value and long-run interpretation.
- 2.9.A.3 covers squared deviations, variance, standard deviation, their units and constant outcomes.
- 2.9.B.1 covers contextual interpretations for repairs per hour, minutes per order and dollars per play. Skills 3.B and 4.D link calculations to claims.

The two activities use `assets/expected29.js` with native controls, labelled values, live summaries and printable fallback prompts. The topic bank lives in `../../Problem Bank/original/unit-2/topic-2-9.json`. Keep the original-practice host in the chapter so the shared reader handles hints, checking and printed solutions. Run `python tests/check_expected29.py` here. After rendering the book, run `python tests/check_expected29_browser.py`. Set `CHROMIUM_PATH` for a system browser or `EXPECTED29_BASE_URL` to test a served book.

## Released example

Checked the [official archive](https://apcentral.collegeboard.org/courses/ap-statistics/exam/past-exam-questions) and selected [2025 Question 5A(i–ii)](https://apcentral.collegeboard.org/media/pdf/ap25-frq-statistics.pdf#page=8) with its [scoring guidelines](https://apcentral.collegeboard.org/media/pdf/ap25-sg-statistics.pdf#page=25). A uniform draw from an empirical distribution distinguishes adding selected probabilities from calculating a weighted mean. The chapter presents the numerical data with an original explanation and links to the originals. The remaining inference tasks in parts B and C are outside this topic. The separate practice bank contains original questions.
