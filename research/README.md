# Reproducible research workflow

The runner calls the same analysis, optimization and walk-forward services as the dashboard. It never changes observations, signs off real-data reviews, chooses a winning penalty or treats synthetic findings as empirical evidence.

## Install and execute

From the repository root, using Python 3.12 and an activated virtual environment:

```sh
python -m pip install -c backend/research-requirements.lock -e './backend[test,research]'
python scripts/run_research.py --config research/configs/synthetic.json
```

The synthetic workflow does not connect to PostgreSQL and does not require private source data. Repeated runs need a new immutable output directory:

```sh
python scripts/run_research.py --config research/configs/synthetic.json --output research/outputs/synthetic/my-repeat
```

For real research, start PostgreSQL/backend, import permitted bundles using docs/manual-data-import.md, then set a local `DATABASE_URL` (the API container hostname `db` is not a host-machine address). Do not put credentials in a committed config. Configure the existing ANALYSIS_REVIEW_FILE, PORTFOLIO_REVIEW_FILE and BACKTEST_REVIEW_FILE only after the relevant independent source/calendar/vintage review.

```sh
python scripts/run_research.py --config research/configs/real.json
```

The supplied real configuration verifies the locally acquired Novartis manifest. Review this list against your own permitted bundles; it is not an instruction to obtain restricted files. Original Siemens records are loaded read-only from the database and included in the input digest. A SHA-256 identifies the bytes inspected; it does not prove historical availability or grant reuse rights.

## Outputs and status

Synthetic outputs go under research/outputs/synthetic/. Real outputs are restricted to ignored data/private/research-runs/ because report extracts, allocations and derived values can retain source restrictions. Publish only independently reviewed sanitized summaries. No exporter grants redistribution rights. Existing output directories are never overwritten.

Each run exports JSON responses, company-year pairs, sector summaries, portfolio sensitivity, security weights, financial evaluation metrics, daily equity, rebalance carbon/concentration/turnover tables, SVG figures, a summary and manifest. Empty paired-observation CSVs retain their headers; an insufficient scatterplot states the reason instead of drawing invented points.

The manifest records full validated configuration, UTC execution timestamp, Git commit plus dirty source hash, package/solver versions, input fingerprints, supplied source/review-file hashes, selected IDs, random seeds, step statuses, exclusions and warnings. A dirty source hash records pre-commit execution honestly. Re-run at the final commit when reviewing. Results should agree within solver tolerance; timestamps and Git metadata need not be identical.

Statuses: COMPLETED (step executed), INSUFFICIENT_DATA (eligibility/sample gates), BLOCKED_BY_LICENSE / BLOCKED_BY_ACCESS (declared acquisition blockers), INVALID_INPUT (configuration/feasibility), FAILED (unexpected execution/export failure). Acquisition blockers are recorded separately; they do not turn synthetic execution into empirical completion. Exit 0 means the run was recorded without an execution failure, **not** that all empirical steps completed; inspect manifest.status and manifest.steps. Exit 1 means a failed step, exit 2 invalid CLI/configuration input. Source hash failure prevents dependent calculations.

## Protocol

- Analysis uses one annual observation per company, reviewed annual session calendars and publication-aware disclosure alignment. Synthetic annual reviews are explicitly generated from the artificial historical recipe; these are never transferred to real data. Pearson/Spearman coefficients are descriptive; no causal or inferential conclusion follows.
- Optimization uses the same universe, estimates and fixed sleeves across λ = 0, 0.01, 0.05, 0.1, 0.25. λ has annual return-equivalent units per weighted relative carbon score. With long sleeve 0.5 and score in [0,1], λ=0.1 can contribute up to 0.05 annual objective units. This is an exploratory range, not calibrated investor utility or a carbon price.
- Evaluation uses rolling 126-return training, monthly decisions, 2024–2025 subsequent holding periods, γ=3, long/short +0.5/−0.5, absolute cap 0.25, diagonal shrinkage 0.05, annualization 252 and explicit Sharpe benchmark 0. The λ grid is 0,0.05,0.1,0.25. Zero costs/fees/financing and idealized closing execution remain material assumptions.
- Different synthetic recipes support the in-sample portfolio and walk-forward demonstrations. Their performance figures are not directly comparable. Synthetic correlations describe the history recipe, not actual issuers.
- No final-period parameter selection. Independent validation and final-test periods are still required before empirical tuning or generalization claims.

## Reference artifacts

See [outputs index](outputs/README.md), [final research status](../docs/final-research-status.md), and [historical methodology](../docs/historical-evaluation.md).

The annual synthetic statistics use a fixed eight-company fictional cohort for software demonstration. This is distinct from the dated entry/exit universe used by walk-forward evaluation and makes no contemporaneous index-membership claim.
