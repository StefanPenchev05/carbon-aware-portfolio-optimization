# Research results · 22 December 2026

The [paper](../reports/final-report.pdf) uses the [expanded cohort](data-expansion-2026-12-22.md) of 151 companies. Section 8 on pages 7–9 contains the results. Appendix D lists every company.

- Of 94 companies with emissions records, 27 have a known publication date for at least one disclosure. Counting each company once per fiscal year gives 247 issuer-years, of which 87 are dated.
- For 77 paired issuer-years across 26 companies, the median percentage difference in combined Scope 1 and 2 totals was −15.6% using market-based Scope 2 relative to location-based Scope 2. This measures a difference in accounting methods.
- Among 716 changes in local closing prices, the annual median was −11.42% in 2022 and +19.47% in 2025. The comparison adds no dividends. The 72 London changes are part of the 716.
- The configured 2022–2025 run excluded all 604 candidate issuer-years at the joint review of trading sessions, price adjustments and emissions boundaries. No real correlation, fitted portfolio or backtest follows from the sample. The experiments in Appendix A use synthetic inputs.

The [verification record](report-validation.md) describes how to reproduce the tables and figures.

---

## Archived results · 13 December 2026

The earlier study described disclosure coverage and six price changes. The [source ledger](final-data-acquisition.md) covers 13 companies, 42 issuer-years, 72 records, 31 closes and 7,690 separate FX rates.

### Real companies

The [2022–25 configuration](../research/configs/real.json) verifies nine source manifests. The runner reads a repeatable snapshot of PostgreSQL. The status was `INSUFFICIENT_DATA`. Source checks, descriptive coverage, endpoint changes, tables and figures completed. Correlations, optimization, sensitivity and historical evaluation were requested and returned insufficient evidence. No previews of synthetic weights or paths are used to fill the gaps.

### Which disclosures were available?

Each cell counts distinct firms with at least one dated, normalizable Scope 1 and market-based Scope 2 inventory on the same row strictly before 1 January. This coverage test allows flagged estimates, without approving boundaries, staleness, comparability or investment eligibility.

| Sector | Firms | 2022 | 2023 | 2024 | 2025 |
|---|---:|---:|---:|---:|---:|
| Energy | 5 | 0 | 0 | 4 | 4 |
| Industrials | 4 | 0 | 0 | 1 | 2 |
| Pharmaceuticals | 4 | 0 | 0 | 2 | 3 |
| Total | 13 | 0 | 0 | 7 | 9 |

Scope 1 alone has 0, 0, 8 and 10 companies at these dates. The market-based Scope 2 counts equal the combined counts. No sector reaches the five-company threshold for the combined measure even before testing financial coverage. A 2022 comparative first observed in a 2025 release cannot enter an earlier decision. The sample also selects surviving companies observed on a later secondary list.

### What can the prices establish?

Each cell below gives the simple percentage change and the dimensionless natural log ratio. The [source index](../data/acquisition/winter-evidence.json) and [reproduction queries](report-validation.md) identify the exact observations. Both series are London ordinary shares in GBX. The runner requires consecutive reviewed years, an exact source fingerprint, a common listing and consistent unit.

| Issuer | 2023 | 2024 | 2025 |
|---|---:|---:|---:|
| Shell | +10.576% / 0.10053 | −3.733% / −0.03804 | +10.662% / 0.10131 |
| AstraZeneca | −5.509% / −0.05667 | −1.245% / −0.01253 | +31.735% / 0.27562 |

Both prices fell in 2024 and rose in 2025. These endpoints omit income and capital adjustments, and reveal no intervening path. They do not enter the daily or monthly returns, adjusted annual returns, covariance, volatility or drawdown estimates. Those measures are unavailable for this sample.

### What remains unanswered?

1. **Association.** All 52 potential company-year windows (13 × 4) failed the joint calendar, adjustment and carbon review. Scope 1, market-based Scope 2 and their combined metric each returned zero eligible pairs. Pearson and Spearman coefficients and p-values are absent. No size-adjusted association or sector effect is identified.
2. **Allocation.** There are no aligned adjusted daily observations. The real CVXPY requests stop before estimation. Neither the baseline nor a positive penalty yields weights, sector exposures or a financial forecast.
3. **Subsequent performance.** The 2024–25 protocol produces zero eligible real holding periods. Dated membership and classification events, price vintages, actions, review evidence and pre-decision disclosures are needed. Costs, financing, borrow constraints and independent validation also matter before drawing economic conclusions.

### Synthetic software experiments

The [public reference](../research/outputs/synthetic/reference-2026-11-30/) and December reproduction yield the same eight common CSVs. The data are artificial. The three experiments below answer different software questions.

**Annual statistics.** The 2024 cross-section has eight fictional companies. Pearson r = 0.65747 and Spearman ρ = 0.57143. The constructed scopes share a ranking and give identical results. Sector sizes of three, three and two fail the default threshold. No significance or independence claim is made.

**One-time fit.** The separate portfolio recipe has 260 aligned returns. Clarabel found optimal solutions across the five penalties for γ = 3, cap 0.25, +0.5 long, −0.5 short, diagonal shrinkage 0.05 and annualization 252. Inputs and candidates remain fixed. The score is a long-weighted relative rank. It measures neither emissions avoided nor tonnes financed.

| λ | Estimated annual return | Annual volatility | Long score |
|---:|---:|---:|---:|
| 0 | 13.378% | 10.583% | 0.41916 |
| 0.01 | 13.345% | 10.533% | 0.41714 |
| 0.05 | 12.939% | 10.011% | 0.38982 |
| 0.10 | 11.822% | 9.303% | 0.30440 |
| 0.25 | 9.370% | 9.536% | 0.11678 |

See [signed weights](../research/outputs/synthetic/reference-2026-11-30/weights.csv) and [comparison details](../research/outputs/synthetic/reference-2026-11-30/portfolio.json). The score falls as the penalty rises. Risk increases again between λ = 0.10 and 0.25.

**Walk-forward test.** A separate history uses 126 prior returns at each of 24 monthly decisions, with 521 subsequent observations in 2024–25. The strategies share eligibility, assumptions and dates. Positions drift between closes. Turnover is summed L1 change including initial establishment. Trading, financing and borrow costs are zero.

| λ | Cumulative | Annualized | Volatility | Max drawdown | L1 turnover | Mean target score |
|---:|---:|---:|---:|---:|---:|---:|
| 0 | −2.762% | −1.345% | 10.355% | 14.558% | 14.240 | 0.26895 |
| 0.05 | −1.964% | −0.955% | 10.439% | 14.492% | 14.176 | 0.25972 |
| 0.10 | −1.319% | −0.640% | 10.541% | 14.573% | 14.168 | 0.25386 |
| 0.25 | −0.330% | −0.160% | 10.746% | 14.407% | 13.637 | 0.22758 |

At λ = 0.10 the target score was lower on nine dates and tied within 1e−7 on fifteen. The penalized strategy lost less capital than the baseline, with slightly greater volatility and drawdown. No penalty was selected from these outcomes. See [evaluation metrics](../research/outputs/synthetic/reference-2026-11-30/evaluation_metrics.csv), [rebalance audit](../research/outputs/synthetic/reference-2026-11-30/rebalances.csv) and [runner instructions](../research/README.md).
