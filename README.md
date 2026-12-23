# Carbon-Aware Portfolio Optimization and Financial Analytics Platform

University of Luxembourg · Bachelor in Computer Science · Winter 2026/27

Stefan Penchev · Supervisor Giacomo Di Tollo

[Final report](reports/final-report.pdf) · [Research findings](docs/final-research-status.md) · [Sources](docs/final-data-acquisition.md) · [Validation](docs/final-validation.md) · [Demo](reports/demo-script.md)

The workspace connects dated company disclosures to financial observations and compares traditional and carbon-penalized long–short portfolios. It separates evidence about real companies from deterministic demonstrations of the methods.

## Run with Docker

Start Docker Desktop or Docker Engine with Docker Compose v2. Run this command from the repository root.

```sh
docker compose up --build --wait
```

Open **[the workspace](http://127.0.0.1:5173/)** when the command finishes. Try the [Company Explorer with sample data](http://127.0.0.1:5173/#explorer?mode=synthetic), or select **Synthetic demo** on the analysis and portfolio pages. A fresh checkout contains no private company records, so the real-company view starts empty.

The first build needs internet access to download images and dependencies. Docker builds the frontend and API, starts PostgreSQL, applies migrations and imports the sample CSVs and public ECB exchange rates. No local Python, Node.js, provider keys or `.env` file are required. The services keep running in the background.

- **Stop** with `docker compose down`. The database stays in the `postgres_data` volume. Run the same startup command again to reuse it. Previously imported files are skipped.
- **Check startup** with `docker compose ps` or `docker compose logs backend`. The [health endpoint](http://127.0.0.1:5173/api/health) should report a connected database. [API documentation](http://127.0.0.1:8000/docs) is available on port 8000.
- **If a port is busy**, stop the other process using 5173 (frontend), 8000 (API) or 5432 (PostgreSQL) and retry.

This unauthenticated demo binds to localhost. Compose uses `carbon-demo` as the local database password unless you set `POSTGRES_PASSWORD` in `.env`. Keep the original password for an existing volume. Set `SEED_DEMO_DATA=0` to skip automatic imports.

### Explore the public demo

| Page | Public installation |
|---|---|
| [Overview](http://127.0.0.1:5173/#overview) | Real coverage and eligibility, plus 7,690 [ECB reference rates](data/real/ecb_2020_2025/manifest.json). A clean install has zero real companies. |
| [Company Explorer](http://127.0.0.1:5173/#explorer) | Select synthetic for three CSV companies, seven prices and three disclosures. Filter by identifier, sector or date and inspect provenance. |
| [Statistical Analysis](http://127.0.0.1:5173/#analysis) | Select synthetic for an independent eight-company annual cross-section. Change scopes, inspect exclusions and compare sectors. |
| [Portfolio Optimization](http://127.0.0.1:5173/#portfolio) | Select synthetic to fit the long and short books, inspect constraints and compare the penalty grid. |
| [Historical Evaluation](http://127.0.0.1:5173/#evaluation) | Use the separate historical demonstration to inspect subsequent signed P&L, drawdowns and rebalances. |
| [Data Quality](http://127.0.0.1:5173/#quality) | Inspect source coverage and gaps. With the local cohort, review publication cutoffs, snapshot dates and unadjusted year-end changes. |

## Research context

**22 December 2026 · [Private data expansion](docs/data-expansion-2026-12-22.md)**
The local database covers 151 issuers, 254,792 price records, 328 emissions records across 247 issuer-years and 10,728 ECB rates. The new [study configuration](research/configs/december-expansion.json) yields 72 year-end price changes across 24 London listings. Adjustment methods and carbon comparability still need review. The study has no eligible annual correlation pairs or real backtest.

The [paper](reports/final-report.pdf) covers all 151 companies in Appendix D. Section 8 reports 716 local closing-price changes, including the 72 London comparisons, and compares Scope 2 accounting methods for 77 issuer-years. [Build and verification](docs/report-validation.md) describe the inputs and checks.

The [ten-minute PowerPoint](presentations/BSP_Final_Presentation.pptx) and [projection PDF](presentations/BSP_Final_Presentation.pdf) use the same cohort as the paper. The [four-page reference](presentations/BSP_Corporate_Results.pdf) contains all five corporate tables, three graphs and the 151-company register. The [original acquisition ledger](docs/final-data-acquisition.md) documents the 13 December archive.

![Overview showing the 151-company cohort and ECB exchange rates](reports/figures/ui/overview-151.png)

## Experiments and development

The steps below are optional. For local frontend development, use Node.js 22.12+ or 24 and npm. Run `docker compose stop frontend` to free port 5173, then run `cd frontend`, `npm ci` and `npm run dev`. Vite forwards `/api` to the local backend. Stop Vite with Ctrl+C before restarting the Docker frontend.

For local experiments, run these commands from the repository root with Python 3.12.

```sh
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -c backend/research-requirements.lock -e './backend[test,research]'
python scripts/run_research.py --config research/configs/synthetic.json \
  --output output/replay-01/synthetic
```

Choose a fresh output directory for each run. Inspect `manifest.json`, CSVs, JSON and SVGs. Compare with the [reference results](research/outputs/README.md). The synthetic runner works offline without a database after dependency installation.

To reproduce the genuine run, the [source ledger and import order](docs/final-data-acquisition.md) require the authorized private bundles. Set a host `DATABASE_URL` using the local `postgresql+psycopg` connection, user `carbon`, server `127.0.0.1:5432` and database `carbon`. Keep credentials outside Git. Follow the [runner guide](research/README.md). Review files use different paths inside Compose and on the host. A public checkout intentionally cannot regenerate the corporate data. The [manifest workflow](docs/manual-data-import.md) documents new exports and immutable source versions.

For host API development, use the Vite frontend above, run `docker compose stop backend`, activate the Python environment, set `DATABASE_URL`, then run `cd backend`, `alembic upgrade head` and `uvicorn app.main:app --reload`. The host reads `../research/configs/real.json` for the coverage study unless `RESEARCH_CONFIG_FILE` is set. Compose mounts the same config read-only by default. For the expanded private study, set `BSP_RESEARCH_CONFIG=december-expansion.json` in the local Compose `.env` file.

## Tests

With the Python environment active, run these from the root. HTTP and browser checks require the running Docker demo. Frontend tests also require Node.js and npm on the host.

```sh
(cd backend && pytest -q && ruff check app tests alembic && ruff format --check app tests alembic)
ruff check --config backend/pyproject.toml scripts
ruff format --check --config backend/pyproject.toml scripts
docker compose exec -T backend alembic check
for file in scripts/smoke.py scripts/smoke_research.py scripts/smoke_portfolio.py scripts/smoke_backtest.py; do
  python "$file" || exit 1
done
(cd frontend && npm ci && npm test && npm run build && npm run format:check && npm audit)
(cd frontend && npx playwright install chromium && npm run test:browser)
```

[Browser validation](docs/browser-validation.md) includes the installed Chrome alternative. The [validation log](docs/final-validation.md) records versions and limitations.

## Paper and methods

Install [Tectonic](https://tectonic-typesetting.github.io/) on PATH. The first compilation needs network access to obtain TeX resources. The basic build uses checked-in figures and the Python standard library. The second command refreshes plots from public synthetic CSVs with the research environment active.

```sh
python3 scripts/build_report_pdf.py
SOURCE_DATE_EPOCH=1797897600 python scripts/build_report_pdf.py --refresh-plots
```

- [LaTeX](reports/final-report.tex), [BibTeX](reports/references.bib), [figures](reports/figures/), [build and authorship notes](docs/report-validation.md), [presentation guide](PRESENTATION_README.md).
- [Architecture](docs/architecture.md), [design decisions](docs/design-decisions.md), [requirements audit](docs/final-completion-audit.md).
- [Statistics](docs/statistical-methodology.md), [optimization](docs/portfolio-optimization.md) and [walk-forward evaluation](docs/historical-evaluation.md).
