# Final data acquisition - 30 November 2026

## Result

A second genuine issuer, **Novartis AG**, was added using the existing manifest and CSV importer. Siemens was preserved. Current live coverage is **2 companies, 7 sparse unadjusted prices, 8 basis-specific annual disclosure rows, 5 distinct company-years, 1 dated membership snapshot and 7,690 ECB FX observations**. There are **0 complete adjusted equity histories and 0 usable daily return/carbon pairs**. Energy has 0 companies, Industrials 1 and Pharmaceuticals 1. The desired 12-18-company research dataset has not been obtained.

Novartis contributes 6 rows: reporting years2022/2023/2024, each with separate market-based and location-based Scope 2. Repeated Scope 1/3 across the two bases are the same disclosure, not independent observations. All six rows use the **31 January 2025 publication** of the inspected 2024 report vintage. FY2024 Scope 1/2 retain estimated status because the report includes estimated October-December performance; FY2022/2023 retain reported status. Scope 3 retains estimated status throughout. No historical values are backdated to an assumed earlier report.

The original units are 1,000 tCO2e, stored canonically as ktCO2e; normalized tCO2e is derived separately. Source table: [Integrated Report 2024](https://www.novartis.com/sites/novartis_com/files/novartis-integrated-report-2024.pdf), printed/PDF p 61, with scope/boundary context onp 3 and environmental discussion onp 28. The page was rendered and visually reviewed, including column headings and footnotes. [Reporting criteria](https://www.novartis.com/sites/novartis_com/files/novartis-in-society-reporting-criteria-2024.pdf) establish operational control. The Sandoz separation, continuing operations, Abadia Retuerta inclusion and comparative revisions are preserved in notes. These boundaries are not automatically comparable with Siemens' financial-control inventory.

[Issuer share overview](https://www.novartis.com/investors/share-data-and-analysis/share-overview) identifies CH0012005267, ordinary registered NOVN, SIX/XSWX, CHF; the US ADR is a different security. Pharmaceuticals mapping follows its innovative-medicines business plus the previously inspected later STOXX Healthcare classification. No Novartis membership row or prices were invented. The [dated issuer results event](https://www.novartis.com/events/novartis-2024-financial-results) and [release](https://www.novartis.com/news/media-releases/novartis-continues-strong-momentum-sales-growth-margin-expansion-reaches-key-innovation-milestones-2024) support publication timing; current file hashes do not independently establish release-day byte identity.

[Novartis terms](https://www.novartis.com/terms-use), section 3, permit own noncommercial access/download/use and restrict redistribution. This acquisition is a local academic-use interpretation, not a redistribution licence. The source PDF retains its notices. CSVs, extracted text, rendered/review evidence and manifests remain in ignored `data/private/novartis_pilot_v1/`. Public documentation includes source references/counts/hashes only, not a repackaged numeric dataset.

## Source attempts during this task

| Source checked | Actual outcome | Status / next action |
|---|---|---|
| Novartis original 2024 report, criteria, publication and terms | Downloaded; table rendered/checked;1 company and 6 emission rows imported; replay skips 6 rows | Local pilot acquired; no financial histories |
| Shell original 2024 report/filing and publication announcement | Relevant global operational-control table and date identified through source review; no numeric database import | BLOCKED_BY_LICENSE: website copying restrictions do not establish proposed research-database use; obtain written permission or an explicitly licensed alternative |
| STOXX academic-data URL | Current tool could not access page; earlier academic offering documented in data-sources.md | BLOCKED_BY_ACCESS: no authorized historical export/entitlement supplied |
| Alpha Vantage terms and documentation | Terms reviewed; personal-use conditions do not establish project sharing rights; no user API key supplied; adjusted-history service is advertised | BLOCKED_BY_ACCESS / permission review required before institutional/shared use |
| Yahoo terms URL | HTTP999 from research tool | BLOCKED_BY_ACCESS: no verified terms or acquisition; no bypass |
| Stooq terms URL | JavaScript verification page | BLOCKED_BY_ACCESS: no terms established; no bypass |
| University Bloomberg | User's prior answer: permission not confirmed; no authenticated terminal/export supplied | BLOCKED_BY_LICENSE: request local retention/analysis and derived-output rules |
| Siemens existing pilot / ECB existing bundle | Existing imported records retained; no replacement download or price imputation | Available existing coverage; source manifests remain authoritative |

No provider was contacted, no account created and no credentials purchased or guessed. Public accessibility was not treated as blanket extraction/redistribution permission. References: [Shell terms](https://www.shell.com/terms-of-use.html), [Alpha Vantage terms](https://www.alphavantage.co/terms_of_service/), [API documentation](https://www.alphavantage.co/documentation/), [Yahoo terms](https://legal.yahoo.com/us/en/yahoo/terms/otos/index.html), [Stooq terms](https://stooq.com/t/), [STOXX academic data](https://stoxx.com/academic-data).

## Acquisition utilities and exact continuation

`scripts/extract_disclosures.py` extracts candidate source lines with PDF hash, page and line context. Every candidate is MANUAL_REVIEW_REQUIRED; the tool never guesses columns, dates or numeric observations and never imports. It restricts output to data/private. The Novartis candidates were followed by visual table verification and a separately retained reviewed record.

```sh
python scripts/extract_disclosures.py --pdf data/private/novartis_pilot_v1/sources/integrated-report-2024.pdf --pages 3 28 61 --source-url https://www.novartis.com/sites/novartis_com/files/novartis-integrated-report-2024.pdf --output data/private/novartis_pilot_v1/my-review-candidates.json
for kind in companies emissions; do
  docker compose exec -T backend python -m app.services.ingest "$kind" "/data/private/novartis_pilot_v1/${kind}.csv" --manifest /data/private/novartis_pilot_v1/manifest.json --real || break
done
```

Verified first import:1 company then 6 disclosures inserted. Replays must skip exact duplicates. The CSV contracts, hash builder and source-version rules remain [the existing manual workflow](manual-data-import.md).

Necessary human steps:

1. Ask the University library/Bloomberg administrator to confirm whether local PostgreSQL storage, offline analysis, dissertation figures, derived returns/allocations and supervisor sharing are allowed; record written retention/deletion and redistribution rules. No confirmation has been supplied yet.
2. Under an approved entitlement, export 2022-2025 adjusted total-return histories for approximately 4-6 verified companies per sector, with ISIN, listing, currency/quotation units, original close, adjusted close, dividend/split convention and actual trading calendar. Preserve original exports privately. Do not infer Shell GBX→GBP conversion or Novartis Sandoz adjustment.
3. Obtain historical STOXX additions/removals and classification/identifier/corporate-action evidence with publication/effective dates. Alternatively approve an explicitly retrospective cohort and its selection bias; never relabel it historical point-in-time STOXX membership.
4. Verify issuer disclosures, actual publication dates and comparable boundaries. Populate the existing templates and manifests, replay imports, then complete independent calendar/adjustment/vintage reviews before enabling research. For point-in-time windows beginning in 2022, also acquire the earlier carbon vintage actually available before those windows, or move the analysis start forward; later comparative reports cannot supply that missing availability.

No extra test or feature can replace these missing source entitlements and observations.
