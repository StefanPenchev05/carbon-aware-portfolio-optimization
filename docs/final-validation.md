# Integrated validation · 13 December 2026

The [setup and test commands](../README.md) use Python 3.12.1, the research constraint file, PostgreSQL 16.14 in Docker Compose, Node 24.15.0, npm 11.12.1 and the frontend lockfile. A fresh virtual environment and a clean frontend install avoided partially available local dependencies. The starting revision was `38e05b8`. The baseline passed 167 Python tests and 12 frontend tests. The original interface was captured before the redesign.

| Check | Integrated result |
|---|---|
| Backend | 183 passed. One Starlette TestClient deprecation warning about httpx. Ruff lint and format checks passed across 52 backend and eight script files. |
| Frontend | 21 tests in six files passed. TypeScript, Vite 6.4.5, Prettier and npm audit passed. The audit returned zero known vulnerabilities at execution. Largest JS chunk 442.19 kB before compression. |
| Database | An isolated empty PostgreSQL database upgraded to `e8db33820287`. Alembic reported no pending model changes on fresh and existing databases. Temporary database removed. No project schema migration was needed. |
| Public import | Three synthetic companies, seven prices, three emissions records and 7,690 real ECB quotes inserted. The second pass skipped every row. |
| Private imports | Six new private bundles plus two earlier issuer pilots. Verified nine manifests including ECB. The live quality endpoint reported zero rejected rows, zero missing disclosure dates and zero usable daily matches. |
| HTTP | All four smoke programs and the independent Siemens manifest verifier passed against the live API. The verifier now checks the exact source digest and snapshot date despite the later secondary observation. |
| Browser | The public database and expanded local database each passed 13 Playwright/axe states per viewport at 1340 and 390 CSS pixels plus loading, simulated 503 and retry. [Browser evidence](browser-validation.md) covers keyboard, tables, theme and narrow-screen checks. |
| Research | Synthetic workflow completed. The real workflow exported descriptive results and explicit `INSUFFICIENT_DATA` outcomes for correlations, portfolio construction and historical evaluation. No execution failure. |
| Paper | 13 A4 pages rendered and inspected. Two-column LaTeX, 11 figures, seven tables, 23 bibliography entries. Repeated fixed-epoch, offline and source-archive builds matched. [Details](report-validation.md). |

## Data and numerical checks

A record-by-record comparison matched the 13 issuer identities, 31 raw prices, 72 emissions records and 14 dated index observations against their source CSVs and SHA-256 digests. The checks included nulls, original units, normalized scopes, dates and quotation units. An initial comparison exposed an omitted ISIN on the price response and a null ISIN on the emissions response. Both endpoints now carry the owning listing identifier. A regression test covers both. The new Data Quality tables matched the runner's signed simple and log changes and all twelve sector-year disclosure counts. Direct [SQL checks](report-validation.md#evidence-checks) independently reproduced the corporate totals and simple changes.

The statistical tests cover ties, constants, sample gates, duplicate firm-years, disclosure timing, incompatible inputs and insufficient results. Portfolio checks cover fixed sleeves, signed exposures, constraints, feasibility, score behavior and identical inputs at λ = 0. Historical tests cover dates, missing holding data, drift, signed short losses, drawdowns, turnover and future-information exclusion. Regression checks added for source-bound endpoints, release-day cutoffs, mixed dataset selectors, FX source conflicts, snapshot provenance, invalid strategy status and archive fingerprints.

An intermediate sector test surfaced an overly broad restriction on summaries. A single issuer can retain its descriptive value. The real runner withholds pooled inventory averages across unreviewed boundaries. An intermediate browser rerun timed out while navigating immediately after closing help. The test now checks that focus returns to the trigger before pressing the next link. The [browser suite](../frontend/tests/workspace.mjs) verifies this in both layouts.

## Reproduction checks

An archive with no Git metadata, `.env` or private files reproduced the eight original [reference CSVs](../research/outputs/synthetic/reference-2026-11-30/) byte for byte. It also generated `scope_correlations.csv` and `disclosure_availability.csv`. An earlier archive run emitted a Git diagnostic and lacked a source fingerprint. The corrected archive replay and checkout shared the same SHA-256 over 71 source and dependency files. Git fields remain null outside a checkout.

The experiment environments included NumPy 2.5.4, pandas 2.3.3, SciPy 1.18.1, CVXPY 1.9.3, Clarabel 0.11.1 and Matplotlib 3.10.8. The results are described in [research status](final-research-status.md). Recompute the output hashes for either run from the root with an activated Python environment. Change the directory to the run being audited.

```sh
python - output/replay-01/synthetic <<'PY'
import hashlib, json, sys
from pathlib import Path
run = Path(sys.argv[1])
m = json.loads((run / "manifest.json").read_text())
for name, expected in m["output_hashes"].items():
    assert hashlib.sha256((run / name).read_bytes()).hexdigest() == expected, name
print(m["status"], len(m["output_hashes"]), m["source_sha256"])
print({key: value["status"] for key, value in m["steps"].items()})
PY
```

The synthetic and private manifests cover 23 and 27 output files respectively. The fixed-date PDF SHA-256 is `e4b1b85495bb22accd4b8b05d27b1052bd16301621454f28b8856c50cba88b42`. PDF identity depends on the TeX bundle, fonts and plot dependencies. The UI review used Chrome emulation and automated accessibility checks. No physical-device, screen-reader or human usability study was performed. The test results concern software behavior. They do not establish inventory comparability, institutional permissions, academic approval or empirical portfolio performance.
