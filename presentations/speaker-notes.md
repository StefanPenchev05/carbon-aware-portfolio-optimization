# Ten-minute rehearsal script

The ten windows total exactly 10 minutes. Speak the paragraphs, use the italic cues for pauses and pointing, and move on at each end time. The sources are for preparation. The same script appears in PowerPoint’s speaker notes.

## 1. Carbon-Aware Portfolio Optimization and Financial Analytics Platform
**0:00–0:45 · 45 seconds**

Imagine you have two portfolios with similar expected returns and similar risk. One places more capital in companies that report higher emissions. How much return would you be willing to give up to change that allocation?

I’m Stefan Penchev. For my Bachelor Semester Project, I built a research prototype to make that question testable. It adds a carbon preference to a traditional portfolio model. We can then change that preference, see which positions move and measure what happens afterwards. The score is a relative measure of the companies held on the long side. The first challenge is deciding what would make the comparison fair.

*Pause on the question before introducing the three tests.*

Sources — Winter BSP declaration, pp. 1–3. Winter report, sections 1–2.

## 2. Three research questions
**0:45–1:35 · 50 seconds**

I split the problem into three questions. First, across companies, do previously disclosed emissions move together with subsequent stock returns? I want to compare Energy, Industrials and Pharmaceuticals because a pooled relationship could simply reflect what each industry produces.

Second, if I hold the companies, risk estimates and investment limits fixed, how does a carbon penalty change the long and short positions?

Third, do the differences persist after the portfolio is formed? That requires a separate historical experiment. Only nine of thirteen firms had both scopes available before January twenty twenty-five. All three questions depend on one detail that a simple database join can easily miss.

*Point to the sector totals and the January cutoff.*

Sources — Winter BSP declaration, section 2. Winter report, sections 1.2 and 8, Tables 3–4. docs/final-research-status.md.

## 3. When was the disclosure available?
**1:35–2:35 · 60 seconds**

Consider Novartis. The report I used contains a figure for twenty twenty-two, but that version came out on the thirty-first of January twenty twenty-five. A join on reporting year would let a January investor use a figure from the future. I store both dates and require publication before the decision.

I selected the sample retrospectively. The later index list cannot verify membership in earlier years.

The importer matches the security by its international identifier, or ISIN, and checks its venue and quotation unit. A pound and a penny differ by a factor of a hundred. The system keeps native units, requires explicit currency conversion and preserves missing values.

For carbon, I distinguish direct emissions from purchased energy and keep the two Scope Two methods separate. Each source version has a fingerprint. The database can now tell us exactly what qualifies.

*Trace the year and release date. The cohort was selected retrospectively.*

Sources — Winter report, sections 3.1–3.4. Novartis Integrated Report 2024, p. 61, released 31 January 2025. docs/final-data-acquisition.md. backend/app/services/ingest.py, provenance.py and preparation.py.

## 4. Emissions and annual stock returns
**2:35–3:35 · 60 seconds**

I calculate a daily return by dividing one adjusted close by the previous close and subtracting one. Annualized volatility is the sample standard deviation of daily returns times the square root of two hundred and fifty-two.

For correlation, each point represents one company in one year. Repeating an annual disclosure on every trading day would artificially inflate the sample.

In this synthetic example, Pearson measures a linear relationship. Spearman uses the ranks. The two coefficients differ, and neither establishes causation. No sector has the five companies required by the default rule.

In the real data, Shell and AstraZeneca give me six changes between year-end quotes. Both fell in twenty twenty-four and rose the following year. The gaps in the daily series remain, so no real pair qualifies. I can still test the optimizer independently.

*Indicate the eight plotted observations, then the real-data limitation.*

Sources — Winter report, sections 4 and 8, Appendix A.1. Public reference files company_year_pairs.csv and correlations.csv. backend/app/services/analysis.py and coverage_study.py.

## 5. The long–short optimization model
**3:35–4:50 · 75 seconds**

Read the objective from left to right. Mu contains estimated annual returns. Multiplying it by the signed weights gives the portfolio’s expected return. A positive position benefits when the stock rises. A negative position loses money on that same rise.

The middle term measures risk. Sigma is the covariance matrix, so it captures how companies move together. Gamma controls how heavily the model penalizes that variance.

I fix the candidate groups before solving. In the automatic version, the top half by estimated return can go long and the rest can go short. Each side must allocate half the capital in absolute terms, with a quarter per company at most. That fixes gross exposure and keeps net exposure at zero.

Fixing the signs in advance keeps these constraints linear. The solver can therefore solve a convex problem without choosing which stocks to short.

The final term penalizes carbon exposure on the long side. Setting lambda to zero gives the baseline. Raising it changes the preferred weights while keeping the constraints fixed.

*Point to Company 01 and then to the changes below zero.*

Sources — Winter report, section 5, Eqs. 5–10 and Figure 4. backend/app/services/portfolio.py. Public reference weights.csv, portfolio.json and optimization.csv.

## 6. The cost of a lower carbon score
**4:50–5:50 · 60 seconds**

The starting measurement is tonnes of carbon dioxide equivalent. I combine direct emissions with market-based emissions from purchased energy only when the reporting boundaries are comparable. I rank those totals across the eligible companies, average ties and scale the ranks between zero and one.

I multiply each scaled rank by its long weight and add the contributions. A short position cannot cancel a company’s physical emissions.

Look at the five synthetic fits. At a penalty of one tenth, the score falls from about point four two to point three zero. Estimated annual return falls by about one and a half percentage points. Volatility falls too, then rises at the last setting. Shifting weight away from a high emitter can also change diversification. How do we keep that experiment consistent across the software?

*Trace the full curve. Emphasize that the estimates use the fitting sample.*

Sources — Winter report, sections 5.2–5.4 and Table 6. backend/app/services/portfolio.py and portfolio_experiment.py. Public reference optimization.csv and weights.csv.

## 7. Software architecture
**5:50–6:55 · 65 seconds**

There are two ways to run an experiment. A user changes a setting in React, which sends a typed request to FastAPI. A researcher can also supply a configuration file to the command-line runner. Both paths call the same Python calculation services.

On the data side, a file import is transactional. A conflicting duplicate rolls back the file. The repository layer retrieves the selected observations through SQLAlchemy.

Pandas and NumPy align the returns and estimate covariance. SciPy computes correlations. CVXPY checks the convex formulation, then Clarabel solves it. I independently verify the weights before returning a result.

The interface plots the response, or explains why a calculation failed. The runner also records input fingerprints, versions and step outcomes. That shared implementation matters most when I repeat the optimization through time.

*Trace the two entry points into the same calculation layer.*

Sources — Winter report, section 7 and Figure 2. backend/app/api, repositories and services. scripts/run_research.py. frontend/src/App.tsx and services/api.ts. docs/architecture.md.

## 8. Monthly walk-forward evaluation
**6:55–8:00 · 65 seconds**

At each monthly decision, I use the previous hundred and twenty-six returns. Training ends one trading session before execution. A disclosure must be public before that decision. Both strategies see the same assets and dates.

I assume execution at the closing price. Between trades the positions drift. A rising share price increases the liability on a short position. If a required holding price disappears, the comparison stops instead of quietly removing the company.

This chart uses a separate synthetic history. Over twenty-four periods both strategies lost money. Starting with one euro, the baseline lost nearly three cents and the alternative lost just over one cent. The penalized strategy lost less, but its volatility and maximum decline from a previous peak were slightly higher. Costs and borrowing fees are zero here. Let me show you where those differences appear in the application.

*Follow the sequence across the top and compare the two ending values.*

Sources — Winter report, section 6, Appendix A.3 and Table 7. backend/app/services/backtest_schedule.py, backtest_data.py, backtest_accounting.py and backtest_metrics.py. Public reference equity.csv, evaluation_metrics.csv and rebalances.csv.

## 9. The research application
**8:00–9:10 · 70 seconds**

These are captures of the running application. On the left, the Company Explorer lets me select a listing and trace the observations back to their source. It uses three small example companies. The statistics screen switches to a separate eight-company history. I can change the scope and see when the sample becomes insufficient.

In the middle, I can change the penalty while leaving risk aversion and position limits alone. Editing a setting clears the old result, so the interface cannot show weights for a previous request as if they were current.

On the right, the first company’s long position falls from twenty-five percent to just over thirteen percent. Notice that the negative bars change too. Both sides contribute to risk through their covariance. Below that, I can switch the historical chart to drawdown and inspect a rebalance. I can check the final training date against the trade date and see exactly which companies qualified. These are separate experiments. What can we actually conclude from them?

*Use the three screen groups as a left-to-right walkthrough. The optional live sequence replaces this narration.*

Sources — Live React application at revision d92b3f0, public synthetic inputs only. frontend/src/components/Explorer.tsx, Analysis.tsx, Portfolio.tsx and Evaluation.tsx. Public reference weights.csv.

## 10. Results and limitations
**9:10–10:00 · 50 seconds**

The prototype answers the engineering part of my question. With controlled inputs, it can reduce the long-book score and quantify what changes in the portfolio. The historical example also shows why a lower fitted score cannot guarantee lower risk later.

The real cohort contains thirteen companies and seventy-two disclosure records. Thirty-one isolated closing prices cannot support the daily estimates. I therefore have no genuine correlation, optimized allocation or historical portfolio result.

The next step is to obtain adjusted histories, dated membership changes and comparable disclosures available at each decision. With that evidence, I can repeat the same experiment and test the financial question directly.

*Pause for questions at ten minutes.*

Sources — Winter report, sections 8–10. docs/final-research-status.md, docs/final-data-acquisition.md and docs/final-validation.md. research/configs/real.json.
