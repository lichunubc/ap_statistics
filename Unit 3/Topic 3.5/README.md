# Topic 3.5 Setting Up a Test for a Population Proportion

[Fall 2026 course description, printed pages 92–93](https://apcentral.collegeboard.org/media/pdf/ap-statistics-course-and-exam-description.pdf#page=97) · [Lesson](topic-3-5.qmd) · [Objectives](objectives.json) · [Original practice](<../../Problem Bank/original/unit-3/topic-3-5.json>)

## Teaching sequence

1. Read the visitor centre's claim aloud. Ask which result would favour the claim before students open the audit. Students familiar with the sample from Topics 3.3 and 3.4 can explain what they would have specified in advance. Ask them to define the parameter in a full sentence before selecting the method.
2. Use the locked plan to compare observed and expected counts. Have pairs predict which of the two small audits would meet each procedure's count requirement, then change the audit. Ask students to explain why an expected count of exactly ten and a sample fraction of exactly one tenth are allowed.
3. Change the sampling design and ask which condition fails. Conclude with the library example so that students choose a two-sided test even though the sample rate is above the benchmark. Topic 3.6 returns to the original audit for a p-value.

## Audit key

The goal is fewer than 20% of all visits during the reporting period with waits over six minutes. Choose a population proportion, a one-proportion z-test, 20% and below. The correct plan locks until reset. Each comparison is a separate hypothetical sample with the same benchmark. All random samples are drawn without replacement.

| Audit | Observed counts | Expected counts | Test conditions |
|:--|:--|:--|:--|
| 200 of 100,000 | 36, 164 | 40, 160 | All met |
| 50 of 500 | 8, 42 | 10, 40 | Both boundaries met |
| 45 of 500 | 12, 33 | 9, 36 | First expected count too small |
| 100 of 900 | 18, 82 | 20, 80 | Sampling fraction too large |
| 100 voluntary reports | 18, 82 | 20, 80 | No random selection |

## Maintenance

[Activity code](assets/setup35.js) uses the shared Unit 3 helper to populate [Quarto](topic-3-5.qmd) MathML templates. [Local styles](assets/setup35.css) add wrapping for the paired counts. A paper investigation replaces the controls in print or without scripts. The [source checks](tests/check_setup35.py) use only the Python standard library.
