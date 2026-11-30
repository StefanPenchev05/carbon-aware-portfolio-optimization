# Final presentation outline

12 minutes total: approximately 9 minutes of slides and 3 minutes of demonstration. All genuine results are currently insufficiency/coverage findings; synthetic figures belong in a separately labeled software-validation section. This outline can be transferred into slides. No existing slide-generation workflow was found in the repository.

| Slide | Time | Content / speaker emphasis |
|---|---:|---|
| 1 Motivation and questions |0:45| Corporate carbon disclosure plus financial risk/return. Ask about associations, sector differences and the effect of a carbon penalty. |
| 2 Objectives and implementation |0:45| Data collection, exploratory statistics, long-short allocation, carbon penalty, historical evaluation and interactive research dashboard. |
| 3 Stack and architecture |1:00| React/TypeScript/Recharts → FastAPI → repositories/services → PostgreSQL. CVXPY/Clarabel; source manifests; separate synthetic generators. Use the report's architecture diagram. |
| 4 Sources and readiness |1:15| Two real issuers, seven sparse unadjusted closes, eight disclosure rows/five company-years, one later snapshot, zero eligible daily pairs. ECB quotes are separate. Bloomberg permission unconfirmed. |
| 5 Statistical methodology |0:45| One company-year per pair; Pearson/Spearman; sector sample counts; publication-before-window convention; no pseudoreplication or causal claims. Real coefficients unavailable. |
| 6 Long-short optimization |1:15| μᵀw−γwᵀΣw−λC(w). Positive/negative sleeves, fixed matched constraints and estimated inputs. Carbon is a long-book relative rank proxy, not financed emissions or neutrality. |
| 7 Historical evaluation |1:00| Past-only rolling training, dated eligibility, monthly rebalance, subsequent holding returns, signed cash/P&L and drift. Zero trading/borrow/financing costs. |
| 8 Results and validation |1:15| Separate genuine insufficiency from artificial validation. Show the synthetic equity/sensitivity figures. Both default synthetic paths lose capital; no empirical superiority. Mention actual final tests from final-validation.md. |
| 9 Limitations and conclusion |1:00| Data/permission gaps, small sample, boundaries, vintage/membership bias, size effects, omitted costs. Contribution is a working auditable prototype; empirical objectives remain incomplete. |

## Figures and tables

- Use the coverage counts from docs/final-data-acquisition.md for genuine data; do not expose private raw source values.
- Artificial scatterplot: research/outputs/synthetic/reference-2026-11-30/emissions_returns.svg.
- Artificial fitted sensitivity: research/outputs/synthetic/reference-2026-11-30/penalty_sensitivity.svg.
- Artificial subsequent equity: research/outputs/synthetic/reference-2026-11-30/equity.svg.
- Artificial target carbon history: research/outputs/synthetic/reference-2026-11-30/carbon_history.svg.
- Use CSVs from the same run for numerical tables. Do not mix different seeds/runs or fitted and subsequent returns.

## Opening

“My project builds a platform for investigating corporate emissions and financial performance, and for comparing traditional and carbon-aware long-short portfolios. I will distinguish the genuine data acquired from the artificial experiments used to validate the software. The empirical questions remain open because complete permitted financial histories are still missing.”

## Closing

“The platform now connects traceable imports, analysis, constrained optimization and historical evaluation. Its current contribution is a working reproducible research workflow. Genuine investment or sector conclusions require the missing data and methodological review; they cannot be inferred from the artificial demonstration.”

See [demo script](demo-script.md), [report](final-report.md) and the more conversational [presentation README](../PRESENTATION_README.md).
