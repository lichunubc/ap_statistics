# Topic 3.12 Setting Up a Test for the Difference Between Two Population Proportions

[Lesson](topic-3-12.qmd) · [Objectives](objectives.json) · [Practice](<../../Problem Bank/original/unit-3/topic-3-12.json>) · [Fall 2026 framework, printed pages 106–107](https://apcentral.collegeboard.org/media/pdf/ap-statistics-course-and-exam-description.pdf#page=111)

## Teaching sequence

1. Assign half the class the manager's question and the other half the reporter's. Have everyone write the parameters and hypotheses before opening the results. A negative estimate would be relevant to the reporter's two-sided question and would run against the manager's prediction.
2. Hold the claim fixed and swap the subtraction order. Have students read both alternatives aloud. The inequality should flip for a one-sided alternative.
3. Draw one common line across two bars representing the observed rates. Should it be nearer 21% or 12%? Weighting both rates equally gives 16.5%. Combining the records gives about 17.14% because Harbour contributed more visits.
4. Compare the two studies with 20 observed long waits. Ask students to defend one decision using the four observed counts for an interval and another using pooled expected counts for a test.
5. End with the two flawed sampling plans and the randomized experiment. Ask students to explain the scope of the museum comparison and why it needs no sampling-fraction check. Save the test statistic and p-value for Topic 3.13.

## Expected results

| Study | Common rate | Expected successes | Main check |
|---|---|---|---|
| Original | $60/350$ | 34.29 and 25.71 | All pass |
| Ten at each centre | $20/350$ | 11.43 and 8.57 | Ridge falls short |
| Right at the boundary | $20/400$ | 10 and 10 | Ten qualifies |
| Small Ridge file | $60/350$ | 34.29 and 25.71 | 150 visits exceed the limit of 120 |
| Volunteer reports | $60/350$ | 34.29 and 25.71 | Selection is voluntary |
| Museum maps | $112/200$ | 56 and 56 | Random assignment and counts pass |

The two displays use an identical 0–100% scale. The marker is a pooled estimate conditional on equal rates. Passing the conditions means the procedure is appropriate. It supplies no verdict about the hypotheses.

The [JavaScript](assets/pooled312.js) compares integer products before rounding. The [independent numerical test](tests/check_pooled312.py) uses rational arithmetic and covers all 36 combinations of study, direction and order. It also checks a hypothetical expected count that displays as 10.00 but is actually below ten. The [browser test](../../site/tests/check_claims_setup_browser.py) verifies the rendered formulas, controls and graph geometry.
