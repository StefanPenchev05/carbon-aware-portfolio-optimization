# Carbon-Aware Portfolio Optimization and Financial Analytics Platform

**Bachelor Semester Project - Research report draft**

Student: Stefan Penchev (confirm official spelling and student identifier before submission)

University of Luxembourg - Bachelor in Computer Science

Supervisor: Prof. Giacomo Di Tollo

Semester: Winter 2026/2027

Draft date: 30 November 2026

**Status:** engineering prototype and validation report; empirical research incomplete. This draft does not assert compliance with an unprovided University submission template. The original BSP declaration was not available among the tracked files inspected; its objectives as supplied in the master task govern this draft. The student must cross-check the signed declaration and submission rules.

## Abstract

This project implements an academic platform for investigating associations between corporate greenhouse-gas emissions and equity performance, and the effects of adding a carbon preference to long-short portfolio construction. It targets Energy, Industrials and Pharmaceuticals in a selected STOXX Europe 600 research context. React, FastAPI and PostgreSQL connect provenance-aware ingestion, exploratory statistics, convex mean-variance optimization and walk-forward historical evaluation. The carbon objective penalizes a relative rank score in long holdings; it does not estimate financed emissions or carbon neutrality. The genuine dataset contains two issuers, seven sparse unadjusted stock closes, eight basis-specific disclosure records covering five company-years, and a separate ECB FX dataset. It contains no complete adjusted equity histories or eligible return/emissions pairs. Genuine correlations and portfolio performance therefore remain unavailable. Separate seeded synthetic experiments validate signed accounting, exposure constraints, temporal safeguards and parameter comparisons. The deliverable is a working reproducible research prototype with explicit data insufficiency, rather than a completed empirical demonstration of financial or environmental advantage.

## 1. Introduction

Financial portfolio research asks how expected returns and risk can be combined under investment constraints. Corporate emissions introduce an additional allocation preference, but doing so requires clear measurement, comparable reporting boundaries and correct information timing. A fiscal-year label does not establish when a disclosure became available. Similarly, a current index constituent list cannot identify the investable universe in earlier years.

The project addresses ten linked objectives: acquire historical prices and emissions; explore financial-carbon correlations and three-sector differences; construct traditional and carbon-aware long-short portfolios; compare their allocations, risk, return and carbon proxies; expose the workflow in a web application; and document evidence and limitations. The research questions are:

1. Is there an observable association between corporate emissions and financial performance across eligible companies, and does it differ by sector?
2. How does penalizing the specified carbon proxy affect an optimized long-short portfolio?
3. How do matched traditional and carbon-aware strategies behave in a historical evaluation?

The application is an academic prototype. It has no broker connection or live-trading execution. Software validation and empirical evidence are treated as separate deliverables throughout this report.

## 2. Background and related work

### 2.1 Returns, risk and diversification

A simple equity return over adjacent compatible observations is r_t=P_t/P_(t-1)-1. Log return is log(P_t/P_(t-1)). Consistent total-return units incorporate the reviewed treatment of dividends and corporate actions. Variance measures return dispersion; covariance captures how asset returns move together. Diversification depends on the complete covariance structure, not merely the number of securities.

Markowitz's mean-variance formulation provides the foundation for balancing expected return and portfolio variance [1]. This implementation uses historical sample means as estimates, with no claim that those means reliably predict future returns. Estimates can be unstable in short windows.

### 2.2 Long-short positions

Positive weights represent long holdings; negative weights represent short liabilities. A rising shorted asset produces a loss. Gross exposure is the sum of absolute weights; net exposure is their signed sum. Equal long and short allocations imply dollar neutrality, not zero beta, zero risk or immunity from loss. Short proceeds must not be counted twice as equity.

### 2.3 Corporate emissions

The GHG Protocol distinguishes direct operational emissions (Scope 1), purchased-energy emissions (Scope 2), and other value-chain emissions (Scope 3) [2,3]. Market- and location-based Scope 2 values answer different accounting questions and must remain distinct. Operational-control and financial-control inventories may cover different entities. Scope 3 often includes substantial estimation and changing category coverage.

Bolton and Kacperczyk study carbon risk in US equities using a much larger empirical setting and controls including size [4]. Their findings motivate a research question, not a result established by this European prototype. Absolute emissions can proxy for company size; no size-adjusted conclusion is made here. A denominator such as compatible revenue would require its own dated, verified dataset before intensity analysis.

## 3. Data collection and preparation

### 3.1 Intended universe and actual coverage

The intended selection is approximately 12-18 verified companies distributed across the three sectors. The acquired sample falls well short of this target. The distinction between acquired observations, reviewed eligibility and statistical adequacy is retained.

| Genuine dataset | Coverage | Research consequence |
|---|---|---|
| Siemens AG | Seven sparse unadjusted Xetra closes, two disclosure years | No complete adjusted return history |
| Novartis AG | Three disclosure years, each with two Scope 2 bases; no prices | Broader disclosure coverage, no financial pairs |
| STOXX evidence | One Siemens snapshot dated September 2026 | No proof of membership during 2022-2025 |
| ECB FX | 7,690 quotes across five currencies, 2020-2025 | Reusable exact-date FX preparation, not missing equity history |

The eight disclosure rows correspond to five distinct company-years. Repeating Novartis Scope 1/3 across separate Scope 2 bases does not increase the number of independent observations. Energy has no acquired company; the other sectors have one each.

### 3.2 Source evidence and licensing

Primary issuer reports, publication releases and security identities were checked. Novartis own noncommercial-use terms support the private pilot interpretation; redistribution is not inferred. Original reports, extracted values and review records remain under ignored data/private. Shell copying restrictions and missing authorized financial histories remain acquisition blockers. University Bloomberg export/storage permission is unconfirmed. No access restrictions were bypassed.

Each imported real bundle has source/version metadata, a retrieval timestamp, a permission reference and SHA-256 hashes. File hashes establish inspected bytes, not source truth or historical public availability. Complete source-attempt records and exact continuation steps are in docs/final-data-acquisition.md.

### 3.3 Cleaning, normalization and timing

ISIN matching distinguishes ordinary listings from ADRs. Quotation currency and adjustment metadata are preserved. GBX is not silently renamed GBP. Weekends are not created as observations, and exchange calendars require review; no interpolation or forward fill constructs daily returns.

Original emissions values and units remain stored. Derived normalization converts supported CO2-equivalent units to tCO2e without replacing original data. Missing scopes remain null. Novartis 2024 values containing estimated activity retain that distinction. Its 2022-2024 comparatives all retain the January 2025 report-vintage availability. Siemens FY2023/2024 comparatives retain December 2024 publication. Scope/boundary compatibility is not inferred from common units.

FX conversion is explicit and exact-date only. Portfolios currently require one common reference currency; this prototype does not silently turn native-currency returns into a euro investor's return.

### 3.4 Historical selection and revisions

A late constituent snapshot defines at most a retrospective cohort, with selection and survivorship limitations. Historical evaluation requires either verified dated historical membership or an explicitly documented historical research universe. Publication and effective dates are distinct. Dated classification changes and identifier/name/corporate-action evidence can be retained in the historical review contract; unresolved price continuity prevents automatic series splicing.

## 4. Statistical methodology

Daily simple and log returns are prepared from compatible adjacent sessions. Monthly and annual summaries represent the verified observed window and do not automatically claim complete calendar periods. Cumulative return compounds simple returns. Sample volatility uses standard deviation with ddof=1 and a 252-session annualization convention only when applicable.

Pearson correlation measures linear association; Spearman correlation measures rank association. The cross-sectional unit is one company and one annual financial measurement window. An annual emissions figure is never repeated against daily observations and counted as independent evidence. Point-in-time alignment requires publication before the financial window. Retrospective descriptive alignment carries a look-ahead warning.

Default analysis screens require at least five paired observations from five companies, complete reviewed financial coverage and compatible carbon boundaries. A panel additionally requires at least three annual periods; repeated company observations remain dependent. These are minimum software screens, not guarantees of statistical power. Sector coefficients use the same sample checks. P-values are not exposed without justified assumptions; descriptive panel coefficients do not receive naive iid significance tests. No confidence interval or causal conclusion is manufactured.

Selection, reporting lag, restatement, currency perspective, company size, missing disclosures, multiple testing and sector imbalance all affect interpretation. The current genuine run produces zero eligible pairs, so no coefficient or uncertainty estimate is reported.

## 5. Portfolio optimization model

### 5.1 Objective and notation

The implemented objective is:

```text
maximize over signed weights w:
    μᵀw - γ(wᵀΣw) - λC(w)

C(w) = sum over long candidates i of c_i w_i
```

Here μ is the vector of annualized historical arithmetic sample-mean returns, Σ the annualized covariance matrix, γ nonnegative risk aversion, λ nonnegative carbon preference, w the signed weights, and c_i a nonnegative universe-relative carbon score. Traditional optimization sets λ=0; carbon-aware optimization changes only λ.

Mean estimates equal 252 times daily sample means. Covariance equals 252 times the sample covariance, with default 5% diagonal shrinkage. Materially indefinite covariance is rejected; only tiny roundoff errors permit numerical repair. CVXPY formulates the convex problem and Clarabel solves it; status and independent feasibility residuals are checked.

### 5.2 Candidate groups and constraints

Long and short candidates are disjoint and fixed within each comparison. Automatic selection uses top/bottom halves of the training sample means with deterministic ties; manual groups are also supported for one-time optimization. Defaults are long total +0.5, short total -0.5, gross 1, net 0 and maximum absolute weight 0.25. Candidate-capacity feasibility is checked before solving.

All comparative runs share universe, estimates, covariance, candidate rule, risk aversion and constraints. This prevents changing leverage or eligibility from masquerading as a carbon effect.

### 5.3 Carbon interpretation

Compatible reported Scope 1 plus market-based Scope 2 emissions are normalized to tCO2e and ranked over the eligible universe. The score is (average_rank-1)/(N-1), with tied ranks handled explicitly. C(w) penalizes long holdings only. Shorting an issuer does not remove its atmospheric emissions or offset long-book emissions.

This relative score is not intensity, financed emissions, avoided emissions or neutrality. Cross-date rank changes can reflect universe changes even without absolute-emissions changes. λ has annual return-equivalent objective units per weighted score, not currency per tonne. The sensitivity grid is exploratory and not calibrated to an investor's preferences.

## 6. Software architecture

```text
Permitted sources -> Hashed CSV manifests -> Validated transactional imports
                                             |
                                         PostgreSQL
                                             |
                  Repositories -> Preparation/statistics/optimization/evaluation
                                             |
                                FastAPI -> React/TypeScript dashboard
                                             |
                          Configured research runner -> JSON/CSV/SVG manifests

Separate seeded synthetic recipes -> Same research services, no DB insertion
```

SQLAlchemy models and Alembic migrations enforce identities, source-specific uniqueness, positive prices and nullable nonnegative emissions. Thin API routes use typed schemas and reusable services. Explorer displays source-specific observations; Analysis exposes readiness and associations; Portfolio exposes matching allocations and sensitivity; Evaluation exposes training, rebalances and subsequent outcomes.

The final research runner reuses these services, records configuration and fingerprints, continues independent steps after failures and separates genuine private outputs from public artificial demonstrations. It never turns a failed research step into a silently omitted result. Unit, mathematical, API, browser and integration checks complement one another; none substitutes for data adequacy.

## 7. Experiments and results - genuine observations only

### 7.1 Dataset overview

The real run covers the available 2022-2025 reporting context, two companies, seven sparse unadjusted prices and eight disclosure rows. Data inspection and readiness exports executed. The minimum comparative universe, adjusted histories and independent reviews are absent.

### 7.2 Carbon-financial association and sectors

**INSUFFICIENT_DATA.** Valid paired observations: 0. Pearson coefficient: unavailable. Spearman coefficient: unavailable. No sector financial comparison is supported. Eight requested company-year windows lack reviewed calendar/adjustment/carbon specifications. There is no inferential or size-adjusted result.

Descriptive source coverage can be reported, but it does not establish common reporting boundaries. No empty chart is filled using artificial observations.

### 7.3 Traditional and carbon-aware optimization

**INSUFFICIENT_DATA.** No genuine optimized weights, expected returns, covariance estimates, penalty effect sizes or sector allocation differences are reported. The requested real comparison and sensitivity stop at readiness gates.

### 7.4 Historical evaluation

**INSUFFICIENT_DATA.** No genuine historical financial performance is reported. Complete total-return histories, permitted source access, historical universe/classification evidence and historical vintage reviews remain missing. The absence of these results is a substantive project limitation.

## 8. Discussion

The engineering work establishes a traceable route from observations to comparative experiments. Its main current strength is visibility into the assumptions and evidence required for each calculation. Correctly refusing unsupported calculations is preferable to producing a coefficient or backtest from sparse closes, repeated annual observations or retrospectively selected constituents.

The genuine sample cannot distinguish a carbon-return relationship from sector, size, country, currency or reporting-boundary effects. It cannot establish whether a carbon penalty improves realized returns or risk. No empirical conclusion is imported from the artificial validation scenario or from prior literature.

A lower optimized rank score is a result about the chosen objective and constraints. It is not evidence that corporate emissions fell. Any future real comparison should distinguish financial estimates, subsequent outcomes, original emissions and portfolio research proxies.

## 9. Limitations and future work

The immediate dependencies are authorized financial data, broader primary disclosures and reviewed historical evidence. Target roughly four to six eligible issuers per sector initially, then assess power and representativeness rather than treating the target count as sufficient. Larger samples may be needed for defensible inference.

Remaining methodological limits include sample-mean instability; shared shocks and panel dependence; absolute-emissions size effects; changing Scope 3 coverage; publication/vintage uncertainty; survivors selected from later snapshots; different calendars and currency returns; idealized closing execution; omitted trading/borrow/financing costs; no borrow-availability or margin model; relative ranks changing over time; and sensitivity overfitting.

A future empirical protocol should define the universe and exclusions before observing evaluation outcomes, justify compatible emission boundaries and financial windows, obtain independent validation/final-test periods, and specify costs only where evidence supports their calibration. These are continuations of the declared BSP scope, not a proposal to build a trading platform.

## 10. Conclusion

The project delivers an integrated research prototype for provenance-aware data inspection, exploratory analysis, carbon-aware convex allocation and auditable walk-forward evaluation. A second private issuer disclosure pilot and reproducible experiment exports extend its research foundation. Synthetic numerical checks demonstrate implementation behavior under stated assumptions. The genuine data remains insufficient to complete the empirical objectives; this report is an evidence-based draft requiring those missing observations and academic review before submission.

## References

1. Markowitz, H. (1952). Portfolio Selection. *The Journal of Finance*, 7(1), 77-91. https://doi.org/10.1111/j.1540-6261.1952.tb01525.x
2. World Resources Institute & World Business Council for Sustainable Development (2004). *The Greenhouse Gas Protocol: A Corporate Accounting and Reporting Standard*, revised edition. https://ghgprotocol.org/corporate-standard
3. World Resources Institute (2015). *GHG Protocol Scope 2 Guidance*. https://ghgprotocol.org/scope-2-guidance
4. Bolton, P., & Kacperczyk, M. (2021). Do investors care about carbon risk? *Journal of Financial Economics*, 142(2), 517-549. https://doi.org/10.1016/j.jfineco.2021.05.008
5. Novartis (2025). *Novartis in Society Integrated Report 2024*, pp.3,28,61, and reporting criteria. https://www.novartis.com/sites/novartis_com/files/novartis-integrated-report-2024.pdf
6. Siemens (2024). *Sustainability Report 2024*, pp.67,136-137. https://assets.new.siemens.com/siemens/assets/api/uuid:32a7154d-edba-47bc-8e9b-9761617ba774/sustainability-report.pdf
7. European Central Bank. *Euro foreign exchange reference rates* and reuse conditions. https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html
8. STOXX. *STOXX Europe 600 index information*. https://stoxx.com/index/SXXP/

Online references checked or linked from the documented source review on 30 November 2026; Siemens source verification is the preserved earlier pilot. Bibliographic metadata for [1] and [4] was verified against publisher pages. Current standards/source pages may evolve; the implemented historical conventions are documented separately.

## Appendix A. Software validation using synthetic data

Everything in this appendix is artificial, not empirical evidence. Full reference outputs are in research/outputs/synthetic/reference-2026-11-30/. The annual demonstration pairs each fictional company once with an eligible earlier disclosure. Per-sector samples remain below the default coefficient gate.

The separate in-sample portfolio recipe gives approximately 13.38% versus 11.82% fitted annual arithmetic return, 10.58% versus 9.30% fitted annual volatility and 0.4192 versus 0.3044 long-book carbon score for λ=0 versus 0.1. These figures are sample estimates, not subsequent performance.

The walk-forward recipe uses 2024-2025 evaluation, 126-return rolling training and monthly rebalancing. There are 24 periods and 521 subsequent returns. Cumulative signed-equity return is approximately -2.76% versus -1.32%, annualized volatility 10.36% versus 10.54%, maximum drawdown 14.56% versus 14.57%, and mean target carbon score 0.2689 versus 0.2539. Both strategies lose capital; risk does not improve uniformly. No winning λ is selected.

![Synthetic subsequent equity](../research/outputs/synthetic/reference-2026-11-30/equity.svg)

![Synthetic in-sample penalty sensitivity](../research/outputs/synthetic/reference-2026-11-30/penalty_sensitivity.svg)

The accounting uses initial equity 1, signed notionals and cash, fixed total-return units between rebalances and drifted weights. Construction uses prices strictly before the decision and disclosures published earlier. Execution is at the decision close without slippage. Cash interest, transaction costs, financing and borrowing fees are zero. Turnover is full L 1 including initial establishment and excluding terminal liquidation. Annual metrics require at least 252 complete returns. These choices are documented assumptions, not implementability claims.

## Appendix B. Reproduction and API overview

Use the root README for prerequisites, Docker startup, migrations and source import. Use research/README.md for the configured runner and immutable output conventions. The synthetic workflow requires no private data or database. Real outputs remain private until sharing rights are reviewed.

API groups: /api/companies, /api/data, /api/analysis, /api/portfolio and /api/backtest. The last group supports readiness, run and matched compare requests. No experiment is persisted by the HTTP services; the runner exports durable records.

## Appendix C. Validation and evidence checklist

See docs/final-validation.md for actual test/build/integration results and warnings. Mathematical examples cover known allocations, signed short losses, self-financing drift, variance, drawdown, turnover, carbon ranks and future-information exclusion.

Before empirical completion: obtain permitted adjusted prices; verify historical universe/sector/security events; review disclosure vintages and compatible organizational boundaries; obtain adequate company-year pairs; predefine statistical and evaluation protocols; execute genuine analyses; replace the explicit insufficiency sections with verified outputs; and have the supervisor review the interpretation. Confirm the student's official details, original declaration and university-specific submission rules. This draft is not represented as submission-ready.
