# Final research status

As of 30 November 2026. This document separates executed software from unsupported empirical conclusions.

| Dimension | Evidence | Assessment |
|---|---|---|
| Engineering | Four dashboard tabs, provenance imports, analysis, optimizer, walk-forward engine, new configured runner and exports | Implemented; validation outcomes in final-validation.md |
| Data |2 real companies;7 sparse unadjusted prices;8 disclosure rows covering 5 company-years;1 later snapshot;7,690 FX quotes | Partial pilot; no eligible daily multi-company research sample |
| Empirical statistics | Real 2022-2025 panel readiness run:0 valid pairs;8 company-year review exclusions | INSUFFICIENT_DATA; no Pearson/Spearman estimates or inferential findings |
| Empirical portfolios | Real comparison/sensitivity/evaluation executed as readiness-gated requests | INSUFFICIENT_DATA; no genuine allocations or performance |
| Academic deliverables | Report draft, PDF, presentation outline, demo script, method/reproduction documents and synthetic figures/tables | Draft materials; empirical results sections explicitly incomplete |

## Research questions

**RQ 1 - carbon and financial performance:** unanswered empirically. No correlation coefficient, sector financial comparison or size-adjusted claim is supported. Raw disclosure coverage is descriptive and does not resolve incompatible corporate boundaries, currencies or reporting vintages. Energy is absent; each remaining sector has one issuer.

**RQ2 - effect of a carbon penalty:** the implemented objective and synthetic numerical experiments demonstrate changes in allocations and the defined long-book rank score. Real-data effect sizes remain unavailable. The proxy is neither carbon intensity nor financed/avoided emissions. Short positions do not offset emissions.

**RQ 3 - historical performance:** validated using artificial histories only. No eligible genuine historical universe, total-return adjustment review or complete daily price matrix is available. Simulated zero-cost performance does not establish empirical superiority or implementable investment returns.

## Executed experiments

The real runner reads the current PostgreSQL database in one repeatable-read transaction, verifies the supplied private Novartis bundle and exports readiness, empty eligible pairs, descriptive coverage/missingness and explicit blocked portfolio/evaluation results. Full outputs remain private at data/private/research-runs/reviewed-final-2026-11-30/. The source count is not a statistical sample-size claim.

The public synthetic reference at research/outputs/synthetic/reference-2026-11-30/ uses separate recipes for in-sample optimization and walk-forward evaluation. Its annual synthetic analysis is a software demonstration with one pair per fictional company, publication-aware alignment and no p-values. Per-sector samples fail the default 5-company gate. Changing synthetic regimes can change every financial outcome.

The reference portfolio is γ=3, sleeves+0.5/−0.5, cap 0.25 and shrinkage 0.05. The exploratory λ sweep 0,0.01,0.05,0.1,0.25 holds all other inputs fixed. Stronger penalties are checked against the specified score within solver tolerance; no best λ is selected from subsequent outcomes. Reference walk-forward evaluation uses 126 prior returns and 24 monthly rebalances, producing 521 subsequent session returns over 2024-2025.

## Completion assessment without a misleading aggregate percentage

Software: substantially implemented within the prototype's documented limits. Real-data readiness: pilot only. Statistical research: empirical questions incomplete. Portfolio evaluation: synthetic validation complete; genuine evaluation blocked. Academic documentation: complete draft structure, requiring student/supervisor review and genuine evidence before submission. Overall BSP: a demonstrated research prototype with incomplete empirical objectives; **not an academically complete or submission-ready empirical study**.

See [acquisition and exact human actions](final-data-acquisition.md), [audit matrix](final-completion-audit.md), [validation](final-validation.md), and [report](../reports/final-report.md).

The annual synthetic statistics use a fixed eight-company fictional cohort for software demonstration. This is distinct from the dated entry/exit universe used by walk-forward evaluation and makes no contemporaneous index-membership claim.
