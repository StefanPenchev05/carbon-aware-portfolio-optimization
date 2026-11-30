# Reproducible application demonstration

## Prepare before the presentation

From the repository root:

```sh
docker compose up --build -d
curl -f http://localhost:8000/api/health
```

Keep an existing .env; on a fresh checkout copy .env.example and set a local database password. Do not display credentials. Docker startup applies Alembic migrations. Start the frontend in another terminal:

```sh
cd frontend
npm ci
npm run dev
```

Use the actual localhost URL printed by Vite (usually 5173). Confirm that /api/health works through the frontend proxy. Open all four tabs once before presenting. Portfolio/Evaluation synthetic mode requires no private imports; a fresh Explorer requires the explicitly labeled sample import described in the root README or an authorized corporate bundle. Never promote sample CSVs to real data.

Generate reference outputs independently:

```sh
python scripts/run_research.py --config research/configs/synthetic.json --output research/outputs/synthetic/demo-rehearsal
```

Choose a new output path for each rehearsal. Capture screenshots of actual output as a fallback; retain visible synthetic labels.

## Three-minute walkthrough

### 0:00-0:40 - Explorer

Select Siemens, then Novartis if both private pilots are present locally. Show ISIN, sector, source/units, Scope 2 bases, reported/estimated status and disclosure dates. Explain: Siemens has only sparse unadjusted prices; Novartis has disclosures without prices. Separate Scope 2 bases are not independent company observations. Do not share private numerical source tables without permission.

On a clean synthetic-only installation, select a visibly synthetic company instead and use the documented genuine coverage counts verbally. Missing private files must not prevent the synthetic workflow.

### 0:40-1:05 - Analysis

Select real data and an appropriate reporting period. Show the actual insufficient-data state and counts. Say: “There is no complete adjusted daily equity series and no eligible paired sample, so the system refuses unsupported financial-carbon coefficients.” Do not imply that ECB FX data fills this gap.

### 1:05-1:55 - Portfolio

Select SYNTHETIC mode. Keep default dates and γ=3, λ=0.1, sleeves+0.5/−0.5 and cap 0.25. Run the comparison. Show signed weights, estimated financial quantities, carbon score and penalty sensitivity. Explain that baseline and carbon-aware portfolios share inputs/constraints. These are fitted historical sample estimates, not subsequent performance. A short does not cancel emissions.

### 1:55-3:00 - Evaluation

Select SYNTHETIC mode, evaluation 2024-01-02 through 2025-12-31, rolling 126 training returns, monthly rebalancing. Run the comparison. Show equity, risk metrics, target carbon history and one rebalance's earlier training dates/allocations. Explain that held quantities drift between rebalances and that costs/fees/interest/slippage are zero. The default has 24 periods and 521 subsequent returns; both λ=0 and 0.1 lose capital. Return to real mode and show its readiness gate.

## Fallback and questions

If a live request fails, show the saved labeled reference SVGs/CSVs and explain that they are a previously executed run, not live results. Do not invent a successful response. Use docs/final-validation.md for the actual validated environment and warnings.

Prepare answers about data access, genuine versus synthetic evidence, one company-year per pair, publication timing, later index snapshots, uncertain sample means, long-only carbon scoring, zero-cost execution and what remains for empirical completion. Exact permission/export actions are in docs/final-data-acquisition.md.
