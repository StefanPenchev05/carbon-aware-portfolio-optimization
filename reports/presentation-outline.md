# Carbon-aware portfolio optimization · ten-minute presentation

Stefan Penchev · Bachelor in Computer Science · University of Luxembourg · Winter 2026/27

[Editable slides](../presentations/BSP_Final_Presentation.pptx) · [Projection PDF](../presentations/BSP_Final_Presentation.pdf) · [Speaker notes](../presentations/speaker-notes.md) · [Corporate results and register](../presentations/BSP_Corporate_Results.pdf)

| Slide | Time | Argument and visual |
|---|---:|---|
| 1. Research question | 0:40 | Can a long–short portfolio lower its carbon exposure while preserving financial performance? Introduce the 151 companies and the decision date. |
| 2. Research design | 0:50 | Separate association, allocation and subsequent performance. Table 3 shows 254,792 price records and 328 disclosures. The 151 companies were selected retrospectively. |
| 3. Publication dates | 1:05 | Trace the import and explain why only 87 of 247 company-years have release dates. Figure 3 and Tables 4–5 distinguish fiscal year from decision year. Before 2025, 21 firms had the two required scopes. |
| 4. Scope 2 accounting | 1:05 | Equation 16, Figure 4 and Table 6 compare two accounting methods within the same company and year. The median gap is −15.6% across 77 matched pairs. No physical change follows from this comparison. |
| 5. Year-end prices | 1:05 | Use Figure 5 and Table 7 to compare the 2022 and 2025 medians, the same 139 listings every year and the 24 London listings. The 716 observations are changes in local closes. |
| 6. Optimization | 1:20 | Explain signed weights, covariance, a 25% cap, +50% and −50% exposure and the long-weighted carbon rank. In the synthetic fit the score moves from 0.4192 to 0.3044 as λ moves from 0 to 0.10. |
| 7. Software | 0:50 | Trace both entry points into the same calculation layer. Two December runs produced matching hashes for 27 outputs. |
| 8. Walk-forward evaluation | 1:05 | Figure 8 and Table 9 use a separate synthetic history. Training precedes each decision. Both strategies lost money over 521 returns. |
| 9. Application | 1:05 | Compare the real coverage screen with the synthetic controls, weights and subsequent equity paths. The optional [live route](../presentations/README.md#optional-live-demonstration) replaces this explanation. |
| 10. Conclusion | 0:55 | The daily coverage count cannot establish annual eligibility. The 604 candidate company-years lack a joint specification, so the real portfolio comparison remains unresolved. |

The full [paper](final-report.pdf) gives the methodology. The [supervisor questions](../presentations/supervisor-questions.md) include source checks, counterexamples and limitations. The [three-minute walkthrough](demo-script.md) is available separately for an extended session.
