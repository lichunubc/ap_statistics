# Unit 2 review • December 14, 2026

Prepared against the [main revision](https://github.com/lichunubc/ap_statistics/tree/6c9577e6744d3629a5788db263c665a9cdea318d). The publishing workflow verifies the deployed revision and chapter resources on GitHub Pages.

## Teaching sequence

The [November 17 draft](https://github.com/lichunubc/ap_statistics/tree/preview/overnight-20261117-topic-2-7/Unit%202/Topic%202.7) supplied the die comparison, its tests and eight original items. The revised 2.7 adds the deck diagram, explanations of the formulas and a café application. The other chapters draw on the Maple Hill School classroom slides for Topics 2.8–2.12, the Topics 2.8–2.10 guide and the Midterm 2 preparation guide. The [unit notes](<../Unit 2/README.md>) trace the six linked café questions. Practice files contain no class submissions or restricted question sets.

The chapter folders map each objective and essential knowledge statement to a section. Page numbers below refer to the [Fall 2026 course description](https://apcentral.collegeboard.org/media/pdf/ap-statistics-course-and-exam-description.pdf). Each chapter cites the official released question and scoring guidelines beside its own explanation or in the source notes. The exam applications are separate from the original exercises.

| Topic | Printed pages | Objectives | Released application |
| --- | --- | --- | --- |
| 2.7 Independent Events and Unions of Events | 68 | A | 2025 Q3A and 2026 Q5C |
| 2.8 Introduction to Random Variables and Probability Distributions | 69 | A | 2023 Q3(a) |
| 2.9 Parameters of Random Variables | 70–71 | A–B | 2025 Q5A |
| 2.10 The Binomial Distribution | 72–73 | A–E | 2025 Q3B–C |
| 2.11 The Normal Distribution | 74–76 | A–F | 2026 Q3A–B |
| 2.12 Sampling Distributions and the Central Limit Theorem | 77 | A | 2023 Q6(c) |

## Teaching Topic 2.12

The heading, sidebar and unit card say **Sampling Distributions** to keep the theorem a discovery. The full official title remains in the source note, curriculum map, question bank and topic manifest.

1. Ask what one dot represents. Draw a sample of five visitors, add rows and switch from the mean to the median without replacing those rows.
2. Compare the three graphs with a right-skewed population. Hold the number of rows fixed while changing sample size. Try the two-peak population before showing the normal overlay.
3. Pause at **A one-minute search**. Students search for “what is the most important theorem in statistics” or write a prediction offline. Open the theorem together and relate each part to the graphs.
4. Shuffle the eight observed responses into two groups of four. Compare the simulated distribution with all 70 assignments. Discuss what was fixed and what was randomized.

## Local verification

The complete five-unit configuration rendered with Quarto 1.9.38, both practice filters and the standard pre- and post-render scripts. This produced 34 configured pages plus 12 compatibility pages. The 49 checks registered in the course runner passed locally across the validation runs. A first pass caught a redundant print handler in 2.12. The final render uses the shared handler, and the topic and sequence tests passed on that render. Chromium was used for desktop, tablet and phone checks. Live hosting and browser engines other than Chromium were outside this local review.

- Verified the chapter order, sidebar and next links, native search, local assets, formulas, and objective anchors.
- Tested distribution calculations, including all 420 binomial settings, cumulative endpoints, inverse normal calculations and the exact randomization distribution.
- Checked the 48 multiple-choice questions, six written prompts and their model answers, with no selected answer on a new question. Checked print restoration and the static alternative without JavaScript.
- Some long display equations scroll within their own line on very narrow phones. The six practice panels fit at 320 and 390 pixels with hints and answers expanded.

To repeat from the book root, use the repository's normal setup and run the following commands.

~~~sh
quarto render
python tools/check_all.py
~~~
