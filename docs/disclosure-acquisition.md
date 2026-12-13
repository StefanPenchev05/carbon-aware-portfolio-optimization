# Issuer disclosure audit · 13 December 2026

This ledger covers two additions to the private research database. See [final acquisition](final-data-acquisition.md) for all sources, equity history and cohort selection. The [machine-readable source index](../data/acquisition/disclosure-sources.json) identifies each report, table, page, publication record, listing reference and bundle digest. Its dates refer to the document vintage actually used.

## Imported evidence

| Private bundle | New issuers | Distinct issuer-years | Rows | Market Scope 2 | Location Scope 2 | Scope 1 only |
|---|---:|---:|---:|---:|---:|---:|
| `edgar_winter_v1` | 8 | 27 | 47 | 23 | 20 | 4 |
| `sandvik_winter_v1` | 1 | 4 | 8 | 4 | 4 | 0 |
| Both additions | 9 | 31 | 55 | 27 | 24 | 4 |

There are 14, 15, 13 and 13 rows in FY2022 through FY2025 respectively. Twenty-four issuer-years report both Scope 2 bases. The Scope 1 values repeated on those rows describe the same inventory. Scope 3 is available on 17 rows representing nine issuer-years and carries estimated status because it relies on modelling. Missing values retain nulls. Counts in this ledger exclude the two original pilots and the other industrial acquisitions.

| Issuer and selected listing | ISIN | Research sector | Fiscal years | Rows | Primary source and boundary |
|---|---|---|---|---:|---|
| [Shell](https://www.londonstockexchange.com/en/quote/equity/SHEL/company-page) · XLON SHEL, GBX | GB00BP6MXD84 | Energy | 2022–25 | 8 | [Form 20-F](https://www.sec.gov/Archives/edgar/data/1306965/000130696525000007/shel-20241231.htm), global gross operational-control rows before credits. No UK subset or energy-sales-only Scope 3. |
| [BP](https://www.londonstockexchange.com/en/quote/equity/BP~/bp) · XLON BP., GBX | GB0007980591 | Energy | 2022–23 | 4 | [SECR table](https://www.sec.gov/Archives/edgar/data/313807/000031380724000008/bp-20231231.htm), global operations including certain contracted activities. The 2023 report revises the 2022 market-based comparative. |
| [TotalEnergies](https://live.euronext.com/en/product/equities/FR0000120271-xpar) · XPAR TTE, EUR | FR0000120271 | Energy | 2022–25 | 6 | [Universal Registration Document](https://www.sec.gov/Archives/edgar/data/879764/000110465926035876/tot-20251231xex15d1.htm), operated perimeter throughout. Market basis only in the two earlier acquisitions. No full Scope 3 inferred from category 11. |
| [Equinor](https://live.euronext.com/en/product/equities/no0010096985-xosl) · XOSL EQNR, NOK | NO0010096985 | Energy | 2022–25 | 8 | [Annual report](https://www.sec.gov/Archives/edgar/data/1140625/000114062526000013/exhibit154equinor2025ann.htm), 100% operational control throughout. The 2025 service-provider perimeter change affects trends. Equity-share figures excluded. |
| [Eni](https://www.eni.com/en-IT/investors/remuneration-policy/share.html) · [Milan](https://live.euronext.com/en/product/equities/IT0003132476-MTAA) ENI, EUR | IT0003132476 | Energy | 2022–25 | 4 | [Full-year results](https://www.sec.gov/Archives/edgar/data/1002242/000117494726000271/form6k-35369_eni.htm), direct GHG only. The 2023 vintage includes co-operated assets, the following release excludes them. Do not interpret that change as operational decarbonisation. |
| [GSK](https://www.londonstockexchange.com/en/quote/equity/GSK/gsk-plc) · XLON GSK, GBX | GB00BN7SWP63 | Pharmaceuticals | 2022–23 | 4 | [Form 20-F](https://www.sec.gov/Archives/edgar/data/1131399/000113139924000007/gsk-20231231.htm), excludes former Consumer Healthcare. Scope 1 is the arithmetic sum of the reported energy and other Scope 1 components. Both originals are preserved in row notes. Current-year Scope 3 was pending. |
| [AstraZeneca](https://www.londonstockexchange.com/en/quote/equity/AZN/astrazeneca-plc) · XLON AZN, GBX | GB0009895292 | Pharmaceuticals | 2022–25 | 8 | [Global GHG table](https://www.sec.gov/Archives/edgar/data/901832/000110465926019130/azn-20251231xex15d1.htm), consolidated group. Changes to biomethane certificates, procurement and product-use methods affect comparison. |
| [Novo Nordisk B](https://www.novonordisk.com/investors/stock-information.html) · XCSE NOVO B, DKK | DK0062498333 | Pharmaceuticals | 2023–25 | 5 | [Annual report](https://www.sec.gov/Archives/edgar/data/353278/000162828024002635/nvo-20231231_d2.htm), group production, labs, offices and cars. FY2022 Scope 1 and 2 comparatives are CO₂ only and excluded. No FY2023 location basis assigned. Later Scope 3 restatements are excluded. |
| [Sandvik](https://www.home.sandvik/en/investors/corporate-governance) · [XSTO SAND, SEK](https://attachment.news.eu.nasdaq.com/a302fa4f47629f3826b2428e1548751ea#page=9) | SE0000667891 | Industrials | 2022–25 | 8 | [Annual reports](https://www.home.sandvik/en/investors/reports-presentations/annual-reports/), group operational control. The [issuer's Scope 2 factors](https://www.annualreport.sandvik/en/2025/sustainability-statement/environmental-information/e1-climate-change.html) cover only CO₂ although tables report CO₂e. Retain the published units and flag the difference before any pooled comparison. |

Issuer activities support the manual research categories. These are selected European share lines. GBP cash and GBX price units are distinct. Do not splice a US depositary receipt, Shell predecessor, pre-Haleon GSK line or the [previous Novo Nordisk B ISIN](https://view.news.eu.nasdaq.com/view?id=b9823fdbabd855d92e2130eaf0fd73599&lang=en&src=omxlink) into a selected line. Group disclosures describe fiscal periods, irrespective of how long a particular identifier traded. Neither bundle asserts continuous index membership or imports a price series.

## Source decisions

The [SEC Webmaster FAQ](https://www.sec.gov/about/webmaster-frequently-asked-questions) explicitly allows access and reuse of EDGAR public filings. The selected values come directly from issuer documents on EDGAR, including attached annual reports. The Shell records therefore have independent filing evidence. No Shell investor-site PDF was republished. Automated HTTP probes returned 403 and were not pursued. The review used accessible indexed original documents through web browsing. Search snippets alone were insufficient for a numerical record. Unavailable filing bodies were left out. Annual filing dates come from SEC accession details. Eni uses the dated results releases in the 6-Ks. Dates do not claim first possible market availability. No annual data were backdated to a previous financial year.

The [Sandvik legal notice](https://www.home.sandvik/en/about-this-site/legal-notice/) permits informational use and restricts commercial reuse and modification. This acquisition interprets local noncommercial study of isolated facts as informational use. No report copies are redistributed. The source index includes hashes of the PDFs read in memory and regulatory publication announcements. PDF pages 146, 152, 144 and 72 were checked against the year headers of the respective FY2022–25 reports. Earlier tables use thousands of tonnes and the 2025 table uses tonnes. Comparatives in subsequent reports differ. Only the current fiscal-year column in each vintage was used. The first two reports cover older Scope 3 inventories, so those cells remain empty.

These local interpretations grant no general publication rights. Obtain separate clearance before distributing any private bundle. Reported denotes issuer-origin components, which may involve estimations. It does not certify full measurement, common boundaries or release-date byte identity. Each basis is stored separately. Rounding can cause a discrepancy between the sum of components and a published total. The public index hashes the reviewed EDGAR transcription and resulting CSVs, not entire SEC filings.

Additional candidates were screened. The [ABB copyright restrictions](https://www.abb.com/global/en/company/provider-information), [Airbus extraction restrictions](https://www.airbus.com/en/terms-of-use) and [Rolls-Royce notice](https://www.rolls-royce.com/site-services/legal-information.aspx) provided no clear authorisation for extracting those sites into a study database. [Sanofi terms](https://www.sanofi.com/en/terms-of-use) permit personal copies but contain a separate copying restriction. No suitable emission table could be verified in the accessible SEC filings, so no Sanofi observations were imported. The [Sustainability Reporting Navigator](https://www.srnav.com/data/) offers a partial open selection with some machine-extracted values unreviewed. It did not supply the required cohort. No facility-level observations or provider-generated proxies were substituted.

## Verification and private replay

The existing importer checked manifest/file hashes, exact company identities and ISIN checksums. Each file ran transactionally. Replays inserted zero and skipped nine company and 55 disclosure records. The API was checked against every imported field, source fingerprint and normalised value, including propagation of nulls. No new eligibility reviews were granted by this acquisition.

Run from the root with both original private bundles available and Compose running.

```sh
for bundle in edgar_winter_v1 sandvik_winter_v1; do
  for kind in companies emissions; do
    docker compose exec -T backend python -m app.services.ingest "$kind" \
      "/data/private/$bundle/$kind.csv" \
      --manifest "/data/private/$bundle/manifest.json" --real || exit 1
  done
done
docker compose exec -T backend python -m app.services.quality
```

For another acquisition, review the [source index](../data/acquisition/disclosure-sources.json), confirm permitted use and record new retrieval times, document fingerprints and checks in a new version following the [manifest workflow](manual-data-import.md). Do not reuse the hashes of a different transcription.
