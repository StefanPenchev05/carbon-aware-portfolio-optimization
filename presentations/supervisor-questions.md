# Supervisor questions and rehearsal answers

**Stefan Penchev · Bachelor Semester Project · Winter 2026/2027**

All values below refer to the 13 December research snapshot or the explicitly identified public synthetic examples. The [report](../reports/final-report.pdf) gives the real findings in Section 8 and the software experiments in Appendix A.

## Research design and data

### 1. What would count as “reasonable financial performance”?

I would define a tolerable loss of return and limits on volatility and drawdown before looking at a held-out period. Both strategies would face the same costs and eligibility rules. The current penalties illustrate the trade-off. The experiment has no pre-specified financial non-inferiority margin, so I cannot claim that any setting meets that standard.

### 2. Can you prove that those companies belonged to the STOXX Europe 600 at the time?

No. I matched 13 ISINs to a secondary component list dated 30 October 2026. A second observation for Siemens dates to 30 September 2026. Both are later than the study period. This retrospective sample risks survivorship and disclosure bias. A historical universe needs dated inclusions, removals and sector classifications available at each decision.

### 3. Why is an ISIN insufficient on its own?

An ISIN identifies the security. For prices I also need the trading venue, the share line, the quotation unit and the source. Confusing London pence with pounds introduces a factor of 100. I retain original units and distinguish conversion of GBX to GBP from foreign exchange. The optimizer requires a consistent currency across its inputs.

### 4. Where could look-ahead bias enter the data pipeline?

A reporting year can precede publication by years. The FY 2022 comparative in the Novartis report I used was released on 31 January 2025. Using that version at the start of January would leak information. The point-in-time rule requires publication strictly before the cutoff. Restatements, backfilled constituents and later price adjustments also need dated evidence.

### 5. What does “nine of thirteen” actually establish?

Nine firms had at least one dated, normalizable observation with Scope 1 and market-based Scope 2 together before 1 January 2025. The coverage count allows flagged estimates. Eligibility for optimization also requires reported provenance, compatible boundaries and methods, and aligned adjusted returns. Nine is a disclosure count, not the size of an investable universe.

### 6. How do you handle missing emissions, competing Scope 2 methods and inconsistent reporting boundaries?

Missing measurements remain unknown. Scope 1 covers direct emissions. For the optimizer I add market-based Scope 2 emissions from purchased energy. I keep location-based values separate and exclude Scope 3. The selected firms need compatible periods, methods and organizational boundaries. An unresolved input can block the comparison. I never replace a missing figure with zero or credit a company for failing to report.

### 7. Why can you report six price changes but no real annual correlations?

The four reviewed London year-end prices for each of Shell and AstraZeneca give three consecutive changes per firm. These unadjusted endpoints omit income and corporate actions. The annual study needs a reviewed session calendar, adjusted history beginning with the previous December close, sufficient daily returns and a qualifying disclosure. None of the 52 company-year windows passed all checks.

**Evidence** · [Acquisition ledger](../docs/final-data-acquisition.md) · [Coverage and price results](../docs/final-research-status.md) · [Data preparation](../backend/app/services/preparation.py) · [Portfolio eligibility](../backend/app/services/portfolio_data.py)

## Statistics and estimation

### 8. Why report both Pearson and Spearman correlations?

Pearson measures linear association in the original values and can be sensitive to extreme observations. Spearman measures monotonic association through ranks. Their difference can motivate a closer look at outliers or curvature. Both are vulnerable to confounding by sector and size. Neither establishes causation.

### 9. Why not attach one annual disclosure to every daily return and increase the sample size?

Every repeated row would reuse the same carbon information. The annual analysis uses one observation per company and window. The default screen requires at least five pairs and five distinct companies. Financial coverage requires at least 60 valid daily returns alongside the other checks. In the synthetic example the sector counts are three, three and two. Only the pooled coefficients are shown.

### 10. Why omit p-values beside the synthetic coefficients?

The eight fictional firms do not demonstrate independent random sampling. For a cross-section the code requires reviewed independence, plus justified bivariate normality for Pearson or more than 500 observations for the asymptotic Spearman test. Panel estimates remain descriptive because firms and years can be dependent. The small-sample threshold alone cannot certify inference.

### 11. How are expected returns and risk estimated? What can go wrong?

The model multiplies each arithmetic mean daily return by 252 and annualizes the sample covariance matrix by the same factor. Portfolio variance is wᵀΣw and volatility is its square root. Historical means are noisy, regime-dependent inputs. Here they influence both candidate selection and optimal weights, so a small error can change the portfolio twice.

### 12. Why shrink covariance and test it for positive semidefiniteness?

The reference fit uses 95% sample covariance and 5% of its diagonal matrix. This leaves individual variances unchanged and reduces noisy cross-covariances. The code checks dimensions, finite entries, symmetry and eigenvalues. It clips only small negative eigenvalues attributable to roundoff and rejects a materially indefinite matrix. A positive semidefinite covariance gives the quadratic risk term the required curvature.

**Evidence** · [Statistical implementation](../backend/app/services/analysis.py) · [Estimation and optimization](../backend/app/services/portfolio.py) · [Synthetic coefficients](../research/outputs/synthetic/reference-2026-11-30/correlations.csv)

## Optimization

### 13. Why start with mean–variance optimization?

It makes the trade-off explicit. Holding the inputs and feasible set fixed lets me isolate the effect of adding a linear carbon penalty to expected return minus a variance penalty. The resulting problem is tractable and easy to audit. Variance penalizes upside as well as downside and can overlook tail losses, which is one reason to examine drawdown afterwards.

### 14. How do you choose which companies can be long or short?

The automatic rule sorts by descending training-window mean, breaking ties by ascending company ID. The upper half, rounded up, can go long. The rest can go short. Manual groups must also partition the universe without overlap. Fixing signs before solving keeps the exposure equalities linear. The optimum is conditional on that partition and may miss a better allocation under different signs.

### 15. What stops the solver from buying and shorting the same company or using excessive leverage?

A company appears on only one side. In the reference run long weights lie between 0 and 0.25 and sum to 0.50. Short weights lie between −0.25 and 0 and sum to −0.50. Gross exposure is 1 and net exposure is 0 at formation. Each side needs enough capacity to fund its target. Dollar neutrality alone leaves market beta, sector exposures and other risks unconstrained.

### 16. How do absolute emissions become a portfolio score?

I convert compatible Scope 1 and market-based Scope 2 measurements to tonnes of CO₂ equivalent and rank the combined totals across all eligible companies, lowest first. Ties receive their average rank. For N companies, cᵢ = (rankᵢ − 1)/(N − 1). I sum wᵢcᵢ over long candidates. With 0.50 allocated long, the score lies between 0 and 0.50. It depends on the comparison universe, loses information about absolute distances and can reflect company size.

### 17. Why exclude short emissions from the carbon score when their weights affect risk?

A short position creates financial exposure. It offers no evidence of an offset to another company’s physical emissions. Subtracting its carbon score could reward shorting a large emitter while leaving the long book unchanged. Short weights still affect expected return, covariance and realized profit and loss.

### 18. Why use CVXPY and Clarabel? What did you implement yourself?

I implemented the eligibility and alignment rules, estimation, candidate assignment, constraints, objective, validation and historical accounting. CVXPY checks disciplined convex programming rules and translates the model. Clarabel solves the numerical problem. This separates mistakes in the research model from numerical solver implementation and lets me test each component independently.

### 19. What if the solver reports success but the weights violate a constraint?

I require an optimal status and a finite vector of the right dimension. I then recompute sign, cap, side totals, gross and net violations. A maximum violation above 10⁻⁷ rejects the result. The solver’s own feasibility and gap tolerances are 10⁻¹⁰. I also recompute expected return, variance and carbon exposure from the returned weights.

### 20. Does a larger penalty mathematically guarantee a lower carbon score?

It guarantees a weak decrease for exact optima with the same feasible set, estimates and scores. Write F for the financial objective. Optimality at each penalty gives F₁ − λ₁C₁ ≥ F₂ − λ₁C₂ and F₂ − λ₂C₂ ≥ F₁ − λ₂C₁. Adding them gives (λ₂ − λ₁)(C₂ − C₁) ≤ 0. Equal scores are possible. Volatility by itself can increase, as it does from λ = 0.10 to 0.25 in the synthetic fit.

**Evidence** · [Solver and checks](../backend/app/services/portfolio.py) · [Comparison logic](../backend/app/services/portfolio_experiment.py) · [Synthetic weights](../research/outputs/synthetic/reference-2026-11-30/weights.csv) · [Sensitivity results](../research/outputs/synthetic/reference-2026-11-30/optimization.csv)

## Historical evaluation and software reliability

### 21. Why is the fitted return positive while the backtest loses money?

These are separate synthetic experiments. The fit annualizes the same 260 daily returns used to choose the weights. The walk-forward test estimates a new model each month and measures subsequent returns on a different generated history. The positive estimate and the negative cumulative outcome have different data, horizons and meanings. Their difference cannot be interpreted as a forecast error.

### 22. When exactly does a return belong to training or to a holding period?

For execution at close d, the rolling example uses 127 prices to form 126 returns ending at the preceding session. Trading takes place at d. The first holding return is from d to the next close. The old positions earn the return through the next decision close before the new weights take effect. Both strategies use the same calendar and eligible securities at each decision.

### 23. How do you account for a short position and calculate drawdown?

At rebalance I set each signed position value to its weight times current equity and adjust cash for the change. Each position then multiplies by one plus its stock return. A rising stock makes a negative position more negative. Equity equals cash plus signed positions. Maximum drawdown is the largest proportional decline from a running equity peak, including initial capital. The table shows its magnitude.

### 24. How does the engine respond when a company disappears?

The engine cannot use a future gap to filter out an inconvenient holding at the start. If a required holding return is missing, the comparison fails. A real implementation would need documented delistings, corporate actions and settlement proceeds to continue. Assuming a zero return could hide a loss.

### 25. Did the carbon-aware strategy win in the walk-forward test?

Both strategies lost money on the synthetic path. At λ = 0.10 the cumulative loss was 1.32% versus 2.76% for the baseline, with slightly higher volatility and drawdown. Its target carbon score was lower on nine dates and tied within 10⁻⁷ on fifteen. The experiment assumes zero trading, financing and borrow costs. It cannot establish real outperformance or identify the best penalty.

### 26. What prevents the browser and research scripts from producing different conclusions?

FastAPI and the research runner call the same Python calculation services. The front end presents returned results and clears stale results after relevant changes. The runner records configuration, input fingerprints, versions and step outcomes. On this revision, 183 backend tests and 21 frontend tests passed and the synthetic rerun matched eight reference CSVs byte for byte. Those checks support repeatability. They cannot validate economic assumptions.

### 27. What is the main limitation, and what would you do with a better dataset?

I lack aligned, adjusted price histories and a verified point-in-time universe with enough comparable disclosures. I would obtain data including exits and corporate actions, verify publication vintages and resolve currencies. I would then predefine the evaluation period, return and risk tolerances, cost assumptions and penalties. Sector and size controls, alternative carbon measures and an untouched test period would help assess robustness.

**Evidence** · [Schedule](../backend/app/services/backtest_schedule.py) · [Signed accounting](../backend/app/services/backtest_accounting.py) · [Metrics](../backend/app/services/backtest_metrics.py) · [Evaluation results](../research/outputs/synthetic/reference-2026-11-30/evaluation_metrics.csv) · [Validation record](../docs/final-validation.md)
