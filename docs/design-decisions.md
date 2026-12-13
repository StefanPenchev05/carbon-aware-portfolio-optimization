# Research workspace design decision

13 December 2026 · React and TypeScript

## Starting point

Before implementation, the four existing screens were captured at 1350 × 840 and 390 × 840. The mobile tab row cut off Evaluation until the user scrolled sideways. On desktop the company classification and full import notes pushed the first observation below the fold. A single company list mixed synthetic CSV fixtures and real companies. The price line joined widely separated closes, and the controls for setting a short allocation did not show the implied net exposure. Model help relied on mouse hover. No screen summarized all research eligibility checks.

## Choice

Use [Radix Primitives](https://www.radix-ui.com/primitives/docs/overview/introduction) for a modal navigation drawer and keyboard-operable methodology popovers. Keep native fields, disclosure controls and tables. Preserve Recharts, React state, typed API services and the existing model components. The project already owned these controls, making incremental adoption practical.

We considered [shadcn/ui](https://ui.shadcn.com/docs) for source-owned components, [Mantine](https://mantine.dev/) for its broad set of form components, and [Material UI](https://mui.com/material-ui/getting-started/) for a ready-made visual system. Only two new interaction primitives required a library. A larger control migration would increase regression risk without adding research capability. Lucide supplies icons.

The [IBM Carbon table guidance](https://carbondesignsystem.com/components/data-table/usage/) informed the spacing, aligned numeric columns and progressive disclosure of details. [TradingView's analysis features](https://www.tradingview.com/features/) motivated keeping period controls close to the chart and identifiers close to company data. The layout and palette are original.

## Visual and interaction rules

- A light reading surface supports side-by-side comparisons and report captures. A persistent dark theme is available for prolonged screen use. Ink `#13222c`, paper `#ffffff`, navigation `#102329`, action green `#066955`, traditional blue `#416fc6` and carbon-aware green `#00816a` form the light palette. Text, symbols and legends accompany status colors.
- System type uses tabular figures, a 0.875rem body, 1.075rem section headings and fluid 1.66–2.22rem page titles. Negative tracking applies principally to titles. Fields use roughly 0.5rem radii, panels 0.875rem, and the usual inter-panel gap is 1.125rem. Borders and a shallow shadow separate sheets. Popovers cast a stronger shadow.
- A persistent navigation rail gives all six routes a stable position. Hash links support history navigation and deep links. The rail becomes a focus-managed drawer at 68rem. Multi-column workflows stack at 53rem. Below 36rem the breadcrumb and company filters compact. Tables retain their column structure in focusable scroll regions. Research inputs and observation notes remain accessible by keyboard.
- Short press feedback applies to controls. Continuous model or chart animation would obscure comparisons. Reduced motion removes press scaling while retaining SVG coordinates. High contrast and reduced transparency use solid toolbar surfaces.
- Each research screen starts with real inputs. Selecting a synthetic demonstration explicitly changes the dataset for that screen. Explorer and quality use imported CSV examples, statistics and evaluation use the history generator, and portfolio fitting uses a separate generator. Data quality counts and annual inference thresholds answer different questions.
- Data requests show loading status. Retry actions, empty text, unavailable cells and readiness reasons distinguish failures from valid zero counts. Missing adjusted prices stay missing. Sparse prices are shown as dated points. Return changes in the portfolio comparison use percentage points. The historical drawdown chart plots the signed distance from the running equity peak, while the table reports the maximum loss magnitude.

See [browser validation](browser-validation.md) and [report screenshots](../reports/figures/ui/).
