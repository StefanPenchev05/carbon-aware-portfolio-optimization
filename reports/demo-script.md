# Three-minute live demonstration

Follow the [public setup](../README.md) before the session. Open the [workspace](http://127.0.0.1:5173/). Verify that the API is healthy and run both synthetic comparisons once. Keep the [screenshots](figures/ui/) and [results tables](../docs/final-research-status.md) available offline. Use the public database when sharing the screen unless the audience has permission to see private sources.

**0:00–0:25 · Overview and Data Quality**

Show the real-data default and choose a currency on the ECB chart. A public installation has no real companies. With permission, show the private aggregate coverage, the January cutoffs and the year-end changes in Data Quality. Explain why an endpoint change cannot supply a daily volatility or a total return.

**0:25–0:45 · Company Explorer**

Select the synthetic CSV dataset and search for `SEN`. Narrow the date range. Show an absent scope and explain why it remains blank. The CSV examples demonstrate the importer. The model pages use their own generated histories.

**0:45–1:10 · Statistical Analysis**

Show the real insufficiency message. Switch to synthetic and inspect the 2024 scatterplot. Eight fictional companies contribute one point each. Pearson is 0.6575 and Spearman is 0.5714. No sector has five observations. Select Scope 3 to show the unavailable result.

**1:10–2:00 · Portfolio Optimization**

Select synthetic. Leave the cap at 0.25, the sleeves at 0.5 each, γ at 3 and λ at 0.1. Choose **Compare portfolios and sensitivity**. Show signed positions, solver status and the curve. The long-book score falls from 0.4192 to 0.3044. Compare the fitted estimates and emphasize the proxy's limits. Change the sector to demonstrate that old results clear.

**2:00–3:00 · Historical Evaluation**

Select synthetic and choose **Run walk-forward comparison**. This experiment uses a different generated history. Open a rebalance and compare the training end with the decision date. Switch to Drawdown. Over 24 periods both strategies lose capital, about 2.76% and 1.32%. The latter has slightly higher annualized volatility. Closing execution is idealized and costs are zero. End with the missing adjusted histories and dated eligibility evidence that block real evaluation.
