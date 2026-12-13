# Corporate data acquisition · 13 December 2026

This fixed retrospective sample covers **13 issuers, 42 issuer-years, 72 emissions records and 31 unadjusted closing prices**. The earlier baseline comprised Siemens and Novartis, eight disclosure records and seven closes. The expansion added 11 issuers, 64 records, 24 closes and a later secondary membership check. The source of each observation remains distinct from the original issuer master.

| Research sector | Issuers | Issuer-years | Disclosure rows | Market / location / S1 only | Years with S3 | Closes |
|---|---:|---:|---:|---:|---:|---:|
| Energy | 5 | 18 | 30 | 14 / 12 / 4 | 0 | 4 |
| Industrials | 4 | 12 | 19 | 9 / 10 / 0 | 5 | 10 |
| Pharmaceuticals | 4 | 12 | 23 | 12 / 11 / 0 | 10 | 17 |
| Total | 13 | 42 | 72 | 35 / 33 / 4 | 15 | 31 |

The last-but-one column counts distinct company fiscal years. Reporting years span 2022–25. The selected releases run from 21 February 2023 to 27 March 2026. All 72 records have publication dates. Four lack Scope 2 and 43 lack Scope 3. Of 169 populated scope cells, 136 carry reported status and 33 estimated status. Duplicate Scope 1 and 3 values across Scope 2 bases refer to one inventory. Preserve the submitted unit, normalize supported mass units to tCO₂e and keep blanks null. No complete harmonized intensity denominator was available.

## Corporate ledger

| Issuer | ISIN | Selected venue, ticker, unit | FY | Rows | Closes |
|---|---|---|---|---:|---:|
| Shell | GB00BP6MXD84 | XLON SHEL GBX | 2022–25 | 8 | 4 |
| BP | GB0007980591 | XLON BP. GBX | 2022–23 | 4 | 0 |
| TotalEnergies | FR0000120271 | XPAR TTE EUR | 2022–25 | 6 | 0 |
| Eni | IT0003132476 | MTAA ENI EUR | 2022–25 | 4 | 0 |
| Equinor | NO0010096985 | XOSL EQNR NOK | 2022–25 | 8 | 0 |
| Siemens | DE0007236101 | XETR SIE EUR | 2023–24 | 2 | 7 |
| DSV | DK0060079531 | XCSE DSV DKK | 2022–24 | 6 | 1 |
| Rentokil Initial | GB00B082RF11 | XLON RTO GBX | 2022–24 | 3 | 2 |
| Sandvik | SE0000667891 | XSTO SAND SEK | 2022–25 | 8 | 0 |
| Novartis | CH0012005267 | XSWX NOVN CHF | 2022–24 | 6 | 8 |
| AstraZeneca | GB0009895292 | XLON AZN GBX | 2022–25 | 8 | 4 |
| GSK | GB00BN7SWP63 | XLON GSK GBX | 2022–23 | 4 | 5 |
| Novo Nordisk B | DK0062498333 | XCSE NOVO B DKK | 2023–25 | 5 | 0 |

**Nine corporate additions.** The [disclosure audit](disclosure-acquisition.md) covers 55 records from eight issuers on EDGAR and four Sandvik annual reports. The [filing index](../data/acquisition/disclosure-sources.json) gives listing sources, exact document sections, fiscal periods, publication evidence, units and fingerprints. The [SEC reuse statement](https://www.sec.gov/about/webmaster-frequently-asked-questions) supplied an alternative to restricted issuer websites. EDGAR transcription hashes identify the reviewed extracts. Some documents were reviewed in the browser without retaining whole filing files. Avoid inferring missing Scope 2 for Eni, treating a single Scope 3 category as the total or overlooking Sandvik's CO₂-only factors.

**DSV.** The [4 February 2025 release](https://www.globenewswire.com/news-release/2025/02/04/3019988/0/en/dsv-1150-2024-annual-report.html) supplied the annual report after direct IR access failed. The [2024 report, printed p. 62, PDF p. 64](https://ml-eu.globenewswire.com/Resource/Download/c688394c-bc90-4e16-a8b4-779b40d5afbd#page=64) provides both bases for three years in ktCO₂e. Pages 49 and 62–63 describe operational control, controlled leases, revisions and Scope 3 estimation. Page 41 supports the listing and one explicit 3 October 2024 closing observation. Kept for local noncommercial study with notices under the [issuer terms](https://www.dsv.com/en/about-dsv/legal-notice).

**Rentokil Initial.** The [26 March 2025 filing](https://www.sec.gov/Archives/edgar/data/930157/0001104659-25-027955-index.html) contains [group energy and fuel emissions on p. 79](https://www.sec.gov/Archives/edgar/data/930157/000110465925027955/tm251260d2_ex99-1.pdf#page=79). The tCO₂e inventory excludes fumigation. Retained location-based Scope 2 only. No market-based residual or total from a partial Scope 3 category was inferred. Page 143 note 1 states two closes on 2 April and 20 May 2024 in pence for the [London ordinary line](https://www.londonstockexchange.com/en/quote/equity/RTO/rentokil-initial-plc).

**Earlier acquisitions.** [Siemens](corporate-pilot.md) was collected on 3 November, with two financial-control records dated 5 December 2024 and seven sparse Xetra closes. See [Siemens source hashes](../data/acquisition/corporate-pilot-sources.json). [Novartis](../data/acquisition/final-novartis-sources.json) was collected on 30 November. The [2024 report, pp. 3, 28 and 61](https://www.novartis.com/sites/novartis_com/files/novartis-integrated-report-2024.pdf#page=61), [criteria](https://www.novartis.com/sites/novartis_com/files/novartis-in-society-reporting-criteria-2024.pdf) and [issuer release](https://www.novartis.com/events/novartis-2024-financial-results) support operational control and 31 January 2025 for all comparatives. Stored thousands of tonnes as ktCO₂e. FY2024 Scope 1 and 2 include estimated Q4 figures. Scope 3 is estimated throughout. Preserve Sandoz, continuing operations, Abadia Retuerta and revisions in the review. The [share overview](https://www.novartis.com/investors/share-data-and-analysis/share-overview) distinguishes the Swiss ordinary from the US ADR. [Terms, section 3](https://www.novartis.com/terms-use) informed the private research copy. No release-day byte identity is assumed.

## Prices and FX

The [December evidence index](../data/acquisition/winter-evidence.json) identifies the above two industrial bundles, the secondary list, and **each of 21 additional filing-based closes** by ISIN, exact date, unit, URL, locator and retrieval time. CSV, original and review hashes are included where retained. Financial dates span 26 January 2022 to 31 December 2025. All 31 closes are positive and distinct within their lines. Seven are EUR, eight CHF, one DKK and fifteen GBX. No adjustment series, dividends or missing sessions were invented.

- Four [Shell](https://www.sec.gov/Archives/edgar/data/1306965/000130696523000007/shel-20221231.htm) final-session sterling quotations were multiplied by 100 for GBX. Its four filings identify the last London sessions on 30 December 2022, 29 December 2023, 31 December 2024 and 31 December 2025.
- Four AstraZeneca ordinary end-of-year closes in pence use the same London dates. The [2024 table, p. 231](https://www.sec.gov/Archives/edgar/data/901832/000110465925014732/tm251208d3_ex99-1.pdf#page=231) and [2025 20-F](https://www.sec.gov/Archives/edgar/data/901832/000110465926019130/azn-20251231x20f.htm) agree for 2023 and 2024. The study treats the reported year-end quotes as those market endpoints. It makes no claim to a full exchange calendar.
- Eight Novartis CHF and five post-Haleon GSK closes come from explicitly dated share and remuneration notes. GBP amounts were converted to GBX. Conflicting GSK notes for 17 February 2025, middle-market quotations, award averages, depositary receipts and ambiguous session labels were excluded. No Sandoz continuity adjustment was made.
- The [ECB bundle](../data/real/ecb_2020_2025/manifest.json), acquired 3 November 2026, retains 1,538 EUR reference observations each for CHF, DKK, GBP, NOK and SEK from 2 January 2020 through 31 December 2025. Source [European Central Bank](https://www.ecb.europa.eu/stats/eurofxref/eurofxref-hist.xml). Selection and reshaping preserve the published values. No automatic FX conversion or forward fill.

## Membership and selection bias

The 13 exact ISINs were cross-checked against the components table dated 30 October 2026 by [Wikipedia contributors, revision 1388023549](https://en.wikipedia.org/w/index.php?title=STOXX_Europe_600&oldid=1388023549). The selected identifiers, index label and date were reformatted for a private secondary check under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Third-party rights remain separate. Research sectors reflect issuer activities and original classifications. The older Siemens observation is dated 30 September 2026. Total **14 observations on two dates**, all after the study. No contemporaneous membership, weights or complete quarterly review history was obtained. A later fixed cohort selects survivors and accessible reporters. Neither reference feeds historical allocation.

During discovery, a few STOXX site pages were retrieved programmatically before reviewing the [conditions of use, sections 3.1–3.5](https://stoxx.com/legal/stoxx-conditions-of-use/). Retrieval stopped and those temporary copies were removed. No new STOXX-hosted dataset was imported. The older local pilot was preserved. Reconfirm retention rights before further use of legacy files.

## Other providers and exclusions

| Reviewed route | Decision |
|---|---|
| [EUROFIDAI](https://www.eurofidai.org/daily-database), [LSEG](https://www.lseg.com/en/data-catalogue/equities/pricing/equities-ordinary-shares-eod-historical-data), [Euronext NextHistory](https://www.euronext.com/en/products-services/nexthistory) | Potential historical and adjustment sources. No entitled extract or demonstrated permission to retain the required lines. [Exchange website terms](https://www.euronext.com/en/terms-use) require separate review. |
| [University finance resources](https://www.uni.lu/llc-en/subject-guides/finance/) and Bloomberg | No confirmed permission for terminal export, PostgreSQL retention or sharing derived research. |
| [EODHD](https://eodhd.com/lp/historical-eod-api), [Alpha Vantage](https://www.alphavantage.co/terms_of_service/) | No API key, confirmed multi-year access and project usage permission. A short free history would not cover 2022–25 plus estimation dates. |
| [Yahoo](https://legal.yahoo.com/us/en/yahoo/terms/otos/index.html), [Stooq](https://stooq.com/t/) | Terms or access could not be verified reliably. No workaround or import. |
| [EEA Industrial Emissions Portal](https://industry.eea.europa.eu/industrial-emissions) | Facility releases cannot substitute for consolidated issuer inventories. |
| [Repsol](https://www.repsol.com/en/footer/legal-notice/index.cshtml), [Schneider](https://www.se.com/ww/en/about-us/legal/terms-of-use/), ABB, Airbus, Atlas Copco, Volvo, Rolls-Royce, Sanofi, Roche | Unresolved reuse, insufficient verified tables or uncertain security continuity. See the [issuer review](disclosure-acquisition.md). No imported rows. |

## Reproduce or extend

The public record supplies citations and fingerprints. Private originals and transcriptions stay under ignored `data/private/`. Source interpretations here describe the local checks. They grant no broader licence. With authorized original bundles in place, run the [public setup](../README.md) first, then execute from the root. The CLI validates the manifest, originals and CSV, applies a transaction per file and skips exact duplicates. Stop on any conflict.

```sh
for bundle in siemens_pilot_v1 novartis_pilot_v1 industry_winter_v1 rentokil_winter_v1 edgar_winter_v1 sec_closes_v1 sandvik_winter_v1 universe_check_v1; do
  for kind in companies prices emissions memberships; do
    file="private/$bundle/$kind.csv"
    test -f "data/$file" || continue
    docker compose exec -T backend python -m app.services.ingest "$kind" "/data/$file" \
      --manifest "/data/private/$bundle/manifest.json" --real || exit 1
  done
done
docker compose exec -T backend python -m app.services.quality
```

Confirm all eight private manifests are present. Compare counts and source digests with this audit, then run the [real configuration](../research/README.md). Missing bundles prevent full replication. For new evidence, create a new source version and follow the [CSV and manifest specification](manual-data-import.md). `scripts/extract_disclosures.py` produces review candidates only. Inspect the original columns, basis, vintage and footnotes before transcribing.

1. Ask the library or provider to document permitted instruments, export mechanism, storage, retention period, supervisor access and publication of aggregates. Record the decision privately. Do not send credentials or licensed files through Git.
2. On an entitled terminal resolve each ISIN to its primary ordinary line and save the security identifier, venue, quote unit and source. In the Excel historical data wizard select daily trading sessions from the last 2021 baseline through 31 December 2025. Include earlier training dates as required. Disable carry-forward and calendar-day padding.
3. Use field help to confirm `PX_LAST`, export the raw close, then obtain a consistently adjusted series with split, capital-change, ordinary and special cash-dividend settings explicitly recorded. Obtain the actual calendar, distributions, corporate actions, source vintage and adjustment history. Leave adjusted close blank if reinvestment or continuity cannot be established. Retain the untouched export where permitted.
4. Match the company master unit. London lines here are GBX, so multiply GBP by 100 only when the export explicitly uses pounds. For base-currency research separately divide pence by 100 before applying exact-date GBP per EUR. Never join predecessor ISINs without documented continuity. Review duplicate dates, gaps, nonpositive quotes and unexplained jumps before import.
5. Obtain membership entries and exits including delistings, classification and security changes with publication and effective dates. Acquire releases predating each decision, including pre-2022 disclosures if required. Review inventory boundaries, look-ahead, common currency and calendar alignment independently before enabling the [annual](statistical-methodology.md), [portfolio](portfolio-optimization.md) or [historical](historical-evaluation.md) reviews.
