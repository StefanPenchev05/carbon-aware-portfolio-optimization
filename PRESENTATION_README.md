# Presentation guide — Carbon-Aware Portfolio Optimization

University of Luxembourg · Bachelor Semester Project · Winter 2026/2027

**22 December 2026 · 10 slides · 10 minutes**

[PowerPoint](presentations/BSP_Final_Presentation.pptx) · [PDF](presentations/BSP_Final_Presentation.pdf) · [Speaker notes](presentations/speaker-notes.md) · [Supervisor questions](presentations/supervisor-questions.md) · [Corporate tables, graphs and register](presentations/BSP_Corporate_Results.pdf)

Use the [timed guide](presentations/README.md) to rehearse and the [main README](README.md) to start the application. The demonstration fits within slide 9.

## 1. What the project is about

The project builds a research platform for studying the relationship between corporate carbon emissions and financial performance, and for comparing traditional and carbon-aware long–short portfolios.

The study follows 151 European issuers across **Energy, Industrials and Pharmaceuticals**. It uses a secondary October 2026 STOXX Europe 600 list. The resulting cohort cannot establish earlier membership. The 2022–2025 analysis requires dated annual disclosures and a reviewed return series for each eligible company-year.

The central research questions are:

1. Are corporate emissions associated with financial returns or risk?
2. Do these relationships differ across sectors?
3. How does adding a carbon penalty change portfolio allocations and estimated risk/return?
4. How do those portfolios behave in a controlled historical evaluation using only information available at each decision?

The corporate evidence supports a comparison of emissions accounting methods and changes in local year-end prices. A separate simulation tests portfolio behavior. The [opening script](presentations/speaker-notes.md) introduces that distinction through an investor's decision.

## 2. What has been built

| Part | What it does | What to show or explain |
|---|---|---|
| Overview | Shows aggregate coverage, ECB history and eligibility | The difference between source coverage and eligible analysis |
| Explorer | Displays company identity, prices, emissions and source metadata | Data provenance, units, publication dates and missing coverage |
| Analysis | Prepares returns, volatility, correlations and sector comparisons | Why insufficient data prevents a calculation |
| Portfolio | Solves traditional and carbon-aware long–short allocations | The effect of changing the carbon penalty under matching constraints |
| Evaluation | Rebalances portfolios through time and measures subsequent outcomes | Past-only training, allocation changes, equity, risk and carbon scores |
| Data Quality | Validated CSV imports, database storage and quality checks | Reproducible inputs and separation of genuine and synthetic data |

The frontend uses **React, TypeScript, Radix and Recharts**. The backend uses **FastAPI**, with **PostgreSQL/SQLAlchemy** for storage. Python numerical services prepare the data; **CVXPY and Clarabel** solve the optimization problem.

Explain the flow simply:

```text
Source files and provenance → Validated imports → Database
                                                   ↓
                             Analysis and portfolio services
                                                   ↓
                                  API → Interactive dashboard

Separate synthetic generators → Demonstration and validation services
```

The Portfolio and Evaluation synthetic histories are generated separately in memory and do not become genuine database observations.

## 3. Ten-minute structure

| Time | Slides | Purpose |
|---|---|---|
| 0:00–1:30 | 1–2 | Introduce the research question and 151 companies. |
| 1:30–4:45 | 3–5 | Explain publication dates, compare Scope 2 methods and read the sector price distributions. |
| 4:45–6:55 | 6–7 | Derive the objective, explain the synthetic sensitivity test and trace both paths into the calculation layer. |
| 6:55–9:05 | 8–9 | Interpret the simulated holding periods and demonstrate the application. |
| 9:05–10:00 | 10 | Explain the annual exclusions and answer the research question. |

The [slide outline](reports/presentation-outline.md) identifies which tables and figures support each claim.

## 4. Data and interpretation

| Evidence | Coverage | What it supports |
|---|---|---|
| Price data | 254,792 records across 151 issuers, including 210,714 vendor adjustments | 716 price ratios across 147 listings. The 72 London comparisons form a subset. |
| Corporate inventories | 328 records, 247 issuer-years, 94 firms | 77 pairs covering 26 firms have matching Scope 1 and both Scope 2 methods. The median relative gap is −15.6%. |
| Publication dates | 87 dated issuer-years for 27 firms | Prior Scope 1 and market-based Scope 2 disclosures reach 21 firms at the start of 2025. Of these, 17 have at least one vendor adjustment. |
| ECB | 10,728 reference rates, six currencies, 2020–2026 | Currency validation. Price ratios retain their local quotation units. |
| Synthetic portfolio | Eight fictional companies and 260 common returns | In-sample allocations at five penalties. |
| Synthetic history | Separate 2024–2025 simulation with 24 holding periods | Signed accounting across 521 daily returns. |

None of the 604 annual windows in the corporate run passed the joint review requirement. The 14,208 provisional daily matches are a coverage measure. The annual coefficients are undefined and the study has no real portfolio performance estimate.

## 5. Explain the methods in plain language

### Statistical analysis

The engine calculates price returns and volatility, then aligns financial observations with carbon disclosures. In point-in-time mode, disclosures must have been published before the relevant measurement window. Retrospective alignment is explicitly identified because it can use information unavailable at the time.

For annual cross-company correlations, the unit is **one company in one year**. Repeating one annual emissions figure against every daily return would create a misleading sample size. Pearson and Spearman correlations are supported, but the current real sample is insufficient; inferential p-values are withheld where their assumptions have not been established.

### Long–short optimization

- A **long** position benefits when the asset rises.
- A **short** position benefits when the asset falls and loses when it rises.
- The traditional portfolio balances estimated return against estimated risk.
- The carbon-aware portfolio adds a penalty for higher carbon scores in its long holdings.

The objective is:

```text
maximize: estimated return − γ × estimated variance − λ × long-book carbon score
```

Here γ controls risk aversion and λ controls the carbon preference. Estimated returns come from historical sample means; they are not forecasts. Traditional optimization uses λ=0. Comparisons hold the financial inputs, candidate groups and constraints constant while changing λ.

Default allocations total **+50% long and −50% short**, giving 100% gross exposure and approximately zero net exposure, with a 25% absolute position cap. This is dollar neutrality; it does not remove market risk or short-loss risk.

Carbon scores rank compatible **Scope 1 plus market-based Scope 2 emissions**, after unit normalization. Scope 3 is excluded in this implementation. Shorts do not subtract from carbon exposure. The score is a relative allocation proxy, **not carbon intensity, financed emissions, avoided emissions or carbon neutrality**. λ is an objective penalty, not a market carbon price.

### Walk-forward evaluation

At every rebalance, the engine uses earlier prices, earlier disclosures and historically eligible securities to construct a portfolio. It then measures the subsequent holding period and repeats. The default synthetic experiment uses 126 training returns, monthly rebalancing and evaluation from 2 January 2024 to 31 December 2025.

Execution is idealized at the decision day's closing price. Holdings drift between rebalances; the system does not silently reset weights every day. Signed positions and cash determine portfolio equity, including losses when shorted assets rise. Missing holding prices stop the experiment rather than causing poorly performing assets to disappear from the sample.

The model assumes **zero transaction costs, borrowing fees, financing interest, taxes and slippage**. Borrow availability and margin constraints are not modeled. These assumptions limit any interpretation of performance.

## 6. Results you can present

### A. In-sample optimization — synthetic only

Default eight-company example, γ=3 and matching allocation constraints:

| Estimated metric | Traditional λ=0 | Carbon-aware λ=0.1 |
|---|---:|---:|
| Annual arithmetic expected return | 13.38% | 11.82% |
| Annual volatility | 10.58% | 9.30% |
| Long-book relative carbon score | 0.4192 | 0.3044 |

Suggested explanation: “In this constructed example, adding the penalty changes the allocation and reduces its relative carbon score. The displayed return and risk figures are fitted estimates, not subsequent investment performance.”

### B. Subsequent historical evaluation — synthetic only

Separate historical scenario: **24 monthly periods and 521 subsequent session returns**, under the zero-cost accounting convention:

| Subsequent simulated metric | Traditional λ=0 | Carbon-aware λ=0.1 |
|---|---:|---:|
| Cumulative signed-equity return | −2.76% | −1.32% |
| Annualized volatility | 10.36% | 10.54% |
| Maximum drawdown | 14.56% | 14.57% |
| Mean target relative carbon score | 0.2689 | 0.2539 |

Suggested explanation: “Both portfolios lose capital in this scenario. The carbon-aware portfolio has a lower average target carbon score, but risk does not improve uniformly. This demonstrates the evaluation engine and a possible trade-off; it does not prove that carbon-aware investing outperforms.”

These two tables use different synthetic datasets and answer different questions. Do not compare the first table's expected return directly with the second table's cumulative return. Last digits can vary slightly by solver environment.

### Validation evidence

The [paper verification](docs/report-validation.md) covers the December run. The [earlier integration record](docs/final-validation.md) documents the automated and browser tests. Tests cover independently calculable portfolio allocations and P&L, short losses, drift, drawdown, turnover, feasibility, future-information exclusion, dated universe changes and missing-data failures.

These checks support implementation correctness under the documented assumptions. They do not establish profitability, empirical carbon relationships or the completeness of real market data.

## 7. Application walkthrough

Use the [65-second demonstration](presentations/README.md#optional-live-demonstration) in place of slide 9's narrated screenshots. The separate [three-minute walkthrough](reports/demo-script.md) is available if the supervisor asks for more detail after the talk.

## 8. Questions to prepare for

| Likely question | Suggested answer |
|---|---|
| What is your main contribution? | A connected research workflow with provenance, explicit data-readiness checks, a carbon-aware optimizer and an auditable historical evaluation engine. |
| Why use synthetic data? | It allows reproducible numerical validation and demonstration while genuine corporate data remains incomplete. It cannot answer the empirical research questions. |
| Does the project prove greener companies perform better? | No. The current genuine sample cannot support that conclusion, and synthetic relationships were constructed. |
| Why not offset emissions with short positions? | A financial short does not remove atmospheric emissions. The chosen objective penalizes long holdings without claiming physical offsets. |
| How do you avoid looking into the future? | Each decision uses strictly earlier training prices and publication dates, plus dated universe eligibility. Tests perturb future information to check that earlier construction is unchanged. |
| Why might real returns differ? | Estimated returns are uncertain, and the model omits trading, borrowing, financing and execution frictions. Real data may introduce additional revisions and coverage issues. |
| What remains to be done? | Obtain permitted adjusted histories and comparable dated disclosures for multiple companies, verify historical universe/source evidence, model justified costs and reserve independent validation/final-test periods. |

## 9. Closing script

> Within the same company and year, changing the accounting method changed measured exposure. The optimizer lowered the score in simulation. The real sample cannot establish what that would have cost an investor. The platform records the evidence needed to answer that question.

## Supporting documentation

- [Main README and setup](README.md)
- [Architecture](docs/architecture.md)
- [December cohort and provenance](docs/data-expansion-2026-12-22.md)
- [Statistical methodology](docs/statistical-methodology.md)
- [Portfolio optimization and reference results](docs/portfolio-optimization.md)
- [Historical evaluation, assumptions and validation](docs/historical-evaluation.md)
- [Data sources and access](docs/data-sources.md)
