# Carbon-aware portfolio optimization · presentation outline

Stefan Penchev · Bachelor in Computer Science · University of Luxembourg · Winter 2026/27

Suggested timing is nine minutes of slides and a [three-minute demonstration](demo-script.md). Adapt the duration to the course instructions. Use the [paper](final-report.pdf) for figure captions and source attribution. Keep a visible synthetic label on each artificial result.

| Slide | Time | Argument and visual |
|---|---:|---|
| 1. When did the investor know? | 0:45 | A 2022 comparative can appear in a 2025 release. Introduce the three questions about association, allocation and subsequent performance. |
| 2. From filing to screen | 1:00 | Use Figure 2. Trace an ISIN through the source manifest, transaction, PostgreSQL, analysis services and React. Explain why a hash alone cannot verify availability. |
| 3. What the data support | 1:30 | Show Tables 3 and 4. Thirteen firms contribute 42 issuer-years represented by 72 records. Only seven firms had both required scopes before 2024 and nine before 2025. Explain the later secondary membership check and survivor selection. |
| 4. Prices and association | 1:00 | Table 5 has six changes between raw endpoints. With 31 sparse closes and no adjusted chain, zero of 52 windows pass. Explain a single pair per firm-year. Optionally show Figure 3 as a separate artificial example. |
| 5. Long and short books | 1:15 | Explain signed weights, covariance, fixed +0.5 and −0.5 sleeves, 0.25 cap, γ = 3 and the long-weighted relative rank. The short sleeve never cancels the long score. |
| 6. Fitted comparison · synthetic | 1:00 | Figure 4 and Table 6. At λ = 0.10 the long score falls from 0.4192 to 0.3044 and estimated return falls from 13.38% to 11.82%. This change cannot be translated into avoided tonnes. |
| 7. Subsequent outcomes · synthetic | 1:30 | Figures 1 and 5. Show 126 prior returns, monthly decisions and signed P&L with drifting weights. Both strategies lose money over 521 subsequent observations. Volatility and maximum drawdown are slightly higher at λ = 0.10. |
| 8. What would change the conclusion? | 1:00 | Name the missing adjusted histories, contemporaneous universe and compatible disclosure vintages. Explain the need for independent testing and costs. State that genuine performance remains unknown. |

Use the [source ledger](../docs/final-data-acquisition.md) for questions about venue, quotation units and release dates. The [results](../docs/final-research-status.md) separate the real observations from all simulations.
