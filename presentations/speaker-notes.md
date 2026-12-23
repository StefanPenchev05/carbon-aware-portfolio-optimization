# Ten-minute rehearsal script

The ten sections total ten minutes. Read the paragraphs aloud and use the italic cues for pauses or pointing. The source lines are for reference. Corporate figures use the 22 December 2026 study. All fitted portfolios and walk-forward returns use separate synthetic inputs.

## 1. Carbon-Aware Portfolio Optimization and Financial Analytics Platform
**0:00–0:40 · 40 seconds**

Suppose two portfolios have similar financial risk, but one puts more money into companies with higher emissions. Could we lower that exposure without giving up too much return?

I’m Stefan Penchev. I built a research platform to test that question using European companies. It combines data engineering, constrained optimization and a dashboard where I can inspect individual decisions. The surprising part was how often a number that I can see today would have been unavailable to the investor making the decision. That distinction shapes both the database and the mathematics.

*Pause on the central question.*

Sources — Winter BSP declaration, pages 1–3. Paper, Sections 1–2.

## 2. 151 European companies across three sectors
**0:40–1:30 · 50 seconds**

I split the problem into three questions. Do previously disclosed emissions relate to later returns? How does a penalty change an allocation? And what happens after we invest?

I selected twenty-five Energy companies, a hundred and four Industrials and twenty-two Pharmaceuticals from a later European index list. That choice risks survivorship bias because firms that left earlier may be missing.

Every company has prices. Ninety-four have emissions data, and only twenty-seven have at least one dated disclosure. There are more records than company-years because some reports give two versions of the same inventory. The fifty-seven firms without emissions stay visible. Assigning them a zero would reward missing information.

*Point to the total row, then to the 87 dated company-years.*

Sources — Paper, Sections 3.1 and 8.1, Table 3 and Appendix D. The October 2026 list cannot verify historical membership.

## 3. When could an investor use a disclosure?
**1:30–2:35 · 65 seconds**

The importer matches securities by ISIN, trading venue and currency. It retains the original units, checks missing fields and records each source version in PostgreSQL. That matters when a London price is in pence, or a report uses carbon dioxide alone.

Look at 2024 on the left. Seventy-seven firms have emissions figures for that year, but only eleven have a documented release date. A report can also repeat much older figures. Alfa Laval published its 2020 comparison in March 2024. Using that copy in a January 2024 decision would introduce look-ahead bias.

For the 2025 screen, twenty-one companies had already published both required scopes. Seventeen also had some adjusted price data. Even those adjustments need verification. For example, I withheld London adjustments when their scale suggested confusion between pounds and pence.

*Trace the dated segment for 2024 and the final row of the cutoff table.*

Sources — Paper, Sections 3 and 8.1–8.2, Figure 3 and Tables 4–5. Date-only releases must precede 1 January. GBP conversion first divides GBX by 100. The database contains 10,728 ECB rates for six currencies.

## 4. How much does the Scope 2 method matter?
**2:35–3:40 · 65 seconds**

There is one comparison we can make without reconstructing a portfolio. Scope one covers direct emissions. For purchased electricity, the location method reflects the local grid, while the market method can reflect the electricity contracts a company holds.

I kept the same company, year, document and direct emissions, and changed only the Scope two method. I then divided the difference by the location-based total.

Across twenty-six companies, I found seventy-seven matched pairs. Sixty-two came out lower, thirteen higher and two equal. The median difference was minus fifteen point six percent. Some companies appear more than once. Taking just the latest pair per company still leaves twenty-three out of twenty-six with a lower market-based total. This matters because the choice of method can affect a company’s rank without any change in its physical operations.

*Indicate the two sides of zero. The chart excludes the two ties.*

Sources — Paper, Section 8.3, Equation 16, Figure 4 and Table 6. The 77 pairs exclude four CO₂-only company-years. The interquartile range is −40.1% to −1.4%. Latest-per-company median −17.8%, reported-only −14.7%, dated-only −19.1%.

## 5. Median price changes by sector and year
**3:40–4:45 · 65 seconds**

I compared consecutive year-end closes for the same listing, feed and currency. The calculation divides the later price by the earlier price and subtracts one. I required the final scheduled session on each exchange. That gave seven hundred and sixteen comparisons.

In 2022 the median fell by about eleven percent overall. Energy rose by nearly twelve percent at the median, while Industrials fell by sixteen. The dots show those medians and the lines show the middle half of each sector.

In 2025 the overall median rose to nineteen and a half percent. Restricting every year to the same companies brings it down to sixteen and three quarters. The London column gives a cross-check. All seventy-two changes matched the wider calculation and enter the total only once. The figures add no dividends, and I could not verify how the feed treats every corporate action.

*Compare the 2022 rows in Energy and Industrials. Then point to the fixed sample in 2025.*

Sources — Paper, Section 8.4, Figure 5 and Table 7. The 72 London comparisons form a subset. The balanced panel has 139 listings. There is no 2026 endpoint. Simple change = end close / start close − 1. The table uses local closes without conversion to a common investor currency.

## 6. How the carbon penalty changes the portfolio
**4:45–6:05 · 80 seconds**

Now I switch to synthetic inputs to test the optimizer. The first term combines expected returns, mu, with signed portfolio weights. A long position benefits when the stock rises. A short position benefits when it falls. The second term uses the covariance matrix to measure portfolio variance. Gamma sets how heavily I penalize that risk.

I fix the candidate groups before solving. Each side gets fifty percent exposure, with a quarter of equity as the limit for any individual stock.

For the third term, I rank comparable direct and market-based emissions, then scale those ranks between zero and one. I weight them by the long positions. Shorting a company earns no carbon credit.

Lambda of zero gives the baseline. At zero point one, the score falls from about zero point four two to zero point three zero. Expected annual return falls by one point five six percentage points. Look at the first company. Its weight drops from twenty-five percent to just over thirteen. Volatility falls too. These are fitted estimates, so I test subsequent performance separately.

*Point to the two highlighted rows and the weight change for company 01.*

Sources — Paper, Section 5, Equation 9, Appendix A.2, Figure 7 and Table 8. Long and short targets are +50% and −50%, capped at 25% per security. Gross exposure is 100% and net exposure is zero at formation. Company 01 falls from 25.00% to 13.24%.

## 7. Software architecture and reproducibility
**6:05–6:55 · 50 seconds**

I wanted a result shown in a browser to be reproducible from a configuration file. Both routes use the same Python services. React sends typed requests through FastAPI. The runner calls the services directly and saves their outputs.

SQLAlchemy retrieves the observations. Pandas and NumPy align the returns, SciPy computes associations, and CVXPY expresses the constrained problem for Clarabel. I check the resulting weights against the original constraints. Automated tests cover missing prices and the sign of a short loss.

Two runs verified sixteen source manifests and produced matching hashes for twenty-seven outputs, including the reasons for excluding observations.

*Follow both entry points into the same calculation layer.*

Sources — Paper, Sections 5.4 and 7, Figure 2 and Appendix B. The dashboard renders results with Recharts. The automated checks include future-data leakage, missing holding observations, exposure constraints and signed accounting.

## 8. Monthly walk-forward evaluation
**6:55–8:00 · 65 seconds**

A fitted portfolio uses the history that produced its weights. To test what happens next, I generated a separate synthetic history. Each month I trained on the previous hundred and twenty-six returns, stopping before the trade. Both strategies used the same information and holding dates.

Between trades, positions drift. If a shorted stock rises, its signed contribution reduces equity. The engine tracks annualized volatility and the largest fall from an earlier peak. If a scheduled holding price is missing, the engine stops the comparison. Dropping that stock afterwards could bias both paths.

Across twenty-four periods both strategies lost money. The penalized strategy lost less, but its volatility and maximum drawdown were slightly higher. This simulation assumes zero financing and trading costs. It verifies the accounting and shows why a lower fitted score cannot guarantee better performance.

*Trace the common decline and compare both the total return and drawdown rows.*

Sources — Paper, Section 6, Appendix A.3, Figure 8 and Table 9. There are 521 holding returns. Annual volatility is the sample standard deviation of daily returns multiplied by √252. The synthetic fit and walk-forward history are independent experiments.

## 9. From company records to portfolio decisions
**8:00–9:05 · 65 seconds**

Here is how I use the application. On the left, the live database summary shows the real companies and price records. In Company Explorer I can inspect a disclosure, its basis and its release date. In Data Quality I can see why a row is missing from an analysis.

To see why that matters, consider a company with two reported totals. Counting them as separate companies would give one firm twice the influence. The annual analysis selects one basis and one eligible version.

The statistical view measures linear association with Pearson and rank association with Spearman. Neither establishes causation. It reports exclusions when the sample is insufficient.

On the right I switch to synthetic mode. I can change the carbon penalty, inspect the long and short weights and compare the two equity paths. The mode label identifies which experiment produced each result.

*Use the screenshots or the timed live route in the README. Avoid doing both.*

Sources — Paper, Appendix C, Figures 9–14. The real Overview capture comes from the updated paper. The portfolio controls, allocation chart and historical chart are separate synthetic application captures.

## 10. What can the data establish?
**9:05–10:00 · 55 seconds**

The dashboard counts over fourteen thousand candidate daily matches. A single annual disclosure can appear many times. For the research question I need one eligible company and year at a time.

The study considered six hundred and four windows. None had the required joint review of trading sessions, price adjustments and emissions boundaries. So I cannot estimate a real correlation or compare real portfolio performance.

A zero here counts eligible observations. It does not mean that the true correlation is zero.

What I can show is that the accounting method affects measured exposure, and the penalty lowers the fitted score in simulation. The platform records exactly what evidence each decision used, so another researcher can repeat the test.

*Finish on the research question. Leave the conclusion visible for questions.*

Sources — Paper, Sections 8.5–10. All 604 windows received the same configuration-level exclusion. No empirical coefficients, fitted corporate weights or real holding periods were available.
