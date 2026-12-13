# Carbon-Aware Portfolio Optimization and Financial Analytics Platform

University of Luxembourg · Bachelor in Computer Science · Winter 2026/27

Stefan Penchev · Supervisor Giacomo Di Tollo

[Academic draft](reports/final-report.pdf) · [Research findings](docs/final-research-status.md) · [Sources](docs/final-data-acquisition.md) · [Validation](docs/final-validation.md) · [Demo](reports/demo-script.md)

The workspace connects dated company disclosures to financial observations and compares traditional and carbon-penalized long–short portfolios. It separates evidence about real companies from deterministic demonstrations of the methods.

**13 December 2026.** The private study covers 13 issuers, 42 issuer-years, 72 emissions records and 31 sparse closes. Two London listings support six year-end price changes. Zero adjusted daily histories, eligible annual pairs or historical holding periods are available. The [paper](reports/final-report.tex) is a working draft. No empirical investment or decarbonization claim follows.

![Overview with the private cohort's aggregate counts and public ECB history](reports/figures/ui/overview.png)

## Run the public demonstration

Use Docker Compose, Node.js 22.12+ or 24, npm and, for local tests and experiments, Python 3.12. Run commands from the repository root. No private corporate data or provider keys are needed. Keep this unauthenticated development application on localhost.

```sh
# On first setup only, choose a local URL-safe password in .env
test -f .env || cp .env.example .env
# After setting POSTGRES_PASSWORD
docker compose up --build -d
docker compose exec -T backend alembic current
curl --retry 20 --retry-connrefused --retry-delay 2 -fsS http://127.0.0.1:8000/api/health
```

The API waits for PostgreSQL and applies Alembic migrations during startup. Check for `e8db33820287 (head)`. If startup is still in progress, check `docker compose logs backend` and repeat the migration status command after health succeeds. Keep the existing database volume.

```sh
for kind in companies prices emissions; do
  docker compose exec -T backend python -m app.services.ingest "$kind" \
    "/data/samples/synthetic_${kind}.csv" --source "Synthetic demonstration v1" \
    --reference "data/samples" --synthetic || exit 1
done
docker compose exec -T backend python -m app.services.ingest fx \
  /data/real/ecb_2020_2025/real_fx.csv \
  --manifest /data/real/ecb_2020_2025/manifest.json --real
docker compose exec -T backend python -m app.services.quality
cd frontend
npm ci
npm run dev
```

Open the [workspace](http://127.0.0.1:5173/) and [FastAPI schemas](http://127.0.0.1:8000/docs). The Vite proxy forwards `/api` locally. An optional `VITE_API_URL` requires a matching backend `CORS_ORIGINS` entry. Stop Vite with Ctrl+C and use `docker compose stop` to stop the services without deleting observations.

| Page | Public installation |
|---|---|
| [Overview](http://127.0.0.1:5173/#overview) | Real coverage and eligibility, plus 7,690 [ECB reference rates](data/real/ecb_2020_2025/manifest.json). A clean install has zero real companies. |
| [Company Explorer](http://127.0.0.1:5173/#explorer) | Select synthetic for three CSV companies, seven prices and three disclosures. Filter by identifier, sector or date and inspect provenance. |
| [Statistical Analysis](http://127.0.0.1:5173/#analysis) | Select synthetic for an independent eight-company annual cross-section. Change scopes, inspect exclusions and compare sectors. |
| [Portfolio Optimization](http://127.0.0.1:5173/#portfolio) | Select synthetic to fit the long and short books, inspect constraints and compare the penalty grid. |
| [Historical Evaluation](http://127.0.0.1:5173/#evaluation) | Use the separate historical demonstration to inspect subsequent signed P&L, drawdowns and rebalances. |
| [Data Quality](http://127.0.0.1:5173/#quality) | Inspect source coverage and gaps. With the local cohort, review publication cutoffs, snapshot dates and unadjusted year-end changes. |

## Experiments and development

Open a second terminal at the root. Use a new virtual environment if necessary.

```sh
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -c backend/research-requirements.lock -e './backend[test,research]'
python scripts/run_research.py --config research/configs/synthetic.json \
  --output output/replay-01/synthetic
```

Choose a fresh output directory for each run. Inspect `manifest.json`, CSVs, JSON and SVGs. Compare with the [reference results](research/outputs/README.md). The synthetic runner works offline without a database after dependency installation.

To reproduce the genuine run, the [source ledger and import order](docs/final-data-acquisition.md) require the authorized private bundles. Set a host `DATABASE_URL` using the local `postgresql+psycopg` connection, user `carbon`, server `127.0.0.1:5432` and database `carbon`. Keep credentials outside Git. Follow the [runner guide](research/README.md). Review files use different paths inside Compose and on the host. A public checkout intentionally cannot regenerate the corporate data. The [manifest workflow](docs/manual-data-import.md) documents new exports and immutable source versions.

For host API development, stop only the Compose backend, activate the Python environment, set `DATABASE_URL`, then run `cd backend`, `alembic upgrade head` and `uvicorn app.main:app --reload`. The host reads `../research/configs/real.json` for the coverage study unless `RESEARCH_CONFIG_FILE` is set. Compose mounts the same config read-only.

## Tests

With the Python environment active, run these from the root. HTTP and browser checks require the public imports and running services above.

```sh
(cd backend && pytest -q && ruff check app tests alembic && ruff format --check app tests alembic)
ruff check --config backend/pyproject.toml scripts
ruff format --check --config backend/pyproject.toml scripts
docker compose exec -T backend alembic check
for file in scripts/smoke.py scripts/smoke_research.py scripts/smoke_portfolio.py scripts/smoke_backtest.py; do
  python "$file" || exit 1
done
(cd frontend && npm test && npm run build && npm run format:check && npm audit)
(cd frontend && npx playwright install chromium && npm run test:browser)
```

[Browser validation](docs/browser-validation.md) includes the installed Chrome alternative. The [validation log](docs/final-validation.md) records versions and limitations.

## Paper and methods

Install [Tectonic](https://tectonic-typesetting.github.io/) on PATH. The first compilation needs network access to obtain TeX resources. The basic build uses checked-in figures and the Python standard library. The second command refreshes plots from public synthetic CSVs with the research environment active.

```sh
python3 scripts/build_report_pdf.py
SOURCE_DATE_EPOCH=1797120000 python scripts/build_report_pdf.py --refresh-plots
```

- [LaTeX](reports/final-report.tex), [BibTeX](reports/references.bib), [figures](reports/figures/), [build and authorship notes](docs/report-validation.md), [presentation guide](PRESENTATION_README.md).
- [Architecture](docs/architecture.md), [design decisions](docs/design-decisions.md), [requirements audit](docs/final-completion-audit.md).
- [Statistics](docs/statistical-methodology.md), [optimization](docs/portfolio-optimization.md) and [walk-forward evaluation](docs/historical-evaluation.md).
