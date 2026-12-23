# Report sources and validation

The [editable paper](../reports/final-report.tex) is the source of the [PDF](../reports/final-report.pdf). It uses a [BibTeX database](../reports/references.bib), two [TikZ diagrams](../reports/figures/), three corporate charts, three synthetic plots and six [browser captures](../reports/figures/ui/). The paper uses the [22 December 2026 cohort](data-expansion-2026-12-22.md) and its research configuration.

## Reference review

* The 13-page `BSP_Summer.pdf` in the local Downloads folder supplied the visual reference. The review covered the title and academic affiliation, A4 columns, section hierarchy, captions, architecture illustration, embedded application views, limitations and numbered bibliography. The current report uses its own text, figures and subject matter.
* The four-page `BSP_Winter_Semester_2026_Declaration-2.pdf` specified the title, programme, semester, advisor and project scope. Objectives 1–4 map to Sections 3–4 and 8, objectives 5–7 to Sections 5–6 and 8, and objective 8 to Section 7 and Appendix C. The evaluation and documentation phase also informs Sections 6, 8–10 and the validation appendices.
* The local Downloads and project copies of the previous nine-page `final-report.pdf` were identical before regeneration. Their SHA-256 was `d4f94a3839309a96f1adfe410a6e1bef1b73094fd14ba508d798c1345fed783c`. The 30 November report was read alongside the calculation services and exported tables. Its data counts and unavailable-declaration note are superseded.

## Programme and use of AI tools

The [University’s 2026/27 programme annex, p. 75](https://www.uni.lu/wp-content/uploads/sites/11/2026/02/09090903/Annexe-2026-27-au-reglement-des-etudes-%E2%80%93-programmes-de-bachelor_web.pdf#page=75) lists BICS-128 as the fifth-semester project. Public [BiCS programme information](https://www.uni.lu/fstm-en/study-programs/bachelor-in-computer-science/programme/) shows BSP assessment examples with secondary-language summaries. The German summary follows the language choice of the Summer report.

The [University’s AI guidance, pp. 3–5](https://www.uni.lu/wp-content/uploads/sites/9/2025/09/22084834/guidelines-use-generative-ai-tools-for-learning-and-teaching-2025-09.pdf#page=3) calls for transparent documentation of tools, purpose and revisions. It identifies submitting AI-generated text as one’s own as unacceptable. The disclosure on page 10 records how OpenAI Codex contributed to the text, German summary, figures, implementation and testing. The research software generated the numerical results.

## Build and inspect

Install [Tectonic](https://tectonic-typesetting.github.io/) on the PATH. The first run downloads TeX resources. A normal build uses only Python’s standard library, Tectonic and the checked-in source assets. Run from the repository root.

```sh
python3 scripts/build_report_pdf.py
```

With the Python research environment from the [README](../README.md), optionally regenerate the three synthetic vector plots directly from the cited public CSVs and fix the PDF creation date to the report date. The script checks each CSV against the completed synthetic [run manifest](../research/outputs/synthetic/reference-2026-11-30/manifest.json) before plotting.

```sh
SOURCE_DATE_EPOCH=1797897600 python scripts/build_report_pdf.py --refresh-plots
```

To audit a cached offline build and render its pages with Poppler, run the following from the root.

```sh
build_dir="$(mktemp -d)"
SOURCE_DATE_EPOCH=1797897600 tectonic --untrusted --only-cached --keep-logs --keep-intermediates --outdir "$build_dir" reports/final-report.tex
pdfinfo "$build_dir/final-report.pdf"
pdftoppm -scale-to 1300 -png "$build_dir/final-report.pdf" "$build_dir/page"
```

The Python wrapper compiles in a temporary directory, checks the final TeX log for unresolved references and citations, missing characters and overflow, then copies the new PDF. Three negative checks used temporary sources with a missing reference, an overwide box and a missing citation. All three builds rejected the defect and left the pre-existing output intact. Tectonic 0.17.0, Python 3.12 and Matplotlib 3.10.8 were used for the publication build. Two builds with a fixed epoch and the same TeX bundle produced identical bytes on the test host. Without an epoch the creation time varies. The pinned project Python dependencies do not lock the external TeX bundle.

## Evidence checks

All 17 A4 pages were rendered for inspection. The final log has no unresolved citations or references, missing characters, overflow or bibliography warnings. The PDF contains 14 numbered figures, nine numbered tables and 29 bibliography entries. Appendix D is a separate register of the 151 companies. The 22 December Overview and Data Quality captures show counts and coverage. The remaining four screenshots use the synthetic datasets identified in Appendix C.

### Corporate tables and figures

The normal build uses the included LaTeX tables and vector graphics. Regenerating them requires the [authorized inputs and audit files](data-expansion-2026-12-22.md), the [December configuration](../research/configs/december-expansion.json) and the corresponding research output. Keep the underlying company reports, individual market observations and API responses in private storage. The [data script](../scripts/build_report_data.py) uses pandas, NumPy and Matplotlib. The publication run used pandas 2.3.3, NumPy 2.5.4 and Matplotlib 3.10.8.

```sh
python scripts/build_report_data.py --check
```

The check regenerates five assets in a temporary directory, verifies the audit file and research output digests and compares the resulting bytes with the included assets. Different fonts or plotting versions can affect PDF bytes. Running the command without `--check` replaces just the five corporate assets. Rebuild the paper after changing them.

| Paper | Evidence and checks |
|---|---|
| Tables 3–4, Figure 3 and Appendix D | `companies.csv` and `reported-scopes.csv` in the December audit. The 151 companies account for 254,792 price records and 328 disclosure records. One issuer and year count once even when both Scope 2 methods appear. The register contains 87 dated and 160 undated issuer-years. |
| Table 5 | The annual availability export agrees with the independent strict pre-January screen on normalized Scope 1 and market-based Scope 2. Across 2022–2025 the counts are 0, 0, 7 and 21. Presence of any adjusted field reduces those counts to 0, 0, 3 and 17. |
| Table 6 and Figure 4 | The two bases share the same source, fiscal year, Scope 1, method, unit and date, including jointly unknown dates. Four CO₂-only issuer-years drop out. Of 77 paired totals, 62 are lower using the market basis, 2 tie and 13 are higher. The relative change uses the location-based total as denominator. The histogram excludes ties and labels their count. |
| Table 7 and Figure 5 | The audit contains 716 same-listing endpoint ratios for 147 firms. All 72 London changes in the configured run match this panel. The fixed sample contains 139 firms. Each firm carries equal weight in its year and group. Quartiles use linear interpolation. |
| Section 8.5 | Both real runs agree on 16 source-manifest hashes and 27 output hashes. All 604 issuer-years lack a reviewed joint specification. The 14,208 provisional daily matches are a coverage measure. No annual coefficient, corporate fit or holding period follows from these counts. |

The approved PDF built twice with the fixed epoch has SHA-256 `d264fe8810b129b5b857d5bee124453e2a84f49cf545c6ed7f8ddbeb0ffae249`.

### Synthetic validation

A direct count of paired target scores in the unrounded [synthetic history](../research/outputs/synthetic/reference-2026-11-30/evaluation.json) gave nine reductions greater than 1e-7 and 15 ties within tolerance for the selected penalty against the baseline. The three plots use each company once in the 2024 cross-section, signed weights for the one-time fit, and 521 subsequent daily returns with initial equity included in the running peak.

### Read-only database cross-checks

With the authorized December bundles loaded, the following queries inspect the issuer inventory, the disclosure cutoff counts and the strict London subset. The private calendar audit covers all venues. The study treats the October 2026 constituent list as retrospective.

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
    SELECT c.isin, p.date,
           count(*) OVER (PARTITION BY c.isin) AS observations,
           p.close / lag(p.close) OVER (PARTITION BY c.isin ORDER BY p.date) - 1 AS change
    FROM stock_prices p
    JOIN companies c ON c.id=p.company_id
    JOIN sources s ON s.id=p.source_id
    WHERE NOT s.synthetic AND c.exchange = 'XLON' AND p.currency = 'GBX'
      AND s.name = 'Paavum STOXX600 v145 | daily prices 2020-2026'
      AND p.date IN ('2022-12-30','2023-12-29','2024-12-31','2025-12-31')
)
SELECT extract(year FROM date) AS year, count(*) AS firms,
       round((100*percentile_cont(0.5) WITHIN GROUP (ORDER BY change))::numeric,2) AS median_percent
FROM closes WHERE observations=4 AND change IS NOT NULL GROUP BY 1 ORDER BY 1;
SQL
```
