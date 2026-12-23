# Changelog

## December 22, 2026 — Evaluating claims and planning a two-sample test

Topics 3.11 and 3.12 use the visitor-centre audit to check claims about a gap, investigate confidence through repeated sampling and plan a two-sample test with pooled expected counts. Each chapter includes eight multiple-choice questions and one written investigation with solutions.

## December 21, 2026 — Comparing two proportions

[Topics 3.9 and 3.10](https://github.com/lichunubc/ap_statistics/actions/runs/51270561562) compare long-wait rates at two visitor centres. Students simulate differences of independent sample proportions, then use two new samples to estimate the gap. The lessons include 16 original multiple-choice questions and two written investigations with solutions.

## December 21, 2026 — One-proportion tests, errors and power

[Topics 3.7 and 3.8](https://github.com/lichunubc/ap_statistics/actions/runs/50917830617) complete the visitor-centre test, compare potential errors and investigate the power of alternative designs. Each chapter adds eight multiple-choice problems and one written investigation with solutions.

## December 21, 2026 — Setting up tests and interpreting p-values

[Topics 3.5 and 3.6](https://github.com/lichunubc/ap_statistics/actions/runs/50910197041) return to the visitor-centre audit. Students choose a test before seeing results, verify the conditions, simulate null samples and compare one- and two-sided evidence. Each lesson has nine original practice problems with solutions.

## December 21, 2026 — One-proportion confidence intervals

[The 3.3 and 3.4 release](https://github.com/lichunubc/ap_statistics/actions/runs/50900408076) adds two lessons on interval estimates. Students construct an interval, choose a planned sample size and use both endpoints to judge a claim. A repeated-sampling activity connects confidence with long-run coverage.

## December 21, 2026 — Unit 3 opening lessons

[Topics 3.1 and 3.2](<Unit 3/README.md>) extend the visitor-centre sampling activity to bias and sample proportions. Each chapter includes eight multiple-choice questions and a written investigation. [The release workflow](https://github.com/lichunubc/ap_statistics/actions/runs/50864338495) published these two chapters and verified the live pages.

## 2026-12-14 — Interactive practice and lesson revisions

- Revised Topics 1.1–1.13 and 2.1–2.6, including histogram construction, repeated outliers, standardized scores, sampling, simulation and two-way tables.
- Added targeted feedback, a local retry list, draft retention during navigation and separate worksheet and solution print options in the shared practice reader.
- Added regression checks for practice, keyboard navigation, narrow layouts and interactive edge cases.

## 2026-12-14 — Unit 2 through Topic 2.12

Restored and extended Topic 2.7. Added Topics 2.8–2.12, original practice, six linked café investigations, interactive visualizations, objective maps and browser regression checks. Updated the landing pages, chapter sequence and source manifests. See [review notes](project/UNIT_2_REVIEW.md).

## 2026-10-19 — Topic 1.11 Random Sampling release

- Published a self-contained Topic 1.11 chapter covering simple random, stratified, cluster, systematic and with-replacement sampling under the Fall 2026 five-unit CED.
- Added a deterministic, keyboard-accessible 36-student sampling laboratory with step/all/reset controls, visible duplicate-draw multiplicities, invalid-seed handling, static/no-JavaScript support and responsive phone layout.
- Added ten original centrally stored practice questions with detailed solutions and rubrics through the shared one-question reader.
- Added instructor-authorized page-image crops from released 2025 AP Statistics Question 2, accessible descriptions and a sampling-design walkthrough without committing the complete exam PDF.
- Corrected a required objective-title field and 390-pixel horizontal overflow without weakening the existing regression gate.
- Preview and production both passed Quarto 1.9.38 rendering and all 19 suites. Production workflow [39300078519](https://github.com/lichunubc/ap_statistics/actions/runs/39300078519) also passed Pages deployment, revision-matched chapter verification, live navigation, problem-bank, student-presentation and Random Sampling browser checks for source `1698e719ff80015908ea16959ad5f160fb9b3ac5`.

## 2026-10-15 — Student presentation review, Topics 1.1–1.9

- Removed opening curriculum blocks and repeated administrative commentary, retaining source mappings and provenance.
- Fixed mathematical rendering in lessons, derivations and original-bank practice; preserved numerical answers.
- Simplified Practice headings and removed visible difficulty, internal IDs and skill labels.
- Added original released-question images, accessible descriptions and on-page enlargement beside worked examples.
- Reformatted Topic 1.9’s checklist and recorded future presentation rules.
- Added rendered-math, image, keyboard, mobile, print and no-JavaScript presentation tests; Actions establishes actual release status.

## 2026-10-15 — Topic 1.10 investigative questions and data collection (development)

- Added a self-contained textbook chapter mapped to all Fall 2026 CED Topic 1.10 learning objectives and knowledge statements.
- Added an interactive question builder and a selection/assignment conclusion laboratory with keyboard controls, reset and static interpretation.
- Added ten original topic-tagged questions in the reusable public practice reader with detailed solutions; retained the private homework reader.
- Embedded the official 2024 AP Statistics Free-Response Question 3 as same-page source PDF views with accessible text and an instructional walkthrough.
- Added deterministic objective/content tests and desktop/tablet/mobile Playwright checks for controls, MathML, practice, print and no-JavaScript content.

## 2026-10-15 — Topic 1.9 quantitative distribution comparisons

- Authored a textbook-style 1.9.A–E chapter with rigorous in-context graphical and numerical comparisons, interpretation of standardized relative positions and clear limits to z-score reasoning.
- Added linked original dotplot, modified boxplot and common-bin histograms for synthetic route-time samples, plus a z-score number-line explorer and accessible static data equivalents.
- Added ten original structured problem-bank exercises with worked answers and rubrics in the shared one-at-a-time panel; no secure classroom items are republished.
- Connected a genuine released 2026 AP Statistics free-response Question 1(B–C) with official scoring guidance using source links and independently written commentary.
- Added deterministic objective/answer/math checks and native browser tests for desktop/mobile, keyboard, no-JavaScript content, printing and MathML; publication is independently established by GitHub Actions checks.

## 2026-10-14 — Topic 1.8 graphical summaries

- Created a self-contained, officially mapped Topic 1.8 on five-number summaries, modified boxplots, mean–median patterns and responsible interpretation.
- Added an interactive dotplot/boxplot builder with progressive steps, changing datasets, custom observations, different whisker conventions and a static numerical fallback.
- Added nine original questions in the centralized public Problem Bank, with keyboard-friendly one-at-a-time practice, hints, feedback, worked solutions and a no-JavaScript print alternative.
- Documented the released 2019 AP Statistics FRQ 1(b)–(c) and its official rubric without copying the protected question, added independent arithmetic/browser tests, and made release topic counts derive from the live manifest.
- GitHub Actions' revision-matched build, full regression and Pages checks independently determine publication status.

## 2026-10-13 — Five-unit entrance and collapsed topic navigation

- Replaced homepage topic cards with five independently linked units using the exact supplied official unit titles. Moved the original six topic cards and dataset introduction into `Unit 1/unit-1.qmd` without changing any lesson or activity source.
- Added `Unit 2` through `Unit 5` landing pages labelled **Under construction**, with editing notes and no fictitious completed topics. Added the separate unit-status manifest.
- Set sidebar collapse depth and added an accessible, non-persistent disclosure button so topic lists start collapsed even on an active lesson. Unit-title links open the landing pages; mouse, Enter and Space operate the arrow button.
- Kept existing unit/topic folders, topic objective mappings, data, activity engines, legacy URLs and regression checks. Whole-book navigation assets/tests are in `site/`.
- Extended local and live navigation tests for five unit cards/pages, placeholder labels, keyboard/mouse disclosure, no-JavaScript links and desktop/tablet/phone layouts. The publishing workflow now supports non-publishing `preview/**` validation branches; only main can deploy. Build and live outcomes remain separately verified by GitHub Actions.

## 2026-10-13 — Topic 1.2 and independent Unit 1 structure

- Implemented Topic 1.2 **Variables**, aligned with Fall 2026 CED 1.2.A–C (pp.32–33): observational units, values, categorical/quantitative and discrete/continuous data, parameters/statistics, correct summary groups, and numerical category coding.
- Added three accessible activities (10 classification cases, four summary-role cases, four recoding modes) and ten original worked exercises. Quiz inputs start unselected and support keyboard operation, clear/next/restart and contextual explanations; print references and no-JavaScript answers are retained.
- Replaced topic-range navigation with one Unit 1 parent and six independent officially named topics. Moved teaching sources, topic assets, provenance and tests into `Unit 1/Topic 1.x/`; shared dependencies are documented under `Unit 1/Shared/`.
- Preserved all existing lesson content and activity engines, including the original 1.5/1.6 lessons as editable include sections. Generated compatibility pages preserve existing public URLs and anchors; datasets and unchanged engines have preservation checksums.
- Added layout/title/link/source checks, Topic 1.2 arithmetic and browser tests, native search/mobile-menu checks, a complete test runner and revision-matched live verification. The existing publishing workflow remains the publication route. Source inclusion does not by itself assert live deployment.

## 2026-10-13 — Topic 1.4 categorical charts

- Added `topic-1-4.qmd` with categorical bar and pie construction, appropriate baselines, clear axes/units/titles, category ordering, sector-angle calculations, count-versus-percentage group comparisons, and eight original worked exercises.
- Added keyboard-accessible chart builders, a grouped count-versus-percentage comparison and five neutral-initial-state audit questions with explanatory feedback.
- Preserved the School A/B, movie-satisfaction and study-location hypothetical datasets and their provenance; added static screen tables and print-ready references.
- Added dedicated Topic 1.4 browser/arithmetic tests, navigation, curriculum mapping and deployment verification. Topic 1.2 is managed independently.

## 2026-10-13 — Topic 1.3 categorical tables

- Added `topic-1-3.qmd`: frequency/relative-frequency tables, percentages, labelled ratios, correct denominators, modal category versus majority, justified claims, and seven original problems with full answers.
- Added keyboard-accessible tally construction (one/five/all/reset), part-to-whole/part-to-part denominator explorer, and four neutral-initial-state evidence checkpoints with explanations.
- Reused the synthetic School A survey and distinct study-location/movie examples from `data/foundations.json`, without creating fictitious raw records or altering the quantitative sample.
- Added reusable `assets/categorical-tables.js` and CSS, accessible static and print references, automated arithmetic/browser/desktop/mobile checks, navigation and curriculum mapping.
- Retained all Topics 1.1 and 1.5–1.6 source chapters and URLs. The workflow records independent build, test, and deployment results.

## 2026-10-13 — Foundations release 1 (Topic 1.1)

- Added `topic-1-1.qmd`: population/sample/data/context, investigative-versus-survey questions, consistent recording rules and six original practice problems with worked answers.
- Added a fixed-population selection explorer and three-case question workshop with neutral initial answers, reset, keyboard controls and static print references.
- Retained the separate 40-response categorical and 24-time quantitative examples; recorded the reusable foundations datasets and provenance.
- Broadened book branding to **AP Statistics: Learning from Data**, preserving all existing 1.5–1.6 URLs.
- Added an authoring template, contributor guide, curriculum/topic manifest and roadmap for future course iterations.
- Made preview navigation follow the configured chapters; retained the existing regression suite and added foundations tests to publishing.

Source release status and the scheduled follow-on topics are tracked in `project/topic-status.json` and `project/expansion-state.json`. GitHub Actions is the source of truth for build/deployment outcomes.

## 2026-10-14 — Topic 1.7 quantitative summaries

- Added textbook-style content covering 1.7.A–F, linked visual summaries, ten original problem-bank questions, expandable derivations/conventions, and an independently sourced 2024 AP Statistics released-exam example.
- Expanded navigation and mathematics/browser regression tests while preserving all earlier six topics and restricted homework references. Preview validation and live release status are tracked independently.
