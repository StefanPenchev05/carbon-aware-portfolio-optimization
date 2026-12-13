# Report sources and validation

The [editable paper](../reports/final-report.tex) is the source of the [PDF](../reports/final-report.pdf). It uses a [BibTeX database](../reports/references.bib), two [TikZ diagrams](../reports/figures/), three synthetic vector plots and six [browser captures](../reports/figures/ui/). The paper is a working draft. Empirical portfolio results and independently authored submission text remain outstanding.

## Reference review

* The 13-page `BSP_Summer.pdf` in the local Downloads folder supplied the visual reference. The review covered the title and academic affiliation, A4 columns, section hierarchy, captions, architecture illustration, embedded application views, limitations and numbered bibliography. The current report uses its own text, figures and subject matter.
* The four-page `BSP_Winter_Semester_2026_Declaration-2.pdf` specified the title, programme, semester, advisor and project scope. Objectives 1–4 map to Sections 3–4 and 8, objectives 5–7 to Sections 5–6 and 8, and objective 8 to Section 7 and Appendix C. The evaluation and documentation phase also informs Sections 6, 8–10 and the validation appendices.
* The local Downloads and project copies of the previous nine-page `final-report.pdf` were identical before regeneration. Their SHA-256 was `d4f94a3839309a96f1adfe410a6e1bef1b73094fd14ba508d798c1345fed783c`. The 30 November report was read alongside the calculation services and exported tables. Its data counts and unavailable-declaration note are superseded.
* No `Winter_BSP_Academic_Report_Draft.pdf` or `Winter_BSP_LaTeX_Source.zip` was found in the repository, local university documents, Downloads or Desktop. Neither was used. The reference PDFs remain outside the repository.

## University and authorship checks

The [University’s 2026/27 programme annex, p. 75](https://www.uni.lu/wp-content/uploads/sites/11/2026/02/09090903/Annexe-2026-27-au-reglement-des-etudes-%E2%80%93-programmes-de-bachelor_web.pdf#page=75) lists BICS-128 as the fifth-semester project. Public [BiCS programme information](https://www.uni.lu/fstm-en/study-programs/bachelor-in-computer-science/programme/) shows BSP assessment examples with secondary-language summaries. German follows the Summer report’s secondary language and should be confirmed for Winter. The consulted materials did not establish a mandatory Winter template, submission channel, word count or deadline. Current course and advisor instructions still need to be checked.

The [University’s AI guidance, pp. 3–5](https://www.uni.lu/wp-content/uploads/sites/9/2025/09/22084834/guidelines-use-generative-ai-tools-for-learning-and-teaching-2025-09.pdf#page=3) calls for transparent documentation of tools, purpose and revisions. It identifies submitting AI-generated text as one’s own as unacceptable. The report discloses the assistance provided in this pass. Before assessment, the student must follow the course rules, verify the analysis independently, prepare their own submission text and record the actual tools and revisions. No claim is made about independent authorship, course approval or submission readiness.

## Build and inspect

Install [Tectonic](https://tectonic-typesetting.github.io/) on the PATH. The first run downloads TeX resources. A normal build uses only Python’s standard library, Tectonic and the checked-in source assets. Run from the repository root.

```sh
python3 scripts/build_report_pdf.py
```

With the Python research environment from the [README](../README.md), optionally regenerate all three vector plots directly from the cited public CSVs and fix the PDF creation date to the report date. The script checks each CSV against the completed synthetic [run manifest](../research/outputs/synthetic/reference-2026-11-30/manifest.json) before plotting.

```sh
SOURCE_DATE_EPOCH=1797120000 python scripts/build_report_pdf.py --refresh-plots
```

To audit a cached offline build and render its pages with Poppler, run the following from the root.

```sh
build_dir="$(mktemp -d)"
SOURCE_DATE_EPOCH=1797120000 tectonic --untrusted --only-cached --keep-logs --keep-intermediates --outdir "$build_dir" reports/final-report.tex
pdfinfo "$build_dir/final-report.pdf"
pdftoppm -scale-to 1300 -png "$build_dir/final-report.pdf" "$build_dir/page"
```

The Python wrapper compiles in a temporary directory, checks the final TeX log for unresolved references and citations, missing characters and overflow, then copies the new PDF. Three negative checks used temporary sources with a missing reference, an overwide box and a missing citation. All three builds rejected the defect and left the pre-existing output intact. Tectonic 0.17.0, Python 3.12 and Matplotlib 3.10.8 were used for the publication build. Two builds with a fixed epoch and the same TeX bundle produced identical bytes on the test host. Without an epoch the creation time varies. The pinned project Python dependencies do not lock the external TeX bundle.

## Evidence checks

All 13 A4 pages were rendered for visual inspection. A long reproduction path that intruded into the adjacent column was reformatted. The final pass showed no unresolved cross-references, missing characters, overflow or bibliography warnings. The PDF contains 11 numbered figures, seven tables and 23 bibliography entries. The six actual desktop captures show real aggregate coverage and ECB quotes on Overview. The remaining captures use the distinct synthetic datasets described in Appendix C. No source reports or raw private price tables are embedded.

A direct count of paired target scores in the unrounded [synthetic history](../research/outputs/synthetic/reference-2026-11-30/evaluation.json) gave nine reductions greater than 1e-7 and 15 ties within tolerance for the selected penalty against the baseline. The three plots use each company once in the 2024 cross-section, signed weights for the one-time fit, and 521 subsequent daily returns with initial equity included in the running peak.

The corporate coverage and price-only changes in Section 8 were independently cross-checked against the imported PostgreSQL records. With the authorized private bundles loaded, the following read-only queries reproduce the tables without printing original prices or emissions values. They assume the corresponding single reviewed import versions in the paper. New bundles can change the counts. The configured runner additionally verifies source fingerprints and checks the requested year-end sessions before calculating changes. Section 3 links the October secondary reference and excludes both post-period observations from model construction.

```sh
docker compose exec -T db psql -U carbon -d carbon -v ON_ERROR_STOP=1 <<'SQL'
SELECT c.name, c.currency, min(e.year), max(e.year), count(*) AS records,
  count(distinct e.year) filter (where e.scope2_basis='market-based' AND e.scope2 IS NOT NULL) AS market,
  count(distinct e.year) filter (where e.scope2_basis='location-based' AND e.scope2 IS NOT NULL) AS location,
  count(distinct e.year) filter (where e.scope3 is not null) AS scope3,
  min(e.disclosure_date), max(e.disclosure_date)
FROM carbon_emissions e JOIN companies c ON e.company_id=c.id JOIN sources s ON s.id=e.source_id
WHERE NOT s.synthetic GROUP BY c.name,c.sector,c.currency ORDER BY c.sector,c.name;

WITH disclosures AS (
    SELECT c.sector, c.id, e.year, e.disclosure_date,
      (e.scope2_basis = 'market-based'
       AND e.scope1 IS NOT NULL AND e.scope2 IS NOT NULL
       AND e.scope1_status IN ('reported','estimated')
       AND e.scope2_status IN ('reported','estimated')
       AND e.units IN ('kgCO2e','kgCO₂e','tCO2e','tCO₂e','tonnes CO2e','ktCO2e','MtCO2e')) AS has_both
    FROM companies c
    JOIN carbon_emissions e ON e.company_id = c.id
    JOIN sources issuer ON issuer.id = c.source_id
    JOIN sources report ON report.id = e.source_id
    WHERE NOT issuer.synthetic AND NOT report.synthetic
)
SELECT y, count(DISTINCT id) FILTER (WHERE sector='Energy') AS energy,
       count(DISTINCT id) FILTER (WHERE sector='Industrials') AS industrials,
       count(DISTINCT id) FILTER (WHERE sector='Pharmaceuticals') AS pharmaceuticals,
       count(DISTINCT id) AS total
FROM generate_series(2022,2025) years(y)
LEFT JOIN disclosures ON disclosure_date < make_date(y,1,1) AND has_both
GROUP BY y ORDER BY y;

WITH closes AS (
    SELECT c.name, p.date,
           count(*) OVER (PARTITION BY c.isin) AS observations,
           p.close / lag(p.close) OVER (PARTITION BY c.isin ORDER BY p.date) - 1 AS change
    FROM stock_prices p
    JOIN companies c ON c.id=p.company_id
    JOIN sources s ON s.id=p.source_id
    WHERE NOT s.synthetic AND c.isin IN ('GB00BP6MXD84','GB0009895292')
      AND c.exchange = 'XLON' AND p.currency = 'GBX'
      AND s.name = 'EDGAR issuer-reported closing observations 2022-25 v1'
      AND p.date IN ('2022-12-30','2023-12-29','2024-12-31','2025-12-31')
)
SELECT name, date, round((100*change)::numeric,3) AS percent
FROM closes WHERE observations=4 AND change IS NOT NULL ORDER BY name, date;
SQL
```
