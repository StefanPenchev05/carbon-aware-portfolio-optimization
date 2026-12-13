# Browser validation

13 December 2026 · Local React/Vite workspace, FastAPI and PostgreSQL

## Reproduce the checks

Use the [setup instructions](../README.md) to start the API and import the three public synthetic CSVs and the public ECB reference bundle. No private corporate data is needed to exercise the synthetic workflows. From `frontend/`, run `npm ci`, then `npm run dev`. In a second terminal in that folder run either of the following options.

```sh
# Use a locally installed Google Chrome, as in this review
BSP_CHROME_CHANNEL=chrome npm run test:browser

# Or use Playwright's own Chromium
npx playwright install chromium
npm run test:browser
```

Set `BSP_URL` to a different local Vite origin with a trailing slash if needed. The [browser regression](../frontend/tests/workspace.mjs) reads the API, runs synthetic comparisons and intercepts one request inside the test browser to simulate a temporary 503 response. It saves no observations or browser screenshots. The real readiness state depends on the local import and review files.

## Review and fixes

- Captured four original pages at 1350 × 840 and 390 × 840 before the redesign. The original mobile navigation obscured links. The original explorer mixed sources and the header occupied a substantial share of the first screen. Before captures remained local.
- Inspected all six revised pages at 1340 × 886 and 390 × 886. The measured page width equaled the viewport width. Wider tables use independently scrollable regions. Inspected selected dark-theme screens, the 1Y GBP reference chart, company search and filter resets, sparse price and emission plots, sector results, signed allocations, the sensitivity curve, cumulative performance, drawdown and rebalance details.
- Verified keyboard activation of navigation, Escape dismissal of help, the mobile menu, labeled fields, unavailable observations, real-data blockers, loading, failure and retry. The static model comparison and walk-forward comparison were executed on their distinct synthetic fixtures. A sector or exposure change cleared stale results.
- Initial accessibility scans found a missing region role on the FX chart and keyboard-inaccessible scrolling regions. A later scan exposed a transient contrast problem when the run button changed state. Added a chart role and focusable scroll regions, and removed the background transition. Additional reduced-motion checks at 320, 390, 768 and 1024 CSS pixels revealed that resetting every transform could move SVG marks to the origin. Restricting that reset to pressed controls preserved all eight distinct horizontal positions. The browser test checks this directly.
- Both an isolated public PostgreSQL deployment and the private cohort passed the workflows. The latter also showed the sector availability table and all six year-end changes at both widths. The final browser regression passed 13 states per viewport plus the loading and retry scenario. No uncaught JavaScript errors, unlabeled input/select elements, inconsistent table column counts, page overflow or automated axe violations were detected in those states under the WCAG 2.0 and 2.1 A/AA tag filters. Browser emulation and automated checks do not establish accessibility conformance, physical device compatibility or human usability.
- The [six paper screenshots](../reports/figures/ui/) were captured directly from the live browser with a 1280 CSS pixel desktop width and 2× pixel density. The overview includes aggregate real counts and an ECB reference series. Other captures show synthetic CSV imports or model demonstrations to avoid publishing private source observations.

## Frontend checks

The original 12 tests in five files passed in a fresh copy. The revised suite passes 21 tests in six files. TypeScript, Vite production bundling, Prettier and npm audit passed. The largest emitted JavaScript bundle is Recharts at 442.19 kB before compression. The original single entry bundle was 698.70 kB. Splitting routes changes loading order and does not imply a corresponding reduction in total transferred code.
