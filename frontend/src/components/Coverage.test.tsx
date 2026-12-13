// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Overview, Quality } from "./Coverage";
vi.mock("recharts", async () => ({
  ...(await vi.importActual("recharts")),
  ResponsiveContainer: () => null,
}));
const fixture = {
  company_count: 0,
  companies_by_sector: { Energy: 0 },
  companies_with_prices: 0,
  companies_with_emissions: 0,
  price_observations: 0,
  emission_observations: 0,
  scope_status_counts: {},
  reporting_years: [],
  usable_matched_observations: 0,
  missing_publication_dates: 0,
  rejected_import_attempts: 0,
  rejected_import_rows: 0,
  fx_observations: 2,
  fx_currency_distribution: { CHF: 2 },
  fx_start: "2022-01-03",
  fx_end: "2025-01-02",
  notes: [],
  companies: [],
};
const fetchMock = vi.fn(async (path: string) => ({
  ok: true,
  status: 200,
  json: async () => {
    if (path.includes("/quality")) return fixture;
    if (path.includes("/companies")) return [];
    if (path.includes("/data/fx"))
      return [
        { date: "2022-01-03", rate: 0.99 },
        { date: "2025-01-02", rate: 1.04 },
      ];
    if (path.includes("/analysis/readiness"))
      return {
        correlation: { valid_pairs: 0, coefficient_pearson: null },
        blockers: [],
      };
    if (path.includes("/portfolio/readiness"))
      return {
        status: "insufficient",
        eligible_count: 0,
        aligned_observations: 0,
        blockers: [],
      };
    if (path.includes("/backtest/readiness"))
      return { status: "insufficient", scheduled_periods: 0, blockers: [] };
    throw new Error("Unexpected request");
  },
}));
beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});
it("renders an empty corporate inventory alongside independently available ECB rates", async () => {
  render(<Overview />);
  expect(await screen.findByText("2 quotes")).toBeTruthy();
  expect(await screen.findByText(/0 eligible annual pairs/)).toBeTruthy();
  expect(screen.getByText("1.0400")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "1Y" }));
  expect(screen.getByText("1 quote")).toBeTruthy();
  expect(fetchMock.mock.calls.some(([url]) => url.includes("mode=panel"))).toBe(
    true,
  );
});
it("retries failed inventory requests and separates synthetic CSV quality from real readiness", async () => {
  fetchMock.mockRejectedValueOnce(new Error("Offline"));
  render(<Quality />);
  expect((await screen.findByRole("alert")).textContent).toContain("Offline");
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  await screen.findByText("Research readiness");
  fireEvent.change(screen.getByLabelText("Quality dataset"), {
    target: { value: "synthetic" },
  });
  await screen.findByText("Sector coverage");
  expect(screen.queryByText("Research readiness")).toBeNull();
  expect(
    fetchMock.mock.calls.some(([url]) =>
      url.includes("quality?synthetic=true"),
    ),
  ).toBe(true);
});
it("keeps descriptive price changes and earlier disclosures out of the CSV demo", async () => {
  vi.stubGlobal("fetch", async (path: string) => {
    if (path.includes("quality?synthetic=false"))
      return { ok: true, json: async () => ({ ...fixture, company_count: 2 }) };
    if (path.endsWith("coverage-study"))
      return {
        ok: true,
        json: async () => ({
          issuer_years: 3,
          prior_disclosures: [
            { sector: "Energy", year: 2024, companies: 2, both_market: 1 },
          ],
          price_changes: [
            {
              company: "Test line",
              isin: "Test",
              currency: "GBX",
              start: "2023-12-29",
              end: "2024-12-31",
              simple_price_change: -0.125,
              log_price_change: Math.log(0.875),
            },
          ],
        }),
      };
    return fetchMock(path);
  });
  render(<Quality />);
  expect(await screen.findByText("-12.500%")).toBeTruthy();
  expect(screen.getByText("1 / 2")).toBeTruthy();
  expect(screen.getByText("-0.13353")).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Quality dataset"), {
    target: { value: "synthetic" },
  });
  await screen.findByText("Sector coverage");
  expect(screen.queryByText("Year-end price changes")).toBeNull();
});
