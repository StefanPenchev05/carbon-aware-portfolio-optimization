# Carbon-Aware Portfolio Optimization and Financial Analytics Platform

**University of Luxembourg · Bachelor in Computer Science · Winter semester 2026/2027**

Stefan Penchev · Supervisor Giacomo Di Tollo · Research snapshot of 13 December 2026

Use the [PowerPoint](BSP_Final_Presentation.pptx) in Presenter View for the timed script. Keep the [PDF](BSP_Final_Presentation.pdf) available for projection if fonts or application support differ. The [speaker notes](speaker-notes.md) include source pointers and visual cues. The [27 supervisor questions](supervisor-questions.md) include short answers and links to the implementation.

The real study supports disclosure counts and six unadjusted price changes. No real company-year qualified for the correlation analysis. Real portfolio weights and subsequent performance remain unavailable. Every optimizer and backtest example in the talk uses synthetic inputs.

## Rehearsal

Use the end of each slot as the cue to advance. The spoken paragraphs contain 1,326 words. A macOS speech synthesis rehearsal with Samantha at setting 133 took 539.6 seconds in total. The remaining 60.4 seconds allow for pointing, breathing and switching slides. Actual delivery speed will vary.

| Slide | Topic | Slot | Speech test | End at |
|---:|---|---:|---:|---:|
| 1 | Research motivation | 45 s | 39.2 s | 0:45 |
| 2 | Questions and cohort | 50 s | 46.4 s | 1:35 |
| 3 | Disclosure dates | 60 s | 55.7 s | 2:35 |
| 4 | Statistical analysis | 60 s | 55.0 s | 3:35 |
| 5 | Long–short objective | 75 s | 67.3 s | 4:50 |
| 6 | Carbon sensitivity | 60 s | 51.8 s | 5:50 |
| 7 | Software architecture | 65 s | 58.7 s | 6:55 |
| 8 | Walk-forward evaluation | 65 s | 57.7 s | 8:00 |
| 9 | Application demo | 70 s | 61.6 s | 9:10 |
| 10 | Results and limitations | 50 s | 46.1 s | 10:00 |

## Optional 70-second live demo

Use this sequence in place of slide 9’s narration. Start the [public demonstration](../README.md#run-the-public-demonstration) beforehand and select **Synthetic** in each view. Open the four routes in separate tabs and pre-run the historical comparison. Return to the captured panels if the service is slow.

| Seconds | Action | Point to make |
|---|---|---|
| 0–12 | Select a company in `#explorer`. Point to a price or disclosure and its source. | The three CSV companies demonstrate traceability. |
| 12–24 | Open `#analysis`. Show the eight pairs and one sector with insufficient observations. | This separate synthetic history supports a pooled coefficient only. |
| 24–47 | In `#portfolio` set λ to 0.10, keep γ at 3 and choose **Compare portfolios and sensitivity**. Point to company #01 and one negative bar. | The long weight falls from 25.00% to 13.24%. Short positions also respond through covariance. |
| 47–64 | In `#evaluation` use the result of **Run walk-forward comparison**. Toggle **Drawdown** and show a decision and its training end. | Training ends before trading. The two paths use identical holding windows. |
| 64–70 | Return to slide 10. | The simulation validates the comparison method. The real financial question remains open. |

## Where the numbers come from

The original Winter BSP declaration defines the project scope. The [academic report](../reports/final-report.pdf) and the implementation at `d92b3f0` provide the methods and evidence. The declaration and underlying corporate files are excluded from this package.

| Slides | Source and interpretation |
|---|---|
| 1–3 | [Evidence ledger](../docs/final-data-acquisition.md), [results](../docs/final-research-status.md) and report Tables 3–4. Nine of 13 companies had both scopes available before 1 January 2025. The later index list supports retrospective selection only. The Novartis example refers to the version released on 31 January. |
| 4 | [Company-year pairs](../research/outputs/synthetic/reference-2026-11-30/company_year_pairs.csv) and [correlations](../research/outputs/synthetic/reference-2026-11-30/correlations.csv). The horizontal axis divides tonnes by 1,000. Each point is one synthetic firm. The real-data footer refers to the two London share lines in report Table 5. |
| 5–6 | [Weights](../research/outputs/synthetic/reference-2026-11-30/weights.csv), [five fits](../research/outputs/synthetic/reference-2026-11-30/optimization.csv) and [optimizer](../backend/app/services/portfolio.py). The estimates use 260 aligned returns. Company scores are normalized ranks. The long exposure is a weighted sum without any short offset. |
| 7 | [Architecture](../docs/architecture.md), [service layer](../backend/app/services/) and [research runner](../scripts/run_research.py). PostgreSQL is the project database. |
| 8 | [Daily equity](../research/outputs/synthetic/reference-2026-11-30/equity.csv), [rebalance audit](../research/outputs/synthetic/reference-2026-11-30/rebalances.csv) and [metrics](../research/outputs/synthetic/reference-2026-11-30/evaluation_metrics.csv). Each path starts at zero cumulative return, then shows equity minus one over 521 sessions. Mean target score averages the 24 rebalance scores. |
| 9 | Five genuine browser captures from [React](../frontend/src/components/) running against FastAPI. The temporary capture environment used SQLite with the three public example CSVs for Explorer. The other views used their synthetic generators. No corporate observations appear in the captures. |
| 10 | [Validation](../docs/final-validation.md) and [research status](../docs/final-research-status.md). The backend and frontend suites passed 183 and 21 tests respectively. All eight public synthetic CSVs matched the rerun byte for byte. |

## Editing and reproduction

The PowerPoint contains four editable charts, each with a local Excel data snapshot, four editable tables, editable text and vector shapes, plus five separate PNG panels. The equations use editable Unicode text. The 16:9 layout uses Georgia and Arial. The chart data are snapshots of the public CSVs, rounded to 14 significant digits for spreadsheet compatibility. Editing a workbook does not automatically regenerate the surrounding tables or notes.

**Check the supplied files.** Run from the repository root with Python 3.10 or later, `openpyxl` and Poppler’s `pdftotext`. Speech timing additionally uses the macOS `say` and `afinfo` commands.

```sh
python3 presentations/source/validate.py
python3 presentations/source/rehearse.py
```

The validator checks public reference hashes, recomputes both correlations, the long-book scores and key historical metrics, and compares all chart data with the embedded workbooks. It checks every slide’s text against the PDF, every notes page against the script and every captured PNG against the original. The [research instructions](../research/README.md) cover the underlying synthetic experiment.

**Regenerate the deck.** The source uses Node.js 24 and `@oai/artifact-tool` 2.8.194. The finalizer also needs the Codex presentations skill’s `container_tools`, its Python runtime and LibreOffice. In that runtime set `RUNTIME_NODE_MODULES` to the directory containing the Node packages, `RUNTIME_PYTHON` to the Python executable and `SKILL_DIR` to the presentations skill root. Put Node, Python, LibreOffice and Poppler on the command path. These authoring tools are unnecessary for editing the delivered deck in PowerPoint.

```sh
mkdir -p output
export W="$(mktemp -d "$PWD/output/bsp-talk.XXXXXX")"
ln -s "$RUNTIME_NODE_MODULES" "$W/node_modules"
cp presentations/source/build.mjs presentations/source/finalize.mjs "$W/"
node "$W/build.mjs"
node "$W/finalize.mjs" release
soffice -env:UserInstallation="file://$W/lo" --headless --convert-to pdf \
  --outdir "$W/release" "$W/release/BSP_Final_Presentation.pptx"
"$RUNTIME_PYTHON" presentations/source/validate.py "$W/release"
```

The builder reads the public reference directory, the five source images and the notes. It writes into the temporary build directory. Inspect the new files there before replacing the delivered pair.

**Rendering check.** The PDF was exported directly from the finalized PowerPoint through LibreOffice Impress. All ten pages were rendered and visually inspected. The package, geometry, chart-workbook and overflow checks passed. Microsoft PowerPoint was unavailable for a native viewing or editing test.
