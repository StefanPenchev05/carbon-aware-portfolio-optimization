// Run from the repository root. See presentations/README.md for dependencies.
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import assert from "node:assert/strict";
import { Presentation, PresentationFile } from "@oai/artifact-tool";

const home = path.resolve("presentations"),
  src = path.join(home, "source");
const dir = path.resolve(process.env.W || "output/bsp-talk");
const ref = path.resolve("research/outputs/synthetic/reference-2026-11-30");
const notes = (await fs.readFile(path.join(home, "speaker-notes.md"), "utf8"))
  .split("\n## ")
  .slice(1)
  .map((s) => s.slice(s.indexOf("\n")).trim().replaceAll("**", "").replaceAll("*", ""));
assert.equal(notes.length, 10);
const manifest = JSON.parse(await fs.readFile(path.join(ref, "manifest.json")));
assert.equal(manifest.status, "COMPLETED");
assert.equal(manifest.data_mode, "synthetic");
async function input(name) {
  const buf = await fs.readFile(path.join(ref, name));
  assert.equal(crypto.createHash("sha256").update(buf).digest("hex"), manifest.output_hashes[name]);
  // Selected reference tables use simple unquoted scalar CSV columns.
  const [head, ...lines] = buf
    .toString()
    .trim()
    .split(/\r?\n/)
    .map((x) => x.split(","));
  return lines.map((row) => {
    assert.equal(row.length, head.length);
    return Object.fromEntries(
      head.map((k, i) => [k, row[i] !== "" && Number.isFinite(+row[i]) ? +row[i] : row[i]]),
    );
  });
}
const [fit, positions, metrics, history] = await Promise.all(
  ["optimization", "weights", "evaluation_metrics", "equity"].map((f) => input(f + ".csv")),
);
const pct = (n) => (100 * n).toFixed(2).replace("-", "−") + "%";
const get = (rows, l) => rows.find((r) => r.carbon_penalty === l);
const labels = ["λ = 0", "λ = 0.10"];
const chosen = [0, 0.1];
assert.equal(positions.length, 40);
assert(fit.every((r) => r.solver_status === "optimal"));
const deck = Presentation.create({ slideSize: { width: 1280, height: 720 } });
const navy = "#0C1C30",
  ink = "#F4F7FA",
  soft = "#C1D0DF",
  teal = "#64E2CB",
  blue = "#9DBEFF",
  coral = "#FFB091",
  grid = "#344B62",
  faint = "#97AFC3",
  wash = "#122A40",
  sans = "Arial",
  serif = "Georgia";
const none = { fill: "none", width: 0, style: "solid" };
const ln = (color, width = 1.5) => ({ fill: color, width, style: "solid" });
const pos = (left, top, width, height) => ({ left, top, width, height });
function tx(s, name, value, x, y, w, h, size, options = {}) {
  const { color = ink, bold = false, italic = false, font = sans, align = "left", fill = "none" } = options;
  const shape = s.shapes.add({ name, geometry: "textbox", position: pos(x, y, w, h), fill, line: none });
  shape.text = value;
  shape.text.style = {
    typeface: font,
    fontSize: size,
    bold,
    italic,
    color,
    alignment: align,
    verticalAlignment: "middle",
    insets: { left: 0, right: 0, top: 0, bottom: 0 },
    autoFit: "none",
    wrap: "none",
  };
  return shape;
}
function rule(s, x, y, w, color = grid, h = 1.5) {
  return s.shapes.add({
    geometry: "rect",
    name: "Divider",
    position: pos(x, y, w, h),
    fill: color,
    line: none,
  });
}
function page(n, title, category) {
  const s = deck.slides.add();
  s.background.fill = navy;
  s.speakerNotes.text = notes[n - 1];
  if (title) {
    tx(s, "Slide title", title, 58, 27, 1100, 65, 46, { font: serif });
    tx(s, "Page", String(n).padStart(2, "0"), 1157, 33, 62, 47, 22, { color: faint, align: "right" });
    if (category) tx(s, "Scope", category, 60, 101, 1165, 34, 23, { color: teal });
  }
  return s;
}
function arrow(s, x, y, w = 42, color = teal) {
  return s.shapes.add({
    name: "Flow direction",
    geometry: "rightArrow",
    position: pos(x, y, w, 16),
    fill: color,
    line: none,
  });
}
function flow(s, steps, y) {
  const locations = [60, 360, 660, 960];
  steps.forEach(([a, b], i) => {
    const x = locations[i];
    tx(s, a, a, x, y, 260, 39, 26, { bold: true, color: ink });
    tx(s, "Detail for " + a, b, x, y + 47, 265, 68, 22, { color: soft });
    if (i < 3) arrow(s, x + 243, y + 12, 36);
  });
}
const sty = (size = 19, fill = soft, bold = false) => ({ typeface: sans, fontSize: size, fill, bold });
const axis = (title, code, min, max, unit) => ({
  visible: true,
  numberFormatCode: code,
  tickLabelPosition: "low",
  textStyle: sty(18),
  ...(title ? { title: { text: title, textStyle: sty(19, soft) } } : {}),
  ...(min !== undefined ? { min, max, majorUnit: unit } : {}),
  line: ln(grid, 1.3),
  majorGridlines: null,
});
function chart(s, type, position, props) {
  // Excel embeds at most 15 significant digits. Round only the chart snapshot.
  for (const series of props.series)
    for (const key of ["values", "xValues"]) {
      if (series[key]) series[key] = series[key].map((v) => Number(v.toPrecision(14)));
    }
  return s.charts.add(type, {
    position,
    chartFill: navy,
    plotAreaFill: navy,
    chartLine: none,
    plotAreaLine: none,
    hasLegend: false,
    legend: { position: "bottom", textStyle: sty(18) },
    titleTextStyle: sty(23, ink, true),
    ...props,
  });
}
function table(s, values, x, y, widths, rh, fs = 22, highlights = []) {
  const rows = values.length,
    cols = widths.length;
  const t = s.tables.add({
    rows,
    columns: cols,
    left: x,
    top: y,
    width: widths.reduce((a, b) => a + b),
    height: rh * rows,
    columnWidths: widths,
    values,
  });
  t.styleOptions = {
    headerRow: false,
    bandedRows: false,
    bandedColumns: false,
    firstColumn: false,
    lastColumn: false,
  };
  for (let i = 0; i < rows; i++) {
    t.rows[i].height = rh;
    for (let j = 0; j < cols; j++) {
      const c = t.getCell(i, j);
      c.fill = i === 0 ? wash : navy;
      c.text.style = {
        fontSize: i ? fs : fs - 1,
        typeface: sans,
        bold: i === 0 || highlights.includes(i),
        color: j === cols - 1 ? teal : i ? ink : soft,
        alignment: j ? "right" : "left",
        verticalAlignment: "middle",
        wrap: "none",
        autoFit: "none",
      };
    }
  }
  t.borders.assign({ style: "solid", width: 1, fill: grid });
  return t;
}
async function shot(s, file, alt, x, y, w) {
  const b = await fs.readFile(path.join(src, file + ".png"));
  const h = (w * b.readUInt32BE(20)) / b.readUInt32BE(16);
  s.images.add({ blob: b, contentType: "image/png", alt, fit: "contain", position: pos(x, y, w, h) });
  return h;
}

// 1. The typographic cover poses the question without revealing the result.
{
  const s = page(1);
  tx(s, "University", "University of Luxembourg", 62, 49, 520, 37, 25, { bold: true, color: teal });
  tx(s, "Programme", "Bachelor in Computer Science", 64, 91, 560, 31, 21, { color: soft });
  tx(s, "Term", "Winter semester 2026/2027", 800, 52, 414, 35, 21, { color: soft, align: "right" });
  tx(
    s,
    "Project title",
    "Carbon-Aware Portfolio Optimization\nand Financial Analytics Platform",
    57,
    157,
    1174,
    177,
    62,
    { font: serif },
  );
  tx(s, "Study", "151 European companies     ·     22 December 2026", 63, 337, 1140, 34, 22, { color: soft });
  rule(s, 62, 389, 1152, grid);
  tx(
    s,
    "Research question",
    "Can a portfolio reduce its carbon-exposure score\nwhile maintaining reasonable financial performance?",
    62,
    415,
    1160,
    107,
    37,
    { font: serif, italic: true, color: teal },
  );
  tx(s, "Student", "Stefan Penchev", 62, 606, 480, 45, 29, { bold: true });
  tx(s, "Project type", "Bachelor Semester Project", 63, 651, 610, 32, 20, { color: soft });
  tx(s, "Supervisor", "Supervisor   Giacomo Di Tollo", 670, 613, 544, 40, 23, {
    align: "right",
    color: soft,
  });
}
// Tables 3–7 are read from the same LaTeX source as the paper. Chart data
// unavailable in the rounded tables are public aggregates from corporate.py.
const evidence = JSON.parse(await fs.readFile(path.join(src, "corporate.json"), "utf8"));
const figures = path.resolve("reports/figures");
for (const [file, hash] of Object.entries(evidence.paperInputs)) {
  const b = await fs.readFile(path.join(figures, file));
  assert.equal(crypto.createHash("sha256").update(b).digest("hex"), hash, file);
}
const tex = await fs.readFile(path.join(figures, "real-tables.tex"), "utf8");
function rows(macro) {
  return tex
    .split("\\newcommand{\\" + macro + "Rows}{%")[1]
    .split("\n}")[0]
    .split("\n")
    .filter((x) => x.includes(" & "))
    .map((x) =>
      x
        .split(" & ")
        .map((v) =>
          v
            .replaceAll("\\textemdash", "—")
            .replaceAll("\\\\", "")
            .replaceAll("$", "")
            .replaceAll("-", "−")
            .trim(),
        ),
    );
}
const cohort = rows("Cohort"),
  inventory = rows("Inventory"),
  cutoff = rows("Cutoff"),
  basis = rows("Basis"),
  endpoint = rows("Endpoint");
const total = cohort.at(-1),
  last = cutoff.at(-1);
assert.deepEqual(total.slice(1), ["151", "254,792", "125", "94", "328", "247", "27", "87"]);
function footer(s, note, source) {
  rule(s, 60, 619, 1156);
  tx(s, "Interpretation", note, 60, 632, 1160, 35, 22, { color: ink });
  tx(s, "Source", source, 60, 672, 1160, 25, 16, { color: faint });
}
// 2. A firm with two Scope 2 methods still counts only once per fiscal year.
{
  const s = page(
    2,
    "151 European companies across three sectors",
    "All 151 have prices. Of the 94 with emissions data, only 27 have a known publication date.",
  );
  const qs = [
    ["Association", "Do earlier disclosures relate\nto subsequent returns?"],
    ["Allocation", "How does the penalty change\nweights, risk and exposure?"],
    ["Performance", "What happens when we hold\nboth portfolios over time?"],
  ];
  qs.forEach(([h, text], i) => {
    const x = [60, 458, 855][i];
    tx(s, "Question " + i, h, x, 169, 362, 38, 26, { bold: true });
    tx(s, "Question text " + i, text, x, 218, 367, 67, 23, { color: soft });
  });
  table(
    s,
    [
      [
        "Sector",
        "Firms",
        "Price rows",
        "Adj. firms",
        "With GHG",
        "GHG rows",
        "Firm-years",
        "Dated firms",
        "Dated years",
      ],
      ...cohort,
    ],
    60,
    315,
    [181, 70, 119, 115, 126, 126, 132, 142, 145],
    49,
    19.5,
    [4],
  );
  tx(
    s,
    "Definitions",
    "Adj. firms have at least one vendor adjustment. GHG rows are greenhouse gas records.",
    60,
    570,
    1160,
    33,
    19,
    { color: soft },
  );
  footer(
    s,
    "The sample uses the October 2026 STOXX Europe 600 list. Earlier membership is unverified.",
    "Corporate data  ·  22 December 2026  ·  Paper, Table 3 and Appendix D  ·  Constituent list adapted from Wikipedia contributors, CC BY-SA 4.0",
  );
}
// 3. Accounting year and publication cutoff are different clocks.
{
  const s = page(
    3,
    "When could an investor use a disclosure?",
    "Only 87 of 247 company-years have release dates. For 2024, just 11 of 77 firms have one.",
  );
  flow(
    s,
    [
      ["Sources", "Prices and annual\nemissions reports"],
      ["Validation", "ISIN, venue, currency\nand missing values"],
      ["PostgreSQL", "Source versions and\npublication dates"],
      ["Analysis", "Use only information\nknown before 1 January"],
    ],
    156,
  );
  rule(s, 60, 283, 1156);
  const firms = inventory.map((r) => +r[2]),
    dated = inventory.map((r) => +r[3]);
  chart(s, "bar", pos(42, 300, 568, 294), {
    title: "Companies by reporting year",
    hasLegend: true,
    categories: inventory.map((r) => r[0]),
    barOptions: { direction: "column", grouping: "stacked", gapWidth: 57, overlap: 100 },
    series: [
      { name: "Dated", values: dated, fill: teal, line: none },
      { name: "Date unknown", values: firms.map((n, i) => n - dated[i]), fill: "#6283A6", line: none },
    ],
    xAxis: axis("", "General"),
    yAxis: { ...axis("", "0", 0, 80, 20), majorGridlines: ln(grid, 1) },
  });
  tx(s, "Cutoff meaning", "Prior Scope 1 and market-based Scope 2", 632, 303, 587, 36, 22, { bold: true });
  table(
    s,
    [["Year", "Energy", "Indust.", "Pharma", "Total", "Adj."], ...cutoff],
    632,
    357,
    [86, 105, 109, 108, 95, 80],
    41,
    20,
    [4],
  );
  tx(s, "Adjustment field", "Adj. counts firms with any vendor-adjusted price.", 632, 570, 589, 34, 19, {
    color: soft,
  });
  footer(
    s,
    "Before 2025, 21 firms had reported both scopes. Only 17 also had a vendor-adjusted price.",
    "Corporate data  ·  Paper, Figure 3 and Tables 4–5  ·  Date checks allow flagged estimates. An adjusted field alone cannot verify a return series.",
  );
}
// 4. Bin centres are percentages. Exact ties sit outside the nonzero histogram.
{
  const s = page(
    4,
    "How much does the Scope 2 method matter?",
    "In 62 of 77 matched company-years, the market-based total was lower.",
  );
  const { edges, count, ties } = evidence.gap;
  assert.equal(ties, 2);
  tx(
    s,
    "Definition",
    "Gap = 100 × [(Scope 1 + market-based Scope 2) / (Scope 1 + location-based Scope 2) − 1]",
    60,
    156,
    1160,
    48,
    25,
    { font: serif, align: "center" },
  );
  rule(s, 60, 222, 1156);
  chart(s, "bar", pos(37, 254, 585, 328), {
    title: "Company-years by percentage gap",
    categories: count.map((_, i) => String(edges[i] + 5).replace("-", "−")),
    barOptions: { direction: "column", grouping: "stacked", gapWidth: 17, overlap: 100 },
    series: [
      ["Lower", teal],
      ["Higher", coral],
    ].map(([name, fill], j) => ({
      name,
      fill,
      line: none,
      values: count.map((n, i) => (edges[i] < 0 === (j === 0) ? n : 0)),
    })),
    xAxis: axis("Bin centre (%)", "General"),
    yAxis: { ...axis("", "0", 0, 20, 5), majorGridlines: ln(grid, 1) },
  });
  tx(s, "Sensitivity", "Market-based vs. location-based totals", 637, 251, 580, 40, 23, { bold: true });
  table(
    s,
    [
      ["Sample", "Pairs", "Lower", "Tied", "Higher", "Median"],
      ...basis.map((r) => [...r.slice(0, 5), r[5] + "%"]),
    ],
    637,
    313,
    [175, 69, 82, 63, 89, 101],
    44,
    18.5,
    [1],
  );
  tx(s, "Zero gaps", "The chart omits two ties. Each bin spans 10 points.", 637, 549, 585, 37, 19, {
    color: soft,
  });
  footer(
    s,
    "The median gap of −15.6% reflects two ways of accounting for the same operations.",
    "Corporate data  ·  Paper, Equation 16, Figure 4 and Table 6  ·  26 firms with matching years, source documents, units and Scope 1 values",
  );
}
// 5. Each native scatter panel uses five horizontal quartile intervals plus
// a separate marker series. All panels use the same local percentage scale.
{
  const s = page(
    5,
    "Median price changes by sector and year",
    "716 changes in local year-end closes across 147 listings. Dots show medians and lines span the middle 50%.",
  );
  for (const [idx, [sector, points]] of Object.entries(evidence.sector).entries()) {
    const color = [coral, blue, teal][idx];
    // Equal-length series keep Impress from discarding short XY series.
    // Repeated endpoints draw a single Q1–Q3 segment without changing any statistic.
    const series = points.map(([year, , q1, med, q3]) => ({
      name: year + " interval",
      xValues: [q1, q1, med, q3, q3].map((v) => v / 100),
      values: Array(5).fill(year),
      smooth: false,
      marker: { symbol: "none" },
      line: ln(color, 3.8),
      fill: color,
    }));
    series.push({
      name: "Median",
      xValues: points.map((p) => p[3] / 100),
      values: points.map((p) => p[0]),
      smooth: false,
      line: none,
      fill: color,
      marker: { symbol: "circle", size: 9, fill: color },
    });
    chart(s, "scatter", pos(44 + idx * 395, 146, 388, 218), {
      title: sector,
      series,
      scatterOptions: { style: "lineWithMarkers" },
      xAxis: { ...axis("", "0%", -0.4, 0.6, 0.2), majorGridlines: ln(grid, 1) },
      yAxis: axis("", "0", 2021, 2025, 1),
    });
  }
  const prices = endpoint.map((row) => row.map((v, i) => (i < 3 || v === "—" ? v : v + "%")));
  table(
    s,
    [["Year", "Firms", "Positive", "Q1", "Median", "Q3", "Fixed 139", "London 24"], ...prices],
    60,
    377,
    [103, 110, 142, 146, 153, 146, 177, 179],
    36,
    19,
    [2, 5],
  );
  footer(
    s,
    "The median shifted from −11.42% in 2022 to +19.47% in 2025. The calculation adds no dividends.",
    "Corporate data  ·  Paavum v145  ·  Paper, Figure 5 and Table 7  ·  The 72 London comparisons form a subset. Corporate action treatment is unverified.",
  );
}
// 6. The model and the experiment share the same slide so the synthetic
// status remains visible when discussing the effect of lambda.
{
  const s = page(
    6,
    "How the carbon penalty changes the portfolio",
    "Synthetic in-sample fit  ·  Eight companies, 260 aligned daily returns and risk aversion γ = 3",
  );
  tx(s, "Operation", "maximize", 60, 160, 197, 67, 33, { font: serif });
  for (const [eq, desc, x, w, c] of [
    ["μᵀw", "Expected return", 260, 205, ink],
    ["γ (wᵀΣw)", "Variance penalty", 540, 291, blue],
    ["λ C(w)", "Long-book penalty", 912, 275, teal],
  ]) {
    tx(s, desc + " formula", eq, x, 146, w, 75, 47, { font: serif, align: "center", italic: true, color: c });
    tx(s, desc, desc, x, 222, w, 37, 22, { align: "center", color: c, bold: true });
  }
  for (const x of [470, 842]) tx(s, "Minus", "−", x, 156, 53, 61, 44, { align: "center" });
  rule(s, 60, 278, 1156);
  const values = fit.map((d) => [
    d.carbon_penalty.toFixed(2),
    pct(d.expected_return_annual),
    pct(d.volatility_annual),
    d.carbon_exposure_score.toFixed(4),
  ]);
  tx(s, "Estimates", "Annual estimates and long-book score", 60, 301, 533, 42, 23, { bold: true });
  table(s, [["λ", "Return", "Volatility", "Score"], ...values], 60, 360, [94, 133, 145, 132], 39, 20, [1, 4]);
  chart(s, "bar", pos(588, 300, 631, 294), {
    title: "Signed weight by company",
    hasLegend: true,
    categories: positions.slice(0, 8).map((d) => "#" + String(d.company_id).slice(-2)),
    barOptions: { direction: "column", grouping: "clustered", gapWidth: 50, overlap: 0 },
    series: chosen.map((l, i) => ({
      name: labels[i],
      values: positions.filter((d) => d.carbon_penalty === l).map((d) => d.weight),
      fill: [blue, teal][i],
      line: none,
    })),
    xAxis: axis("", "General"),
    yAxis: { ...axis("", "0%", -0.3, 0.3, 0.15), majorGridlines: ln(grid, 1) },
  });
  rule(s, 60, 615, 1156);
  tx(s, "Long exposure", "Long  +50%", 60, 637, 171, 45, 24, { bold: true, color: teal });
  tx(s, "Short exposure", "Short  −50%", 245, 637, 172, 45, 24, { bold: true, color: coral });
  tx(s, "Name limit", "25% cap per stock", 437, 637, 225, 45, 22, { color: soft });
  tx(s, "Rank", "Company score = (rank − 1) / (N − 1)", 685, 637, 532, 45, 22, { align: "right" });
}
// 7. Both entry points call the same service layer. Storage uses the repository path.
{
  const s = page(
    7,
    "Software architecture and reproducibility",
    "The interactive dashboard and the research runner call the same Python services.",
  );
  function node(name, detail, x, y, w, c) {
    const sh = tx(s, "Node " + name, name + "\n" + detail, x, y, w, 91, 22, {
      bold: true,
      align: "center",
      color: c,
      fill: wash,
    });
    const range = sh.text.get(detail);
    range.bold = false;
    range.fontSize = 19;
    range.color = soft;
    return sh;
  }
  const link = (a, b, fromSide = "right", toSide = "left", both = false) =>
    s.shapes.connect(a, b, {
      kind: "straight",
      fromSide,
      toSide,
      line: ln(faint, 2.4),
      tail: { type: "triangle", width: "med", length: "med" },
      ...(both ? { head: { type: "triangle", width: "med", length: "med" } } : {}),
    });
  const ui = node("React + TypeScript", "Recharts visualizations", 60, 164, 335, ink);
  const api = node("FastAPI", "Typed requests and results", 467, 164, 346, ink);
  const batch = node("Research runner", "JSON, CSV and run manifests", 889, 164, 326, ink);
  const imp = node("File ingestion", "Validate and hash sources", 60, 463, 335, ink);
  const repo = node("PostgreSQL", "SQLAlchemy repositories", 60, 300, 335, ink);
  const core = tx(s, "Calculation layer", "Python calculation services", 467, 313, 748, 64, 24, {
    color: teal,
    fill: "#164052",
    bold: true,
    align: "center",
  });
  // The modules below are the contents of the shared layer, aligned under its heading.
  const modules = [
    [487, 400, "Financial data", "Pandas and NumPy align returns."],
    [856, 400, "Statistical analysis", "SciPy computes correlations."],
    [487, 492, "Optimization", "CVXPY and Clarabel fit weights."],
    [856, 492, "Historical evaluation", "The engine tracks signed P&L."],
  ];
  modules.forEach(([x, y, a, b]) => {
    tx(s, a, a, x, y, 355, 36, 22, { bold: true });
    tx(s, a + " detail", b, x, y + 38, 358, 37, 20, { color: soft });
  });
  link(ui, api, "right", "left", true);
  for (const x of [640, 1052]) {
    s.shapes.add({
      name: "Calls and results",
      geometry: "upDownArrow",
      position: pos(x - 9, 261, 18, 46),
      fill: faint,
      line: none,
    });
  }
  link(imp, repo, "top", "bottom");
  link(repo, core, "right", "left");
  rule(s, 60, 606, 1156);
  tx(
    s,
    "Reproducibility",
    "Two runs verified 16 source manifests and produced identical hashes for all 27 research outputs.",
    60,
    629,
    1161,
    48,
    22,
    { color: soft },
  );
}
// 8. Session zero is the first execution. Every subsequent session is included.
{
  const s = page(
    8,
    "Monthly walk-forward evaluation",
    "Separate synthetic history for 2024–2025 with zero trading and financing costs",
  );
  flow(
    s,
    [
      ["Train", "126 prior returns,\nending before trade"],
      ["Optimize", "Use only disclosures\nalready available"],
      ["Hold", "Track signed P&L\nas weights drift"],
      ["Rebalance", "Repeat on the same\ndates for both models"],
    ],
    154,
  );
  rule(s, 60, 298, 1156);
  const series = chosen.map((l, i) => {
    const rows = history.filter((d) => d.carbon_penalty === l);
    assert.equal(rows.length, 521);
    return {
      name: labels[i],
      values: [0, ...rows.map((r) => r.equity - 1)],
      xValues: Array.from({ length: 522 }, (_, i) => i),
      smooth: false,
      marker: { symbol: "none" },
      line: ln([blue, teal][i], 2.35),
      fill: [blue, teal][i],
    };
  });
  chart(s, "scatter", pos(36, 316, 646, 350), {
    title: "Cumulative portfolio return",
    hasLegend: true,
    scatterOptions: { style: "line" },
    series,
    xAxis: axis("Sessions since the first trade", "0", 0, 525, 100),
    yAxis: { ...axis("", "0%", -0.05, 0.2, 0.05), majorGridlines: ln(grid, 1) },
  });
  const a = get(metrics, 0),
    b = get(metrics, 0.1);
  table(
    s,
    [
      ["Outcome", ...labels],
      ["Total return", pct(a.cumulative_return), pct(b.cumulative_return)],
      ["Annual volatility", pct(a.annualized_volatility), pct(b.annualized_volatility)],
      ["Max. drawdown", pct(a.maximum_drawdown), pct(b.maximum_drawdown)],
      ["Mean target score", a.average_rebalance_score.toFixed(4), b.average_rebalance_score.toFixed(4)],
    ],
    703,
    337,
    [218, 142, 151],
    49,
    21,
    [1],
  );
  tx(s, "Historical scope", "24 holding periods and 521 daily returns", 701, 600, 522, 53, 21, {
    color: soft,
    align: "center",
  });
}
// 9. Two different input modes, explicitly separated and labelled.
{
  const s = page(
    9,
    "From company records to portfolio decisions",
    "The application shows which observations qualify before it calculates a result.",
  );
  tx(s, "Corporate view", "Real data   /   151-company overview", 60, 160, 590, 44, 24, {
    color: ink,
    bold: true,
  });
  tx(s, "Simulation view", "Synthetic demo   /   Model and performance", 671, 160, 553, 44, 23, {
    color: ink,
    bold: true,
  });
  const image = await fs.readFile(path.join(figures, "ui/overview-151.png"));
  s.images.add({
    blob: image,
    contentType: "image/png",
    alt: "Real company coverage and ECB reference rates in the React overview",
    fit: "contain",
    position: pos(60, 222, 579, (579 * image.readUInt32BE(20)) / image.readUInt32BE(16)),
  });
  await shot(s, "settings", "Control for changing the carbon penalty on synthetic companies", 671, 222, 179);
  await shot(s, "weights", "Synthetic long and short weights at two penalties", 870, 222, 343);
  await shot(s, "backtest", "Two realized equity paths in the synthetic history", 870, 426, 343);
  tx(
    s,
    "Workflow",
    "Check a release date in Company Explorer, then compare weights and holding periods in demo mode.",
    60,
    650,
    1160,
    40,
    22,
    { color: soft },
  );
}
// 10. The formal eligibility result is separate from the descriptive evidence.
{
  const s = page(
    10,
    "What can the data establish?",
    "Corporate study  ·  151 companies over four return years, 2022–2025",
  );
  const stages = [
    ["14,208", "Candidate daily matches", "A disclosure can appear on\nmany trading days."],
    ["604", "Company-years screened", "Every annual window needs\na joint data review."],
    ["0", "Eligible annual pairs", "The real sample yields no\nPearson or Spearman estimate."],
  ];
  stages.forEach(([n, h, detail], i) => {
    const x = [60, 455, 853][i];
    tx(s, "Count " + i, n, x, 163, 362, 97, 74, { font: serif, color: i === 2 ? coral : teal });
    tx(s, "Meaning " + i, h, x, 273, 366, 41, 24, { bold: true });
    tx(s, "Limitation " + i, detail, x, 326, 370, 75, 22, { color: soft });
  });
  rule(s, 60, 428, 1156);
  tx(
    s,
    "Answer",
    "The penalty lowered the fitted score in simulation.\nIts effect on real portfolio performance remains open.",
    60,
    459,
    1160,
    115,
    38,
    { font: serif },
  );
  tx(
    s,
    "What is missing",
    "A financial comparison needs verified adjustments, complete trading calendars,\ncomparable emissions boundaries and historical index membership.",
    60,
    596,
    1162,
    74,
    24,
    { color: soft },
  );
}
await fs.mkdir(dir, { recursive: true });
await (await PresentationFile.exportPptx(deck)).save(path.join(dir, "draft.pptx"));
console.log("Exported", deck.slides.items.length, "slides.");
