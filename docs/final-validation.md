# Final validation - 30 November 2026

## Executed checks

| Check | Actual result |
|---|---|
| Backend regression | **167 passed**, including the previous 154 tests and 13 new pipeline/lifecycle tests |
| Frontend regression | **12 passed across 5 files** in a fresh temporary checkout at the same baseline frontend commit; frontend source is unchanged |
| TypeScript + Vite production build | Passed; main JavaScript chunk 698.70 kB, existing >500 kB advisory |
| Ruff application/new-script lint | Passed with backend/pyproject.toml configuration |
| Ruff backend formatting | Passed (49 Python files checked); new scripts checked separately |
| Frontend Prettier | Passed; all matched files use Prettier style |
| Dependency audit - backend constraints | Initial audit flagged pytest 8.4.2; upgraded to 9.0.3; subsequent audit found no known vulnerabilities |
| Dependency audit - research extras | Initial old PDF parser was flagged; upgraded to pypdf 7.2.0 and regenerated research constraints; subsequent audit found no known vulnerabilities |
| npm dependency audit | Fresh npm ci audited 234 packages, 0 vulnerabilities |
| Docker build/startup | Rebuilt backend; PostgreSQL volume retained; /api/health reports connected |
| PostgreSQL migrations | alembic current: e 8db 33820287 (head); startup migration succeeded without schema changes |
| Live API integration | smoke.py, smoke_research.py, smoke_portfolio.py and smoke_backtest.py passed |
| New real import | Novartis 1 company + 6 disclosure rows imported; emission replay 0 inserted / 6 skipped |
| Real research execution | INSUFFICIENT_DATA for statistics, optimization, sensitivity and historical evaluation; no fabricated outputs |
| Synthetic research execution | Annual pairs, matched optimization/sensitivity and walk-forward comparison executed; tables, figures and manifest exported |
| Browser | Explorer displays both real issuers/provenance; real evaluation disabled with blockers; synthetic comparison displays 24 periods / 521 returns and matching metrics |
| Mobile layout | 390 px viewport; document width 375 px; no horizontal page overflow in Evaluation; temporary viewport reset |
| Report PDF | Generated from Markdown; title/method/figure pages rendered and reviewed; transpose glyph issue corrected |
| Git whitespace | git diff --check passed; staged review excludes private sources and credentials |

The initial environment attempts were **not successful validations**: Docker was stopped, and macOS had offloaded tracked source/sample files and dependencies to iCloud. This caused stalled reads, Errno 35 and Vitest worker startup timeouts, including the single-worker retry. An identical fresh checkout at 83cd 8d 5 and fresh package installation outside the cloud directory resolved frontend validation. Backend validation used a fresh temporary Python environment against the actual current working-tree source. Unchanged tracked placeholders were restored byte-for-byte from that baseline; user modifications/private originals were preserved. These initial failures are not counted as passing tests.

## New safeguards tested

- Invalid/mixed dataset modes, nonfinite parameters and malformed annual-analysis configuration are rejected.
- Real export paths must remain private; output directories cannot be overwritten.
- Source hash failure blocks dependent research and produces a FAILED manifest.
- Real insufficiency remains distinct from successful execution; independent exports still run.
- Repeated synthetic generation fingerprints match; a changed input changes its digest.
- Scope 2 bases are selected explicitly; duplicate market-based vintages are not independent companies.
- Classification is resolved before sector filtering; future labels are not backdated.
- Unresolved identity/corporate-action transitions prevent automatic price splicing.
- Artificial annual pairs use synthetic calendars and earlier disclosures; no iid p-values are fabricated.
- An induced figure-export failure marks the run FAILED while preserving successful independent experiments.

Existing mathematical fixtures also cover portfolio variance/constraints, signed short losses, cash/equity conservation, drift, turnover, drawdown, future/decision-price perturbation, publication delays and dated universe entry/exit. Tests establish software behavior under modeled assumptions; they do not certify sources or establish profitability.

## Warnings and limits

Starlette deprecates its httpx TestClient adapter; tests still pass. Vite reports the existing large main bundle. Python audit advises hash-pinning: the supplied constraints pin versions but are not a fully hashed cross-platform lock. Audit results describe advisories available at execution time, not a permanent security guarantee.

Visual source review does not establish release-day byte equivalence. No missing institutional entitlement, equity history, independent carbon comparability approval or historical universe review was fabricated. Existing private Siemens raw files remain cloud-offloaded locally; a fresh full raw-manifest replay was not claimed. Its database observations were preserved; the new import targets only the distinct Novartis ISIN/source.
