// Run against the local demo with the synthetic CSVs and public ECB snapshot.
// This test never writes observations or persists browser content.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const address = process.env.BSP_URL ?? "http://127.0.0.1:5173/";
const browser = await chromium.launch({
  channel: process.env.BSP_CHROME_CHANNEL,
});
const jsErrors = [];
const routes = [
  "overview",
  "explorer",
  "analysis",
  "portfolio",
  "evaluation",
  "quality",
];
const checks = {
  overview: ".rates .chart svg",
  explorer: ".workspace .group",
  analysis: ".statuses",
  portfolio: ".portfolio-results .tag",
  evaluation: ".portfolio-results .tag",
  quality: "main table",
};
async function workflow(width) {
  const mobile = width < 600;
  const context = await browser.newContext({
    viewport: { width, height: 886 },
    reducedMotion: mobile ? "reduce" : "no-preference",
  });
  const page = await context.newPage();
  page.on("pageerror", (error) => jsErrors.push(error.message));
  const button = (name) => page.getByRole("button", { name, exact: true });
  const dataset = page.locator(".dataset select");
  const check = async (name) => {
    const info = await page.evaluate(() => ({
      width: document.documentElement.scrollWidth,
      unlabeled: [...document.querySelectorAll("input,select")].filter(
        (i) => !i.labels?.length && !i.hasAttribute("aria-label"),
      ).length,
      inconsistentTables: [...document.querySelectorAll("table")].filter((t) =>
        [...t.rows].some((row) => row.cells.length !== t.rows[0].cells.length),
      ).length,
    }));
    assert.deepEqual(
      info,
      { width, unlabeled: 0, inconsistentTables: 0 },
      name,
    );
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    assert.deepEqual(
      violations.map((v) => [
        v.id,
        v.nodes.map((n) => [n.target, n.failureSummary]),
      ]),
      [],
      name,
    );
    console.log(width, name, "passed");
  };
  await page.goto(address);
  for (const path of routes) {
    if (mobile) await button("Open research pages").click();
    const link = page.locator('nav a[href="#' + path + '"]:visible');
    await link.focus();
    await page.keyboard.press("Enter");
    await page.waitForURL(address + "#" + path);
    await page.locator(checks[path]).first().waitFor();
    if (path === "overview") await page.locator(".check").first().waitFor();
    await check(path);
    if (path === "overview") {
      await page.getByLabel("Quote currency").selectOption("GBP");
      await button("1Y").click();
      await page.getByText("GBP per EUR", { exact: false }).first().waitFor();
      await button("Use dark theme").click();
      await check("dark overview");
      await button("Use light theme").click();
      await button("Eligibility checks").click();
      await button("Close explanation").waitFor();
      await page.keyboard.press("Escape");
      // Wait for Radix to restore focus before moving to the next link.
      await page
        .locator('button[aria-label="Eligibility checks"]:focus')
        .waitFor();
      continue;
    }
    await dataset.selectOption("synthetic");
    if (path === "explorer") {
      await page.getByLabel("Search companies").fill("SEN");
      await page.getByText("Price observations").waitFor();
      await page.getByLabel("From", { exact: true }).fill("2035-01-02");
      await page.getByText("No observations in this date range.").waitFor();
      await button("Reset dates").click();
      await page.locator(".chart svg").first().waitFor();
      await check("synthetic explorer");
      await page.getByLabel("Search companies").fill("NOMATCH999");
      await page.getByText(/No companies match/).waitFor();
    } else if (path === "analysis") {
      await page.getByText("Pearson r").waitFor();
      await check("synthetic cross-section");
      // In reduced motion, static SVG translations must still place each mark.
      const marks = await page
        .locator(".recharts-scatter-symbol path")
        .evaluateAll((nodes) =>
          nodes.map((node) => node.getBoundingClientRect().x),
        );
      assert.equal(new Set(marks).size, 8);
      await page.getByLabel("Carbon scope").selectOption("scope3");
      await page.getByText("Valid pairs", { exact: true }).waitFor();
      assert.equal(await page.getByText("Pearson r").count(), 0);
    } else if (path === "quality") {
      await page.getByText("Sector coverage", { exact: true }).waitFor();
      await check("synthetic import quality");
    } else {
      await page.locator("button.run-portfolio").click();
      await page
        .locator(".portfolio-results .analysis-chart svg")
        .first()
        .waitFor({ timeout: 90000 });
      await check("synthetic " + path);
      if (path === "evaluation") {
        await button("Drawdown").click();
        await page.getByText("Drawdown from peak").waitFor();
        await page.getByLabel("Rebalance date").selectOption({ index: 2 });
        await page.getByText(/Exits, exclusions/).click();
        await check("rebalance audit");
      } else {
        await page.getByText(/Asset universe/).click();
        await page.getByLabel("Sector selection").selectOption("Energy");
        await page.getByLabel("Candidate selection").selectOption("manual");
        await page.getByLabel("Long allocation").fill("0.6");
        await page.getByLabel("Short allocation").fill("0.4");
        await page.getByText("20.0%", { exact: true }).waitFor();
        assert.equal(
          await page.getByText("Traditional vs carbon-aware").count(),
          0,
        );
      }
    }
  }
  await context.close();
}
try {
  for (const width of [1340, 390]) await workflow(width);
  const page = await browser.newPage();
  const matcher = "**/api/data/quality?**";
  let failRequest;
  const blocked = new Promise((resolve) => {
    failRequest = resolve;
  });
  await page.route(matcher, async (route) => {
    await blocked;
    await route.fulfill({ status: 503, body: "Unavailable" });
  });
  await page.goto(address);
  await page.getByText("Loading dataset coverage…").waitFor();
  failRequest();
  await page.getByRole("alert").waitFor();
  await page.unroute(matcher);
  await page.getByRole("button", { name: "Retry", exact: true }).click();
  await page.getByText("Sector coverage", { exact: true }).waitFor();
  assert.deepEqual(jsErrors, []);
  console.log("Retry workflow passed");
} finally {
  await browser.close();
}
