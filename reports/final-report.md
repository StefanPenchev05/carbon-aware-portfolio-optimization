# Carbon-Aware Portfolio Optimization and Financial Analytics Platform

**Stefan Penchev** · Bachelor Semester Project · University of Luxembourg · Winter 2026/2027

[Final report (PDF)](final-report.pdf) · [LaTeX source](final-report.tex) · [Bibliography](references.bib) · [Figures](figures/) · [Build and validation](../docs/report-validation.md)

The 17-page paper uses the [22 December 2026 dataset](../docs/data-expansion-2026-12-22.md). Section 8 on pages 7–9 reports coverage across 151 companies, 77 matched comparisons of Scope 2 methods and 716 changes in local year-end closing prices. The 2022–2025 analysis yields no eligible annual return–emissions pairs or real portfolio performance estimates.

- **Appendix A** presents the synthetic validation experiments.
- **Appendix B** describes how to reproduce the corporate and synthetic results.
- **Appendix C** shows the running application with the data mode identified for each screen.
- **Appendix D** lists all 151 companies, their price coverage and the publication status of inventories for fiscal years 2020–2025.

The [report data script](../scripts/build_report_data.py) regenerates the corporate tables, charts and issuer register from authorized private inputs. The PDF builds from the included assets without those inputs.
