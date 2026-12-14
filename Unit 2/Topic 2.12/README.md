# Topic 2.12 Sampling Distributions and the Central Limit Theorem

The official title is retained in the objectives, bank and source note. The short displayed heading and neutral section labels preserve the discovery sequence in Chun Li’s classroom lesson. Students build a dataset of statistics, compare shapes, make a prediction, complete a short search or offline prompt, and then name the theorem. The final experiment distinguishes reassigning outcomes from drawing fresh samples.

## Coverage and evidence

- [Fall 2026 CED, printed p. 77](https://apcentral.collegeboard.org/media/pdf/ap-statistics-course-and-exam-description.pdf#page=82), objective 2.12.A and skill 4.C. Section anchors in [objectives.json](objectives.json) cover sampling distributions (A.1), simulation (A.2), randomization (A.3) and the theorem for sample means (A.4).
- Chun Li’s AP Statistics Topic 2.12 Quarto teaching package supplied the three experiments and illustrative rows. The new browser code uses constructed data, native controls, no network calls and no stored learner responses. Text tables expose every frequency, including off-axis tails. Paper alternatives remain available without scripts and in print.
- In the builder, sample distinct record IDs from the counts of waits 1 through 12 minutes. Begin each sample from all 100,000 records. Both sample summaries are retained. The comparison uses independent observations. Models are exponential with mean 10, uniform on [0,20], an equal mixture of normal populations with means 4 and 16 and SD 1, and normal with mean 10 and SD 4. The normal overlay uses density times bin width. Histograms use all repetitions as denominator. The SD beside each chart describes the plotted dataset using divisor B. Static example obtained with NumPy default_rng(212) and sequential exponential(10,(2000,n)).mean(axis=1) for n of 1, 5 and 30.
- For the randomization experiment, four of eight students are uniformly selected for A and the other four enter B. Exact enumeration uses all labelled allocations. Simulation and enumeration replace one another so their denominators stay separate.
- Selected [2023 FRQ 6(c)](https://apcentral.collegeboard.org/media/pdf/ap23-frq-statistics.pdf#page=18) and [official scoring guidelines](https://apcentral.collegeboard.org/media/pdf/ap23-sg-statistics.pdf#page=35) because the sample range challenges overgeneralization of the mean theorem. The walkthrough and table were independently developed. For two independent normal draws, their difference has SD sqrt(2) times the population SD. The range is the absolute difference. Its CDF is erf(r/(2σ)) for nonnegative r. The displayed percentages use this result, not counts extracted from exam images.
- Disclosure inventory covers exact enumeration, dependence on the sampling design, the effect of one observation, optional expectation and variance derivation for a mean, the allocation count and the exam reasoning. The theorem is stated and illustrated, without presenting a simulation as proof.
- [Original practice](<../../Problem Bank/original/unit-2/topic-2-12.json>) uses the shared practice filter and browser reader.

## Validation

Run the two Python scripts in tests after rendering. The browser test serves docs locally unless SAMPLING212_BASE_URL names a deployed book. Set CHROMIUM_PATH when a system Chromium executable is needed.
