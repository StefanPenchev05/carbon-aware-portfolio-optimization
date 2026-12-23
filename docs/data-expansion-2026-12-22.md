# Real data expansion · 22 December 2026

The expanded local PostgreSQL database supports issuer-level price charts, emissions histories, publication-date checks and descriptive year-end comparisons. The [research configuration](../research/configs/december-expansion.json) and local data use the same source versions. The [paper](../reports/final-report.pdf) uses this dataset for Section 8 and Appendix D. The [presentation](../presentations/README.md) and [corporate reference](../presentations/BSP_Corporate_Results.pdf) use the same snapshot. The [original acquisition ledger](final-data-acquisition.md) covers 13 December.

## Coverage

| Real observations | Before | Added | After |
|---|---:|---:|---:|
| Issuers | 13 | 138 | 151 |
| Dated index observations | 14 | 138 | 152 |
| Price records | 31 | 254,761 | 254,792 |
| Prices with a provider-adjusted field | 0 | 210,714 | 210,714 |
| Issuers with emissions | 13 | 81 | 94 |
| Distinct issuer-years with emissions | 42 | 205 | 247 |
| Emissions records | 72 | 256 | 328 |
| Emissions records with a publication date | 72 | 74 | 146 |
| ECB reference rates | 7,690 | 3,038 | 10,728 |

| Research sector | Issuers | New daily series | Price records | Issuers with emissions | Issuer-years | Emissions records |
|---|---:|---:|---:|---:|---:|---:|
| Energy | 25 | 24 | 41,521 | 13 | 34 | 49 |
| Industrials | 104 | 104 | 177,988 | 67 | 167 | 216 |
| Pharmaceuticals | 22 | 22 | 35,283 | 14 | 46 | 63 |

These counts exclude the unchanged synthetic fixtures. A company can report market-based and location-based Scope 2 for the same year. Both records retain their original scope values. Count each issuer-year once when measuring coverage, and choose one Scope 2 basis before aggregating.

## Market and identity checks

- **Universe.** The [30 October 2026 constituent table](https://en.wikipedia.org/w/index.php?title=STOXX_Europe_600&oldid=1388023549) is a secondary snapshot. The selection covers matched Energy and Industrial Goods and Services names, four construction and building groups and 22 pharmaceutical or biopharmaceutical groups including diversified producers. The original classification and mapping rationale remain available. The list is retrospective and can introduce survivorship bias. It cannot establish historical entry or exit dates. Attribution goes to Wikipedia contributors, STOXX Europe 600, revision 1388023549. The reshaped list and selected identifiers retain [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- **Prices.** [Paavum, Stoxx600 v145](https://www.kaggle.com/datasets/paavum/stoxx600/versions/145) supplies the instrument table and daily closes. The project checked ISIN checksums and matched local tickers and venues. Verisure was excluded over currency uncertainty. Shell's Amsterdam series was excluded because the project tracks its London listing. Shell retains four original closes. The uploader labels the dataset CC0. The archive stays local pending any further review of upstream rights.
- **Calendar.** The 150 new series cover 15 venues between 2 January 2020 and 21 December 2026. Individual start dates vary. Recordati ends on 23 November 2026. All retained dates are trading sessions according to `exchange_calendars` 4.13.4. Within each listing's observed span, 18 expected sessions are missing across Copenhagen, Frankfurt and London. No gap was filled. The private audit flags 21 provider-adjusted moves above 35% in absolute value for review.
- **Adjustment uncertainty.** The database retains provider adjustments on 125 listings. All 25 new London histories retain closes in GBX. Their adjusted fields were withheld because the observed adjustment factors raised a pound-versus-pence scaling concern. The feed may restate earlier closes. On 27 dates shared with older sources, 24 observations agreed within 0.0001 quote units. Two Novartis dates and one Siemens date differed. Both versions remain separate. There are 254,765 distinct issuer-date combinations.
- **Currency.** [ECB daily euro reference rates](https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html) now cover CHF, DKK, GBP, NOK, PLN and SEK from 2 January 2020 to 22 December 2026. Each currency has 1,788 observations. All 7,690 older values matched the new archive exactly. Only new dates or currencies were imported. The chart accepts disjoint ECB periods and rejects overlapping vintages. Rates are units per EUR. GBX must first be divided by 100 for any GBP conversion. The price database retains listing units.

## Carbon evidence

The import preserved every existing issuer-year. For remaining years it applied the following source order. The crosswalk used issuer identities and report links. Matches to subsidiaries, unrelated names and other listed companies were rejected.

| Source | New records | New issuer-years | Selection |
|---|---:|---:|---|
| [Tarik Herradi, SCI dataset](https://doi.org/10.5281/zenodo.24560477) | 27 | 27 | Nine groups from 2023–25. Market-based Scope 2 and source kilotonnes. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). |
| [nopperl, Corporate emission reports](https://huggingface.co/datasets/nopperl/corporate-emission-reports) | 6 | 5 | Five 2022 reports, with report URLs and page references. The dataset lists PDDL. |
| [Open Sustainability Index](https://www.opensustainabilityindex.org/news/open-source-api-data) | 127 | 77 | Scope-specific values and issuer report references. Ongoing extractions were excluded. The two issuers with unset workflow status were accepted after checking the Vestas and Orion reports. [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) applies to the adapted extract. |
| [Carbon3 Data Hub](https://carbon3.net/data/api) | 96 | 96 | Positive Scopes 1 and 2, cited documents and reviewed identities. The local attribution CSV and the explorer link each company to its Data Hub page. Credit Carbon3 Data Hub and include that link whenever quoting a figure. |

The project records secondary transcriptions as reported values. This describes their provenance and confers no independent assurance. Original reports retain their own terms. Missing scopes and unknown methods remain explicit. For eight Metso rows, the [2023 GRI supplement](https://www.metso.com/globalassets/investors/reports/2023/annual-report-2023/metso_gri_supplement_2023_03.pdf#page=9) specifies CO₂ alone. These rows retain tCO2 and are excluded from CO₂-equivalent normalization.

Dated disclosure coverage is 87 issuer-years for 27 issuers. For example, [Alfa Laval's 2023 report](https://www.alfalaval.com/globalassets/documents/investors/swedish/arsredovisningar/2023/hallbarhetsnoter-2023.pdf#page=4) provides comparative 2020 values. Both years carry the [28 March 2024 release date](https://www.alfalaval.com/media/news/investors/2024/alfa-laval-s-annual-and-sustainability-report-for-2023-published/). A date-only disclosure becomes usable the following day. The other 182 records have no established publication date and cannot enter point-in-time selection. A reporting year, API update or repository upload cannot substitute for publication.

## What the real run produced

The runner verified 16 source bundles, checked coverage and generated the study tables and figures. Two runs returned identical input and output hashes for the data products. The study ends with `INSUFFICIENT_DATA`.

- The new London panel has 72 closing-price changes across 24 exact XLON listings. Each comparison uses Paavum closes at consecutive December endpoints in 2022–25. Shell lacks that feed on the selected listing. Rentokil uses an older exchange label, so it remains outside this strict panel.
- The separate private calendar audit covers 716 price changes across 147 listings in 2021–25, including all 72 panel comparisons. It requires both calendar endpoints and computes end close divided by start close minus one. It adds no dividends and cannot establish total returns.
- By 1 January 2025, 21 issuers had a prior dated Scope 1 and market-based Scope 2 observation in supported units. The quality service counts 14,208 candidate daily matches under its provisional weekday rules. Neither count establishes an eligible annual sample.
- The 2022–25 panel has zero reviewed issuer-return pairs. There is no empirical correlation coefficient, optimized real portfolio or walk-forward performance. Adjustment coverage, complete measurement windows, compatible disclosure boundaries and historical membership evidence still need review. The portfolio prototype also limits each selection to 40 securities.

## Local files and replay

Private CSVs, reports, source downloads, manifests, the pre-import database backup and runs stay under ignored `data/private/`. The public configuration contains identifiers and source fingerprints. The original nine-bundle study is still defined by [real.json](../research/configs/real.json). Exact recovery of the original study requires its original database population.

Within `data/private/december_audit_v1/`, use `companies.csv` for the issuer inventory, `reported-scopes.csv` for raw and normalized scope fields, `year-end-prices.csv` for descriptive changes and `source-comparison.csv` for overlapping closes. See `checksums.json`, `sources.json` and `validation/` for the audit. The market bundle also holds `security-audit.csv`, `large-moves.json` and `excluded-dates.json`. The two research outputs are in `data/private/research-runs/winter-expansion-2026-12-22` and its `-check` sibling.

On a machine with authorized private files, restore the [original bundles](final-data-acquisition.md#reproduce-or-extend) first. Use the existing Compose setup from the project root and set `BSP_RESEARCH_CONFIG=december-expansion.json` in the local `.env` for this dashboard. The following commands replay the expansion. Each CLI import validates its source manifest, writes in one transaction and rejects conflicting duplicates.

```sh
docker compose up -d --build
import_bundle() {
  folder="/data/private/december_${1}_v1"
  docker compose exec -T backend python -m app.services.ingest "$2" \
    "$folder/$2.csv" --manifest "$folder/manifest.json" --real
}
import_bundle fx fx &&
import_bundle universe companies &&
import_bundle universe memberships &&
import_bundle market prices &&
import_bundle sci emissions &&
import_bundle nopperl emissions &&
import_bundle osi emissions &&
import_bundle carbon3 emissions
```

All 258,331 inserted rows were skipped on replay with zero duplicates added. One preliminary 138-row company import failed before the manifest was present and wrote no companies. The audit log retains that attempt. All 138 subsequently imported successfully.

For an independent rebuild, use Python 3.12 with the [research environment](../research/README.md), `pyarrow==27.0.0`, `openpyxl==3.1.5` and `exchange_calendars==4.13.4`. Set the host database connection as described in the runner guide. The offline reconstruction writes to a temporary directory. The audit script regenerates the four local extracts. Use an unused output path for the research run.

```sh
PYTHONPATH=backend python data/private/december_audit_v1/rebuild.py
PYTHONPATH=backend python data/private/december_audit_v1/annual_audit.py
python scripts/run_research.py --config research/configs/december-expansion.json \
  --output data/private/research-runs/december-repeat-01
```

The local rebuild reproduced all seven new bundles byte for byte. Validation included 185 backend tests, 21 frontend tests, the production build, desktop and mobile browser checks, all six currency endpoints and direct checks of real price and emissions charts.
