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
const [pairs, corr, fit, positions, metrics, history] = await Promise.all(
  ["company_year_pairs", "correlations", "optimization", "weights", "evaluation_metrics", "equity"].map((f) =>
    input(f + ".csv"),
  ),
);
const pct = (n) => (100 * n).toFixed(2).replace("-", "−") + "%";
const get = (rows, l) => rows.find((r) => r.carbon_penalty === l);
const labels = ["λ = 0", "λ = 0.10"];
const chosen = [0, 0.1];
assert.equal(pairs.length, 8);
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
    177,
    1174,
    177,
    62,
    { font: serif },
  );
  rule(s, 62, 382, 1152, grid);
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
// 2. Real screening counts are public aggregates in Winter report tables 3 and 4.
{
  const s = page(
    2,
    "Three research questions",
    "The retrospective STOXX Europe 600 sample cannot establish past membership.",
  );
  const q = [
    ["Association", "How do reported emissions relate to\nlater stock returns within each sector?"],
    ["Allocation", "How does the carbon penalty change long\nand short positions under the same limits?"],
    ["Subsequent performance", "How do return, risk and carbon exposure\ncompare after each rebalance?"],
  ];
  q.forEach(([a, b], i) => {
    const y = 180 + 147 * i;
    tx(s, "Step " + (i + 1), String(i + 1), 60, y, 57, 51, 41, { font: serif, color: teal });
    tx(s, "Question " + (i + 1), a, 114, y + 2, 500, 40, 27, { bold: true });
    tx(s, "Research question " + (i + 1), b, 114, y + 51, 530, 66, 23, { color: soft });
  });
  tx(s, "Cohort", "Disclosure coverage by sector", 684, 178, 541, 45, 28, { bold: true });
  table(
    s,
    [
      ["Sector", "Firms", "Both scopes"],
      ["Energy", "5", "4"],
      ["Industrials", "4", "2"],
      ["Pharmaceuticals", "4", "3"],
      ["Total", "13", "9"],
    ],
    682,
    249,
    [230, 112, 192],
    52,
    22,
    [4],
  );
  tx(
    s,
    "Availability cutoff",
    "The last column counts firms that reported\nScope 1 and market-based Scope 2 before\n1 January 2025.",
    684,
    528,
    543,
    96,
    21,
    { color: soft },
  );
  rule(s, 60, 642, 1156);
  tx(
    s,
    "Application",
    "The web application lets users inspect the inputs and repeat each comparison.",
    60,
    657,
    1157,
    37,
    22,
    { color: teal },
  );
}
// 3. Source and availability are separate checks. The example uses a real release.
{
  const s = page(
    3,
    "When was the disclosure available?",
    "Real data for 2022–2025. Missing prices and emissions stay blank.",
  );
  flow(
    s,
    [
      ["Data sources", "Share prices and\nannual issuer reports"],
      ["Validation", "ISIN, venue, units\nand missing values"],
      ["PostgreSQL", "Source hash, fiscal year\nand publication date"],
      ["Analytics", "Eligible returns and\ncomparable emissions"],
    ],
    180,
  );
  rule(s, 60, 335, 1156);
  tx(
    s,
    "Publication example",
    "A Novartis disclosure illustrates the timing problem",
    60,
    360,
    1145,
    50,
    31,
    { font: serif },
  );
  const dates = [
    ["FY 2022", "Inventory period", soft],
    ["1 Jan 2025", "Disclosure cutoff for 2025", coral],
    ["31 Jan 2025", "Report publication", teal],
  ];
  dates.forEach(([day, caption, c], i) => {
    const a = 60 + 400 * i;
    tx(s, "Time " + i, day, a, 443, 340, 54, 39, { color: c, bold: true });
    tx(s, "Event " + i, caption, a, 507, 340, 37, 23, { color: soft });
    if (i < 2) arrow(s, a + 305, 464, 61, faint);
  });
  tx(s, "Exclusion", "This version arrived too late for the 2025 return window.", 60, 596, 1155, 56, 31, {
    bold: true,
  });
}
// 4. All x/y points are taken directly from distinct synthetic company-year rows.
{
  const s = page(4, "Emissions and annual stock returns", "Synthetic 2024 cross-section of eight companies");
  // The correlations are pooled. A single native series also avoids spreadsheet
  // readers padding unequal sector lengths with a fictitious (0,0) observation.
  chart(s, "scatter", pos(43, 165, 692, 399), {
    title: "Prior emissions and subsequent return",
    scatterOptions: { style: "marker" },
    series: [
      {
        name: "Annual return",
        xValues: pairs.map((d) => d.x / 1000),
        values: pairs.map((d) => d.y),
        fill: teal,
        line: none,
        marker: { symbol: "circle", size: 12, fill: teal },
      },
    ],
    xAxis: axis("Scope 1 and 2 emissions (ktCO₂e)", "0", 0, 1000, 200),
    yAxis: { ...axis("Annual return", "0%", -0.6, 0.3, 0.15), majorGridlines: ln(grid, 1) },
  });
  tx(s, "Simple return", "rₜ = Pₜ / Pₜ₋₁ − 1", 760, 161, 450, 67, 40, { font: serif, italic: true });
  tx(
    s,
    "Volatility",
    "Annual volatility uses the daily return\nstandard deviation multiplied by √252.",
    760,
    239,
    473,
    66,
    22,
    { color: soft },
  );
  table(
    s,
    [
      ["Measure", "Coefficient"],
      ["Pearson r", corr[0].coefficient_pearson.toFixed(4)],
      ["Spearman ρ", corr[0].coefficient_spearman.toFixed(4)],
    ],
    758,
    324,
    [236, 216],
    50,
    22,
  );
  tx(
    s,
    "Causality",
    "The five-firm minimum rules out all sectors.\nCorrelation cannot establish causation.",
    760,
    487,
    475,
    71,
    22,
    { color: soft },
  );
  rule(s, 60, 588, 1156);
  tx(s, "Real coverage", "Real cohort", 60, 613, 213, 43, 26, { color: teal, bold: true });
  tx(
    s,
    "Real finding",
    "Six raw year-end price changes are available. No company-year has a complete\nadjusted return series paired with a qualifying disclosure.",
    262,
    602,
    958,
    74,
    23,
  );
}

// 5. The three terms and their annotations share the same horizontal anchors.
{
  const s = page(
    5,
    "The long–short optimization model",
    "Synthetic fit with fixed candidate groups and risk aversion γ = 3",
  );
  tx(s, "Operation", "maximize", 59, 172, 196, 64, 33, { font: serif });
  const terms = [
    ["μᵀw", "Expected return", "μ gives expected returns.\nw holds signed weights.", 229, 233, ink],
    ["γ (wᵀΣw)", "Risk penalty", "Σ measures covariance.\nγ sets risk aversion.", 551, 259, blue],
    ["λ C(w)", "Carbon penalty", "C(w) scores the long book.\nλ sets the penalty.", 899, 300, teal],
  ];
  for (const [eq, cap, desc, x, w, col] of terms) {
    tx(s, "Term " + cap, eq, x, 153, w, 77, 52, { color: col, font: serif, italic: true, align: "center" });
    tx(s, "Label " + cap, cap, x - 15, 240, w + 30, 35, 23, { color: col, bold: true, align: "center" });
    tx(s, "Definition " + cap, desc, x - 20, 280, w + 40, 65, 21, { color: soft, align: "center" });
  }
  for (const x of [477, 830]) tx(s, "Minus", "−", x, 159, 55, 67, 48, { align: "center" });
  rule(s, 60, 366, 1156);
  tx(s, "Long constraint", "Long   +50%", 60, 399, 451, 45, 29, { color: teal, bold: true });
  tx(s, "Short constraint", "Short   −50%", 60, 448, 451, 45, 29, { color: coral, bold: true });
  tx(s, "Limits", "25% cap per position\n100% gross exposure, 0% net", 60, 507, 477, 74, 23, { color: soft });
  tx(s, "Treatment", "λ = 0 sets the baseline.\nλ > 0 penalizes higher scores.", 60, 590, 464, 71, 22);
  chart(s, "bar", pos(516, 384, 701, 300), {
    title: "Signed weight by company",
    hasLegend: true,
    categories: positions.slice(0, 8).map((d) => "#" + String(d.company_id).slice(-2)),
    barOptions: { direction: "column", grouping: "clustered", gapWidth: 55, overlap: 0 },
    series: chosen.map((l, i) => ({
      name: labels[i],
      values: positions.filter((d) => d.carbon_penalty === l).map((d) => d.weight),
      fill: [blue, teal][i],
      line: none,
    })),
    xAxis: axis("", "General"),
    yAxis: { ...axis("", "0%", -0.3, 0.3, 0.15), majorGridlines: ln(grid, 1) },
  });
}
// 6. Numeric x-values preserve the unequal distances between the penalty choices.
{
  const s = page(
    6,
    "The cost of a lower carbon score",
    "Synthetic in-sample estimates for five penalties. Return and volatility are annualized.",
  );
  tx(
    s,
    "Rank explanation",
    "Rank comparable Scope 1 and market-based Scope 2 totals from lowest to highest.",
    60,
    153,
    1156,
    43,
    23,
  );
  tx(s, "Rank formula", "Company score = (rank − 1) / (N − 1)", 60, 203, 531, 53, 24, {
    font: serif,
    color: teal,
  });
  tx(s, "Long book", "C(w) = sum of (weight × score) for long positions", 604, 203, 629, 53, 24, {
    font: serif,
    color: teal,
  });
  chart(s, "scatter", pos(43, 277, 590, 311), {
    title: "Five optimal portfolios",
    scatterOptions: { style: "lineWithMarkers" },
    series: [
      {
        name: "Long-book score",
        xValues: fit.map((d) => d.carbon_penalty),
        values: fit.map((d) => d.carbon_exposure_score),
        fill: teal,
        line: ln(teal, 3.8),
        smooth: false,
        marker: { symbol: "circle", size: 10, fill: teal },
      },
    ],
    xAxis: axis("Carbon penalty λ", "0.00", 0, 0.25, 0.05),
    yAxis: { ...axis("Long-book score", "0.0", 0, 0.5, 0.1), majorGridlines: ln(grid, 1) },
  });
  const a = get(fit, 0),
    b = get(fit, 0.1);
  table(
    s,
    [
      ["Fitted measure", ...labels],
      ["Expected return", pct(a.expected_return_annual), pct(b.expected_return_annual)],
      ["Annual volatility", pct(a.volatility_annual), pct(b.volatility_annual)],
      ["Long-book score", a.carbon_exposure_score.toFixed(4), b.carbon_exposure_score.toFixed(4)],
    ],
    660,
    301,
    [254, 146, 153],
    59,
    22,
    [3],
  );
  rule(s, 60, 606, 1156);
  tx(
    s,
    "Interpretation",
    "At λ = 0.10, expected return falls by " +
      ((a.expected_return_annual - b.expected_return_annual) * 100).toFixed(2) +
      " percentage points. The score measures relative exposure.",
    60,
    624,
    1160,
    52,
    23,
    { color: soft },
  );
}
// 7. Both entry points call the same service layer. Storage uses the repository path.
{
  const s = page(
    7,
    "Software architecture",
    "The browser and the research runner share the same calculation services",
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
    "The runner records input fingerprints, configuration, software versions and outcomes for each step.",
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
// 9. Five exact browser captures, each independently selectable.
{
  const s = page(
    9,
    "The research application",
    "Synthetic inputs. Change λ to compare positions, then inspect subsequent returns.",
  );
  [
    [61, 311, "Company Explorer and analysis"],
    [430, 261, "Model settings"],
    [750, 470, "Positions and subsequent returns"],
  ].forEach(([x, w, t]) => tx(s, t, t, x, 147, w, 38, 21, { bold: true, align: "center" }));
  await shot(s, "firms", "Three imported synthetic companies in Explorer", 87, 199, 254);
  await shot(s, "coefficients", "Eight synthetic pairs and two correlation coefficients", 54, 589, 322);
  await shot(
    s,
    "settings",
    "Portfolio settings including risk aversion, penalty and gross allocations",
    457,
    199,
    207,
  );
  await shot(
    s,
    "weights",
    "Baseline and penalized signed weights for eight fictional companies",
    777,
    199,
    417,
  );
  await shot(s, "backtest", "Subsequent cumulative P&L for two synthetic strategies", 777, 445, 417);
}
// 10. Separate the engineering result from the unanswerable empirical test.
{
  const s = page(10, "Results and limitations");
  tx(
    s,
    "Answer",
    "The penalty reduced the fitted score in simulation.\nIts effect on real portfolios remains unknown.",
    59,
    125,
    1162,
    119,
    40,
    { font: serif, color: teal },
  );
  rule(s, 60, 281, 1156);
  const rows = [
    [
      "Engineering validation",
      "183 backend and 21 frontend tests passed. The runner reproduced\nall eight reference CSV tables.",
    ],
    [
      "Corporate evidence",
      "The sample has 13 firms and 72 disclosures. The 31 closing prices\nyielded no eligible annual pairs or historical holding periods.",
    ],
    [
      "Next experiment",
      "Obtain adjusted daily histories, dated membership changes and\ncomparable disclosures, then rerun the same comparison.",
    ],
  ];
  rows.forEach(([h, b], i) => {
    const y = 317 + i * 118;
    tx(s, "Finding " + i, h, 60, y, 326, 41, 25, { bold: true, color: i === 1 ? coral : ink });
    tx(s, "Explanation " + i, b, 402, y - 3, 825, 78, 23, { color: soft });
  });
}
await fs.mkdir(dir, { recursive: true });
await (await PresentationFile.exportPptx(deck)).save(path.join(dir, "draft.pptx"));
console.log("Exported", deck.slides.items.length, "slides.");
