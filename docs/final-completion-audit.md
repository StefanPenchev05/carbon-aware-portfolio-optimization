# Final completion audit

Audit started 30 November 2026 on `main`, baseline commit `83cd8d5`. The initial working tree contained README.md changes and an untracked PRESENTATION_README.md from the earlier requested presentation work. These are preserved and will be included only after review. No private bundle will be staged.

## Initial inspection

The existing monorepo already implements all four tabs, CSV/provenance ingestion, strict source/mode isolation, return preparation, exploratory correlations, fixed-sleeve CVXPY/Clarabel optimization and modular walk-forward evaluation. Task 06 is implemented; rebuilding it would duplicate tested functionality. API/repository/service boundaries and two Alembic migrations are reusable. Historical snapshots are stored in SQL; dated entry/exit and source reviews are accepted through local historical evidence files. Static company classification/identity requires explicit historical review; changed identities/classifications need additional evidence handling.

No research runner, versioned experiment configuration directory, output export workflow or final report exists at audit start. Existing smoke scripts are independently runnable. Baseline regression execution is in progress; initial Docker test attempt found stopped containers, subsequently started without removing volumes. See final-validation.md for actual outcomes.

## Requirements matrix

| Original objective | Existing | Missing | Planned action | Final status |
|---|---|---|---|---|
| 1 Historical stock prices | Provenance imports; Siemens seven sparse closes | Permitted complete adjusted multi-company history | Review legitimate providers and retain precise acquisition blockers | Partial: 2 issuers; adjusted histories/membership remain blocked |
| 2 Corporate emissions | Two Siemens reporting years; per-scope provenance/units | Wider verified issuer coverage | Review primary disclosures and lawful local acquisition | Partial: 2 issuers; adjusted histories/membership remain blocked |
| 3 Emissions/financial correlations | Pearson/Spearman, annual alignment and adequacy gates | Reproducible research exports; adequate genuine pairs | Reuse services in configured runner; export actual insufficiency | Implemented/executed; real analytical steps INSUFFICIENT_DATA |
| 4 Sector comparison | Three-sector endpoints and sample gates | Exported descriptive summaries; adequate sector samples | Export coverage, missingness and eligible sector statistics | Implemented/executed; real analytical steps INSUFFICIENT_DATA |
| 5 Basic long–short portfolio | Fixed disjoint sleeves, risk/return estimation, feasibility checks | Saved configurations/results | Export matched baseline and allocations | Implemented/executed; real analytical steps INSUFFICIENT_DATA |
| 6 Carbon penalty | Long-only rank proxy and sensitivity | Reproducible objective-unit grid | Run existing sensitivity; record monotonicity and constraints | Implemented/executed; real analytical steps INSUFFICIENT_DATA |
| 7 Traditional/carbon comparison | Matched in-sample and subsequent evaluation | Durable run records | Export both separately with statuses | Implemented/executed; real analytical steps INSUFFICIENT_DATA |
| 8 Interactive application | Explorer, Analysis, Portfolio, Evaluation | Final end-to-end verification | Preserve interface; verify actual APIs/browser/build | Passed: frontend tests/build and live API/browser checks |
| 9 Returns/risk/composition/carbon evaluation | Walk-forward scheduling, PIT eligibility, signed equity, drift, metrics | Final outputs and explicit lifecycle limitation handling | Reuse evaluation, test extensions and export figures/tables | Implemented and synthetic-validated; real INSUFFICIENT_DATA |
| 10 Results/limitations | Milestone methodology docs | Final report, research status, presentation/demo, final validation | Produce evidence-based academic draft and reproduction instructions | Report/PDF/presentation/demo drafts prepared; empirical completion blocked |

## Scope and evidence rules

Real analysis may remain INSUFFICIENT_DATA even when engineering tests pass. Source access, permission, calendar/adjustment review and historical universe evidence are independent requirements. No guessed publications, invented market observations, assumed historical STOXX membership, or synthetic empirical findings are allowed. Previously reported test counts are not current validation.


## Final evidence

Additions include the configured research runner, JSON/CSV/SVG exports, private-source export protection, PDF candidate extraction, dated classification/security transition evidence, 13 regression tests, dependency advisory fixes, a second private issuer disclosure pilot and final academic drafts. 167 backend and 12 frontend tests passed; final-validation.md records initial environment failures, exact checks and warnings. No genuine coefficient, optimized allocation or historical performance was invented. The existing frontend was preserved.

The intended 12-18-issuer sample, authorized adjusted histories, historical constituent/classification/vintage evidence and independent research review remain incomplete. Assessments are separate by dimension in final-research-status.md. Source changes and deliverables are committed in logical units on main after staged review. Remote publication is separate from expressly authorized local commits.
