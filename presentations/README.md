# Carbon-Aware Portfolio Optimization and Financial Analytics Platform

**University of Luxembourg · Bachelor in Computer Science · Winter semester 2026/2027**

Stefan Penchev · Supervisor Giacomo Di Tollo · Corporate study of 22 December 2026

Use the [editable PowerPoint](BSP_Final_Presentation.pptx) in Presenter View or the [matching PDF](BSP_Final_Presentation.pdf) for projection. The [rehearsal script](speaker-notes.md) is embedded in the PowerPoint. The [supervisor guide](supervisor-questions.md) covers 38 questions.

Keep the [four-page corporate reference](BSP_Corporate_Results.pdf) available for discussion. Pages 1–2 reproduce the five corporate tables and three original vector figures from the [paper](../reports/final-report.pdf). Pages 3–4 show the complete register, including the 57 companies without emissions records.

## Timing

The 1,276 spoken words took 530.2 seconds using the macOS Samantha voice at rate 133. The remaining 69.8 seconds cover pointing, transitions and pauses. The targets add up to 10 minutes. A different speaking pace will change this timing.

| Slide | Subject | Slot | Speech test | End at |
|---:|---|---:|---:|---:|
| 1 | Research question | 40 s | 35.8 s | 0:40 |
| 2 | Cohort and research design | 50 s | 45.3 s | 1:30 |
| 3 | Disclosure dates | 65 s | 60.7 s | 2:35 |
| 4 | Scope 2 comparison | 65 s | 55.2 s | 3:40 |
| 5 | Price changes by sector | 65 s | 56.1 s | 4:45 |
| 6 | Optimization and synthetic fit | 80 s | 70.9 s | 6:05 |
| 7 | Architecture and repeatability | 50 s | 44.9 s | 6:55 |
| 8 | Synthetic walk-forward test | 65 s | 58.7 s | 8:00 |
| 9 | Application | 65 s | 55.1 s | 9:05 |
| 10 | Empirical limits and conclusion | 55 s | 47.5 s | 10:00 |

## Optional live demonstration

Use this route **in place of slide 9's spoken walkthrough**. Prepare the [local app](../README.md) before the session and open the results in advance. A public installation has no private corporate records. Use the actual slide capture for the real overview when those data are unavailable.

| Time | Show | Explain |
|---|---|---|
| 0–15 s | Real Overview and Data Quality | 151 companies, 328 emissions records and 14,208 provisional daily matches. |
| 15–28 s | Company Explorer and Statistical Analysis | Contrast fiscal year and release date. Show the real annual exclusion message. |
| 28–48 s | Portfolio Optimization in synthetic mode | Compare λ = 0 and λ = 0.10. Company 01 falls from 25.00% to 13.24%. Show one negative weight. |
| 48–61 s | Historical Evaluation in synthetic mode | Trace the training cutoff for one trade, then the subsequent drawdown. |
| 61–65 s | Return to slide 10 | Explain why the two strategies cannot yet be compared empirically. |

## Where the numbers come from

| Slides | Source and interpretation |
|---|---|
| 1–2 | [December sources and counts](../docs/data-expansion-2026-12-22.md), paper Table 3 and Appendix D. The 30 October 2026 list is retrospective. The [adapted constituent selection](https://en.wikipedia.org/w/index.php?title=STOXX_Europe_600&oldid=1388023549) credits Wikipedia contributors under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). |
| 3 | Figure 3 and Tables 4–5. The stacked columns use the fiscal year. The table counts firms with Scope 1 and market-based Scope 2 published strictly before the return year. The corporate reference includes all Table 4 columns. |
| 4 | Equation 16, Figure 4 and Table 6. The histogram uses 10-percentage-point bins labelled at their centres. The bars exclude the two ties. The gap uses the location-based total as denominator. The 77 pairs come from 26 firms. |
| 5 | Figure 5 and Table 7. The three plots share a percentage scale and use exchange-specific endpoints from [Paavum v145](https://www.kaggle.com/datasets/paavum/stoxx600/versions/145). The 72 London comparisons are part of the 716. No dividends were added. Vendor adjustments remain unverified. |
| 6 | Equation 9, Figure 7 and Table 8. Five [synthetic fits](../research/outputs/synthetic/reference-2026-11-30/optimization.csv) and [signed weights](../research/outputs/synthetic/reference-2026-11-30/weights.csv) illustrate risk and score sensitivity in the fitted window. |
| 7 | Figure 2 and Appendix B. The [research runner](../scripts/run_research.py) uses the same [services](../backend/app/services/) as the API. Both [December runs](../docs/report-validation.md) verified 16 source manifests and agreed on 27 output hashes. |
| 8 | Figure 8 and Table 9. The [synthetic history](../research/outputs/synthetic/reference-2026-11-30/equity.csv) differs from the training sample on slide 6. The chart starts at zero and plots equity minus one over 521 sessions. The table uses [unrounded results](../research/outputs/synthetic/reference-2026-11-30/evaluation_metrics.csv). |
| 9 | The [real Overview](../reports/figures/ui/overview-151.png) is the paper's Figure 9. The other three captures show the running React application in synthetic mode. |
| 10 | Sections 8.5–10. All 604 candidate company-years received the common exclusion for missing joint review of calendars, adjustments and emissions boundaries. No annual association, real optimized portfolio or corporate backtest was estimated. |

## Editing and reproduction

The PowerPoint has 10 slides, seven native charts with embedded Excel workbooks, six editable tables and four individual screenshots. Text, equations and diagrams are editable. It uses a 16:9 canvas, Georgia and Arial. Each sector chart represents a quartile range with a horizontal series. The repeated endpoints keep all series the same length across PowerPoint and Impress. The median markers use their own series. Editing the embedded workbook will not update the surrounding text automatically.

Run the public checks from the repository root with Python 3.10+, openpyxl and Poppler. Speech timing requires macOS and the Samantha voice.

```sh
python3 presentations/source/validate.py
python3 presentations/source/rehearse.py
```

The [builder](source/build.mjs) reads the [paper tables](../reports/figures/real-tables.tex) and [aggregate chart inputs](source/corporate.json). It verifies the hashes of all five corporate source assets and the reference CSVs it uses. No private company observations are required to rebuild the slides. To recompute the aggregates on a machine with authorized local source files, use the [paper environment](../docs/report-validation.md) and run `python3 presentations/source/corporate.py --check`. Omitting `--check` regenerates the JSON after verifying all five original paper assets.

Regeneration uses Node.js 24, `@oai/artifact-tool` 2.8.194, the Codex presentation utility scripts, LibreOffice and Poppler. Set `RUNTIME_NODE_MODULES` to the Node package directory, `RUNTIME_PYTHON` to the Python executable and `SKILL_DIR` to the directory containing the presentation `container_tools`. For the four-page reference install Tectonic. Run these commands from the repository root.

```sh
mkdir -p output
export W="$(mktemp -d "$PWD/output/bsp-talk.XXXXXX")"
ln -s "$RUNTIME_NODE_MODULES" "$W/node_modules"
cp presentations/source/build.mjs presentations/source/finalize.mjs "$W/"
node "$W/build.mjs"
node "$W/finalize.mjs" release
soffice -env:UserInstallation="file://$W/lo" --headless --convert-to pdf \
  --outdir "$W/release" "$W/release/BSP_Final_Presentation.pptx"
mkdir "$W/handout"
cp presentations/source/BSP_Corporate_Results.tex reports/figures/issuer-index.tex \
  reports/figures/real-* "$W/handout/"
SOURCE_DATE_EPOCH=1797897600 tectonic --untrusted --keep-logs \
  --outdir "$W/release" "$W/handout/BSP_Corporate_Results.tex"
"$RUNTIME_PYTHON" presentations/source/validate.py "$W/release"
```

Review the files in the release directory before replacing the delivered copies. The presentation PDF was exported from the finalized PowerPoint through LibreOffice Impress. All slides and reference pages were rendered for visual inspection. Package and layout checks passed. Microsoft PowerPoint was unavailable for a native editing test.
