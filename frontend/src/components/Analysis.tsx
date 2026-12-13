import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ScatterChart,
  Scatter,
  BarChart,
  Bar,
  CartesianGrid,
  Legend,
  ReferenceLine,
} from "recharts";
import { api } from "../services/api";
import type { Data, Correlation, Series } from "../types/analysis";
import { Dataset, Help, Intro, Retry, Status, type Mode } from "./Controls";

const value = (n: number | null) =>
  n === null
    ? "Unavailable"
    : n.toLocaleString("en-GB", { maximumFractionDigits: 4 });
const pct = (n: number | null) =>
  n === null ? "Unavailable" : (n * 100).toFixed(2) + "%";
const compact = (v: number) =>
  Intl.NumberFormat("en", { notation: "compact" }).format(v);
const tickPercent = (v: number) => (v * 100).toFixed(1) + "%";
const colors = ["var(--plot)", "var(--blue)", "var(--ochre)"];

export function Analysis() {
  const [mode, setMode] = useState<Mode>("real");
  const [year, setYear] = useState("2024");
  const [sector, setSector] = useState("");
  const [company, setCompany] = useState("");
  const [metric, setMetric] = useState("scope1+2");
  const [methodology, setMethodology] = useState("");
  const [basis, setBasis] = useState("market-based");
  const [alignment, setAlignment] = useState("point-in-time");
  const [result, setResult] = useState<{
    data: Data;
    correlation: Correlation;
    sectors: Record<string, Correlation>;
  } | null>(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setError("");
    setResult(null);
    if (!/^\d{4}$/.test(year) || Number(year) < 1900 || Number(year) > 2199) {
      setError("Select a year from 1900 to 2199.");
      return;
    }
    const q = new URLSearchParams({
      data_mode: mode,
      start_year: year,
      end_year: year,
      metric,
      basis,
      alignment,
    });
    if (methodology) q.set("methodology", methodology);
    if (sector) q.set("sector", sector);
    Promise.all([
      api.analysis(q, controller.signal),
      api.sectors(q, controller.signal),
    ])
      .then(([[data, correlation], sectors]) => {
        if (controller.signal.aborted) return;
        if (
          data.synthetic !== (mode === "synthetic") ||
          correlation.synthetic !== data.synthetic ||
          Object.values(sectors).some((s) => s.synthetic !== data.synthetic)
        )
          throw new Error("Dataset mismatch. Verify the API version.");
        setResult({ data, correlation, sectors });
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(String(e));
      });
    return () => controller.abort();
  }, [year, sector, metric, basis, alignment, methodology, mode, version]);
  const c = result?.correlation;
  const series = result?.data.series;
  const selected =
    series?.find((s) => String(s.company_id) === company) ?? series?.[0];
  const groups = result ? [...new Set(c?.points.map((p) => p.sector))] : [];
  return (
    <section aria-label="Statistical analysis">
      <Intro
        title="Statistical analysis"
        description={
          mode === "real"
            ? "Annual cross-section · native-currency returns and corporate disclosures."
            : "Synthetic history · annual cross-section of fictional securities."
        }
        action={
          <Dataset
            label="Analysis dataset"
            mode={mode}
            onChange={(m) => {
              setMode(m);
              setCompany("");
              setMethodology("");
            }}
          />
        }
      />
      <div className="analysis-filters">
        <label>
          Return year
          <input
            type="number"
            min="1900"
            max="2199"
            value={year}
            onChange={(e) => setYear(e.target.value)}
          />
        </label>
        <label>
          Sector
          <select
            value={sector}
            onChange={(e) => {
              setSector(e.target.value);
              setCompany("");
            }}
          >
            <option value="">All sectors</option>
            {["Energy", "Industrials", "Pharmaceuticals"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Carbon scope
          <select value={metric} onChange={(e) => setMetric(e.target.value)}>
            <option value="scope1+2">Scope 1 + 2</option>
            <option value="scope1">Scope 1</option>
            <option value="scope2">Scope 2</option>
            <option value="scope3">Scope 3</option>
          </select>
        </label>
        <label>
          Scope 2 basis
          <select value={basis} onChange={(e) => setBasis(e.target.value)}>
            <option value="market-based">Market-based</option>
            <option value="location-based">Location-based</option>
          </select>
        </label>
        <label>
          Alignment
          <select
            value={alignment}
            onChange={(e) => setAlignment(e.target.value)}
          >
            <option value="point-in-time">At year start</option>
            <option value="descriptive">Retrospective</option>
          </select>
        </label>
        <details>
          <summary>
            Filter by disclosure methodology{methodology ? " · active" : ""}
          </summary>
          <label>
            Exact methodology
            <input
              value={methodology}
              onChange={(e) => setMethodology(e.target.value)}
            />
          </label>
        </details>
      </div>
      {error ? (
        <Retry error={error} retry={() => setVersion((v) => v + 1)} />
      ) : !result ? (
        <p role="status">Loading analysis…</p>
      ) : null}
      {c && result && (
        <div className="stack">
          <div className="overview">
            <article>
              <div className="row">
                <h2>Emissions and annual return</h2>
                <Help title="Annual cross-section">
                  One observation per eligible company. A point links the
                  selected disclosure in tonnes of CO₂ equivalent to an annual
                  return measured in the listing currency. At year start uses
                  only previously published values. Retrospective alignment can
                  introduce look-ahead bias.
                </Help>
              </div>
              {c.message && <p role="status">{c.message}</p>}
              <div className="statuses">
                <div>
                  <span>Valid pairs</span>
                  <b>{c.valid_pairs}</b>
                </div>
                {c.coefficient_pearson !== null ? (
                  <>
                    <div>
                      <span>Pearson r</span>
                      <b>{value(c.coefficient_pearson)}</b>
                    </div>
                    <div>
                      <span>Spearman ρ</span>
                      <b>{value(c.coefficient_spearman)}</b>
                    </div>
                  </>
                ) : (
                  <div>
                    <span>Matched companies</span>
                    <b>{c.distinct_companies}</b>
                  </div>
                )}
              </div>
              {c.points.length > 0 && (
                <>
                  <div className="analysis-chart">
                    <ResponsiveContainer>
                      <ScatterChart margin={{ right: 14, top: 8, bottom: 22 }}>
                        <CartesianGrid />
                        <XAxis
                          type="number"
                          dataKey="x"
                          name="Carbon"
                          tickFormatter={compact}
                          label={{
                            value: "Emissions · tCO₂e",
                            position: "insideBottom",
                            offset: -15,
                            fill: "var(--muted)",
                          }}
                        />
                        <YAxis
                          type="number"
                          dataKey="y"
                          name="Annual return"
                          tickFormatter={tickPercent}
                          width={58}
                        />
                        <ReferenceLine y={0} />
                        <Tooltip
                          content={({ payload }) => {
                            const p = payload?.[0]?.payload as
                              Correlation["points"][number] | undefined;
                            return p ? (
                              <div className="plot-tooltip">
                                <b>{p.company}</b>
                                <p>
                                  {value(p.x)} tCO₂e · FY {p.disclosure_year}
                                </p>
                                <p>
                                  {pct(p.y)} return · {p.currency}
                                </p>
                              </div>
                            ) : null;
                          }}
                        />
                        {groups.map((g, i) => (
                          <Scatter
                            data={c.points.filter((p) => p.sector === g)}
                            name={g}
                            key={g}
                            fill={colors[i]}
                            isAnimationActive={false}
                          />
                        ))}
                      </ScatterChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="chart-key">
                    {groups.map((g, i) => (
                      <span key={g}>
                        <i style={{ background: colors[i] }} />
                        {g}
                      </span>
                    ))}
                  </div>
                </>
              )}
              {Object.keys(c.exclusions).length > 0 && (
                <ul>
                  {Object.entries(c.exclusions).map(([reason, n]) => (
                    <li key={reason}>
                      {reason}: {n}
                    </li>
                  ))}
                </ul>
              )}
            </article>
            <article>
              <div className="row">
                <h2>Sector comparison</h2>
                <Help title="Reading the coefficients">
                  The first coefficient measures linear association and the
                  second compares ranks. A dash means the sample or variation
                  requirements were not met. Sector-level thresholds apply
                  separately.
                </Help>
              </div>
              <div className="table-scroll" tabIndex={0}>
                <table>
                  <thead>
                    <tr>
                      <th>Sector</th>
                      <th>Pairs</th>
                      <th>Linear r</th>
                      <th>Rank ρ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(result.sectors).map(([name, s]) => (
                      <tr key={name}>
                        <td>{name}</td>
                        <td>{s.valid_pairs}</td>
                        <td>
                          {s.coefficient_pearson === null
                            ? "—"
                            : value(s.coefficient_pearson)}
                        </td>
                        <td>
                          {s.coefficient_spearman === null
                            ? "—"
                            : value(s.coefficient_spearman)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p>Unavailable coefficients are shown as dashes.</p>
              <details open>
                <summary>Sample and inference limits</summary>
                <ul>
                  {c.warnings.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              </details>
            </article>
          </div>
          {c.points.length > 0 && (
            <article>
              <details className="flush">
                <summary>Annual observations and disclosure dates</summary>
                <div className="table-scroll" tabIndex={0}>
                  <table>
                    <thead>
                      <tr>
                        <th>Company</th>
                        <th>Reporting year</th>
                        <th>Published</th>
                        <th>tCO₂e</th>
                        <th>Annual return</th>
                      </tr>
                    </thead>
                    <tbody>
                      {c.points.map((p) => (
                        <tr key={p.company_id}>
                          <td>{p.company}</td>
                          <td>{p.disclosure_year}</td>
                          <td>{p.disclosure_date ?? "Unknown"}</td>
                          <td>{value(p.x)}</td>
                          <td>
                            {pct(p.y)} · {p.currency}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </article>
          )}
          {selected ? (
            <article>
              <div className="row">
                <h2>Company diagnostics</h2>
                <Help title="Observed window">
                  These returns use observations inside the selected year. The
                  full-year cross-section may also require the prior closing
                  session. Reporting-year disclosures below can differ from the
                  earlier vintage used by a publication-aware pair.
                </Help>
              </div>
              <label className="picker">
                Company display
                <select
                  value={selected.company_id}
                  onChange={(e) => setCompany(e.target.value)}
                >
                  {series?.map((s) => (
                    <option value={s.company_id} key={s.company_id}>
                      {s.company}
                    </option>
                  ))}
                </select>
              </label>
              <CompanyAnalysis
                s={selected}
                carbon={result.data.carbon.filter(
                  (e) => e.company_id === selected.company_id,
                )}
              />
            </article>
          ) : (
            <p className="empty">No companies in this selection.</p>
          )}
        </div>
      )}
    </section>
  );
}

function CompanyAnalysis({ s, carbon }: { s: Series; carbon: Data["carbon"] }) {
  const verified = s.status === "computable";
  const returns = s.daily.flatMap((d) =>
    d.simple_return === null ? [] : [d.simple_return],
  );
  const lo = Math.min(...returns),
    hi = Math.max(...returns);
  const bins = Array.from({ length: lo === hi ? 1 : 12 }, (_, i) => ({
    lower: lo + (i * (hi - lo)) / 12,
    upper: lo + ((i + 1) * (hi - lo)) / 12,
    count: 0,
  }));
  returns.forEach(
    (r) =>
      bins[
        lo === hi ? 0 : Math.min(11, Math.floor(((r - lo) * 12) / (hi - lo)))
      ].count++,
  );
  const currencies = [...new Set(s.daily.map((d) => d.currency))];
  return (
    <>
      <Status ready={verified}>{verified ? "Computable" : "Limited"}</Status>
      <p>
        {s.price_count} closes · {s.valid_returns} daily returns · coverage{" "}
        {pct(s.completeness)}
      </p>
      <p>
        Observed cumulative return {pct(s.cumulative_return)} · annualized
        volatility {pct(s.annualized_volatility)}
      </p>
      {s.blockers.length > 0 && (
        <ul>
          {s.blockers.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      )}
      {s.daily.length > 0 && currencies.length === 1 && (
        <>
          <h3>Unadjusted closes · {currencies[0]}</h3>
          <div className="analysis-chart">
            <ResponsiveContainer>
              <LineChart data={s.daily}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="date" minTickGap={45} />
                <YAxis domain={["auto", "auto"]} />
                <Tooltip formatter={(v) => [value(Number(v)), currencies[0]]} />
                <Line
                  dataKey="close"
                  stroke="var(--plot)"
                  strokeWidth={verified ? 2 : 0}
                  dot={
                    verified
                      ? false
                      : { r: 3, strokeWidth: 1, fill: "var(--plot)" }
                  }
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
      {returns.length ? (
        <>
          <h3>Daily returns{verified ? "" : " · provisional"}</h3>
          <div className="analysis-chart">
            <ResponsiveContainer>
              <LineChart data={s.daily}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="date" minTickGap={45} />
                <YAxis tickFormatter={tickPercent} />
                <Tooltip formatter={(v) => pct(Number(v))} />
                <Legend />
                <Line
                  dataKey="simple_return"
                  name="Simple"
                  stroke="var(--plot)"
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  dataKey="log_return"
                  name="Log"
                  stroke="var(--blue)"
                  strokeDasharray="4 3"
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <h3>
            Simple return distribution · session count by lower bin edge
            {verified ? "" : " · provisional"}
          </h3>
          <div className="analysis-chart">
            <ResponsiveContainer>
              <BarChart data={bins}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="lower"
                  tickFormatter={tickPercent}
                  minTickGap={24}
                />
                <YAxis allowDecimals={false} />
                <Tooltip
                  labelFormatter={(_, p) =>
                    p.length
                      ? pct(p[0].payload.lower) +
                        " to " +
                        pct(p[0].payload.upper)
                      : ""
                  }
                />
                <Bar
                  dataKey="count"
                  name="Sessions"
                  fill="var(--plot)"
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <details>
            <summary>
              Monthly and annual returns within the observed window
            </summary>
            <p>First and last periods can be partial.</p>
            <div className="table-scroll" tabIndex={0}>
              <table>
                <thead>
                  <tr>
                    <th>Period</th>
                    <th>Sessions</th>
                    <th>Simple return</th>
                  </tr>
                </thead>
                <tbody>
                  {s.periods.map((p) => (
                    <tr key={p.period}>
                      <td>{p.period}</td>
                      <td>{p.return_count}</td>
                      <td>{pct(p.simple_return)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      ) : (
        <p>No valid daily returns in the selected window.</p>
      )}
      <details>
        <summary>Reporting-year disclosures · tCO₂e</summary>
        {!carbon.length ? (
          <p>No matching reporting-year disclosures.</p>
        ) : (
          <div className="table-scroll" tabIndex={0}>
            <table>
              <thead>
                <tr>
                  <th>Year</th>
                  <th>Selected scope</th>
                  <th>Publication</th>
                  <th>Methodology and limitations</th>
                </tr>
              </thead>
              <tbody>
                {carbon.map((e) => (
                  <tr key={e.id}>
                    <td>{e.year}</td>
                    <td>{value(e.value)}</td>
                    <td>{e.disclosure_date ?? "Unknown"}</td>
                    <td>
                      {e.methodology} {e.issue}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </details>
    </>
  );
}
