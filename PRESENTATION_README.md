# Presentation guide — Carbon-Aware Portfolio Optimization

University of Luxembourg · Bachelor Semester Project · Winter 2026/2027

Prepared: 4 November 2026; updated: 30 November 2026

Latest detailed materials: [final presentation outline](reports/presentation-outline.md), [demo script](reports/demo-script.md), and [research status](docs/final-research-status.md).

This README explains what the project does, what to present, and how to demonstrate it. The suggested format is **12 minutes: 9 minutes of slides and a 3-minute demonstration**. The technical setup remains in [README.md](README.md).

## 1. What the project is about

The project builds a research platform for studying the relationship between corporate carbon emissions and financial performance, and for comparing traditional and carbon-aware long–short portfolios.

The intended research context is a selected STOXX Europe 600 universe across **Energy, Industrials and Pharmaceuticals**. A complete verified historical research dataset has not yet been acquired. The implemented software therefore combines a small genuine corporate pilot with clearly separated synthetic experiments.

The central research questions are:

1. Are corporate emissions associated with financial returns or risk?
2. Do these relationships differ across sectors?
3. How does adding a carbon penalty change portfolio allocations and estimated risk/return?
4. How do those portfolios behave in a controlled historical evaluation using only information available at each decision?

**Current contribution:** a working, validated research platform. **Current limitation:** there is not enough genuine corporate data to answer the empirical research questions yet. Synthetic results demonstrate the implementation; they do not establish an investment advantage.

### Opening script — approximately 40 seconds

> My project investigates how carbon information can be included in financial analysis and portfolio construction. I built a platform that connects company data, emissions disclosures, statistical analysis, portfolio optimization and historical evaluation. It compares a traditional long–short portfolio with one that also penalizes exposure to higher-emitting companies. The software is working, but the genuine corporate dataset is currently too small for reliable empirical conclusions. I will distinguish the real-data pilot from the synthetic experiments used to validate and demonstrate the system.

## 2. What has been built

| Part | What it does | What to show or explain |
|---|---|---|
| Explorer | Displays company identity, prices, emissions and source metadata | Data provenance, units, publication dates and missing coverage |
| Analysis | Prepares returns, volatility, correlations and sector comparisons | Why insufficient data prevents a calculation |
| Portfolio | Solves traditional and carbon-aware long–short allocations | The effect of changing the carbon penalty under matching constraints |
| Evaluation | Rebalances portfolios through time and measures subsequent outcomes | Past-only training, allocation changes, equity, risk and carbon scores |
| Data foundation | Validated CSV imports, database storage and quality checks | Reproducible inputs and separation of genuine and synthetic data |

The frontend uses **React, TypeScript and Recharts**. The backend uses **FastAPI**, with **PostgreSQL/SQLAlchemy** for storage. Python numerical services prepare the data; **CVXPY and Clarabel** solve the optimization problem.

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

## 3. Suggested presentation structure

The slide times below total **9 minutes**. The live demonstration adds **3 minutes**.

| Slide | Time | Main message and talking points |
|---|---:|---|
| 1. Problem and purpose | 0:45 | Financial portfolio decisions can also include an explicit carbon preference. Introduce the project and its research questions. |
| 2. Platform and architecture | 1:00 | Show the four dashboard tabs and the data-to-dashboard flow. Explain the role of the backend, database and optimizer. |
| 3. Data and research integrity | 1:15 | Separate the genuine Siemens/ECB pilot from synthetic data. Explain publication dates, missingness and why the real analysis is blocked. |
| 4. Statistical analysis | 0:45 | Prices become returns; returns are aligned with eligible disclosures. Explain sector comparisons and the need for enough independent observations. |
| 5. Portfolio construction | 1:30 | Explain long/short positions, the objective, fixed constraints and the long-book carbon penalty. |
| 6. Historical evaluation | 1:15 | Train on earlier observations, rebalance, measure subsequent returns, then repeat. Explain weight drift and zero-cost assumptions. |
| 7. Results and validation | 1:30 | Present the synthetic comparison below. Distinguish fitted estimates from subsequent simulated outcomes. Explain what tests establish. |
| 8. Limitations and next steps | 1:00 | State what can be concluded now and what genuine data and evaluation work are still needed. |

For a **5-minute version**, use slides 1, 3, 5, 7 and 8; replace the live demonstration with one clearly labeled synthetic dashboard screenshot.

## 4. Explain the data honestly

| Dataset | Current coverage | What it supports |
|---|---|---|
| Genuine Siemens pilot | One company; seven sparse unadjusted prices; FY2023/FY2024 Scope 1 and market-based Scope 2 disclosures | Demonstrating acquisition, provenance and import quality |
| Genuine ECB reference rates | 7,690 observations across five currencies for 2020–2025 | Demonstrating the FX adapter and validated ingestion |
| Synthetic portfolio example | Eight fictitious companies; 260 common daily returns | Demonstrating in-sample allocation and carbon-penalty sensitivity |
| Synthetic historical scenario | Eight fictitious securities; simulated histories for 2022–2025 | Demonstrating walk-forward evaluation and accounting |

The genuine Siemens data has **no complete adjusted daily price series and zero usable daily return/emissions pairs**. The final acquisition adds Novartis disclosures for three years (six basis-specific rows) without prices. Two companies still cannot establish cross-company or sector relationships. ECB FX data does not fill the missing equity history, and portfolios do not perform implicit currency conversion.

Both Siemens reporting years preserve the source report's **5 December 2024 publication date**. Earlier reporting-year labels do not mean the information was available earlier. The September 2026 STOXX snapshot also cannot establish membership during 2022–2025.

University permission to store and analyze Bloomberg exports remains **unconfirmed**. Present this as an unresolved data-access requirement, not an approved source of project data.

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

The earlier Task 06 validation reported **154 passing backend tests and 12 passing frontend tests**. For the current regression counts, build and audit evidence, use [final validation](docs/final-validation.md). Tests cover independently calculable portfolio allocations and P&L, short losses, drift, drawdown, turnover, feasibility, future-information exclusion, dated universe changes and missing-data failures.

These checks support implementation correctness under the documented assumptions. They do not establish profitability, empirical carbon relationships or the completeness of real market data.

## 7. Three-minute live demonstration

1. **Explorer — 40 seconds:** show Siemens if the private pilot is available locally. Point to the source, units, publication dates and sparse prices. Otherwise use a clearly labeled synthetic company and explain the genuine pilot from the coverage table above.
2. **Analysis — 25 seconds:** show the genuine-data insufficiency message. Explain that blocking unsupported calculations is a deliberate research safeguard.
3. **Portfolio — 50 seconds:** select synthetic mode, run the default traditional/carbon-aware comparison and show the weights and carbon score. Identify the results as in-sample estimates.
4. **Evaluation — 65 seconds:** select synthetic mode and run the default monthly comparison. Show the equity chart, one rebalance's training/allocation audit and carbon results. Explain that subsequent returns are out of sample relative to each training window, but still artificial and costless. Show that genuine evaluation remains blocked.

### Before presenting

- Start the backend with `docker compose up --build -d` from the project root. Keep an existing `.env`; follow [the technical README](README.md) for first-time configuration.
- In a second terminal, run `cd frontend`, `npm ci` if dependencies are missing, then `npm run dev`.
- Open the exact local URL printed by Vite; the port can differ if another server is already running. Check the backend at <http://localhost:8000/docs>.
- Run the intended synthetic comparisons once beforehand and check that the results are visible.
- Capture clearly labeled screenshots of the working pages as a fallback. Keep the result tables above available if a live run fails.
- Keep credentials and private source files out of slides and screen sharing. The synthetic Portfolio/Evaluation demonstration does not require importing the private Siemens bundle.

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

> The project now provides an end-to-end platform for inspecting data, testing carbon-aware allocations and evaluating them through time. Its strongest current result is a transparent, validated implementation that makes its assumptions and data limitations visible. The next milestone is to obtain a permitted, sufficiently complete historical dataset so the same workflow can support genuine empirical conclusions.

## Supporting documentation

- [Main README and setup](README.md)
- [Architecture](docs/architecture.md)
- [Genuine corporate pilot and provenance](docs/corporate-pilot.md)
- [Statistical methodology](docs/statistical-methodology.md)
- [Portfolio optimization and reference results](docs/portfolio-optimization.md)
- [Historical evaluation, assumptions and validation](docs/historical-evaluation.md)
- [Data sources and access](docs/data-sources.md)
