import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  Building2,
  ChartNoAxesCombined,
  Leaf,
  Link2,
  ChevronRight,
  ChartPie,
  History,
  ChartScatter,
} from "lucide-react";
import { api } from "../services/api";
import { Dataset, Help, Intro, Retry, Status, type Mode } from "./Controls";
import { Provenance } from "./Observations";
import type { Quality, Company, CoverageStudy } from "../types/data";

const fmt = (n: number) => n.toLocaleString("en-GB");
const span = (years: number[]) =>
  years.length === 0
    ? "Unavailable"
    : years.length === 1
      ? String(years[0])
      : years[0] + "–" + years.at(-1);
const dateLabel = (date: string) =>
  new Date(date + "T00:00Z").toLocaleDateString("en-GB", {
    month: "short",
    year: "2-digit",
    timeZone: "UTC",
  });

function useCoverage(mode: Mode) {
  const [coverage, setCoverage] = useState<{
    quality: Quality;
    companies: Company[];
  } | null>(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const c = new AbortController();
    setError("");
    setCoverage(null);
    Promise.all([api.quality(mode, c.signal), api.companies("", c.signal)])
      .then(([quality, companies]) => {
        if (!c.signal.aborted)
          setCoverage({
            quality,
            companies: companies.filter(
              (i) => i.source.synthetic === (mode === "synthetic"),
            ),
          });
      })
      .catch((e) => {
        if (!c.signal.aborted) setError(String(e));
      });
    return () => c.abort();
  }, [mode, version]);
  return {
    coverage,
    state: error ? (
      <Retry error={error} retry={() => setVersion((v) => v + 1)} />
    ) : !coverage ? (
      <p role="status">Loading dataset coverage…</p>
    ) : null,
  };
}
function Readiness({ expanded = false }: { expanded?: boolean }) {
  const [checks, setChecks] = useState<
    {
      name: string;
      id: string;
      ready: boolean;
      detail: string;
      blockers: string[];
      icon: typeof ChartScatter;
    }[]
  >([]);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const c = new AbortController();
    setError("");
    Promise.all([
      api.readiness(c.signal),
      api.portfolioReadiness("real", c.signal),
      api.evaluationReadiness("real", c.signal),
    ])
      .then(([s, p, e]) => {
        if (c.signal.aborted) return;
        setChecks([
          {
            id: "analysis",
            icon: ChartScatter,
            name: "Statistical analysis",
            ready: s.correlation.coefficient_pearson !== null,
            detail:
              fmt(s.correlation.valid_pairs) +
              " eligible annual pairs · 2022–25 panel",
            blockers: s.blockers,
          },
          {
            id: "portfolio",
            icon: ChartPie,
            name: "Portfolio optimization",
            ready: p.status === "ready",
            detail:
              fmt(p.eligible_count) +
              " eligible securities · " +
              fmt(p.aligned_observations) +
              " aligned intervals",
            blockers: p.blockers,
          },
          {
            id: "evaluation",
            icon: History,
            name: "Historical evaluation",
            ready: e.status === "ready",
            detail: fmt(e.scheduled_periods) + " scheduled holding periods",
            blockers: e.blockers,
          },
        ]);
      })
      .catch((e) => {
        if (!c.signal.aborted) setError(String(e));
      });
    return () => c.abort();
  }, [version]);
  return (
    <article className="readiness">
      <div className="row">
        <h2>Research readiness</h2>
        <Help title="Eligibility checks">
          These checks use real corporate data. Annual pairs use a
          publication-aware panel. Portfolio and history checks use the default
          model windows. Each run checks your configuration again.
        </Help>
      </div>
      {error ? (
        <Retry error={error} retry={() => setVersion((v) => v + 1)} />
      ) : !checks.length ? (
        <p role="status">Checking research inputs…</p>
      ) : (
        checks.map(({ name, id, ready, icon: Icon, detail, blockers }) => (
          <div key={id} className="check">
            <a href={"#" + id}>
              <Icon size={19} />
              <div>
                <h3>{name}</h3>
                <span>{detail}</span>
              </div>
              <Status ready={ready}>{ready ? "Ready" : "Limited"}</Status>
              <ChevronRight size={16} />
            </a>
            {expanded && blockers.length > 0 && (
              <ul>
                {blockers.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            )}
          </div>
        ))
      )}
      {!expanded && (
        <a href="#quality" className="text-link">
          Inspect data quality <ArrowUpRight size={15} />
        </a>
      )}
    </article>
  );
}

function Rates({ quality: q }: { quality: Quality }) {
  const currencies = Object.keys(q.fx_currency_distribution).sort();
  const [currency, setCurrency] = useState(
    currencies.includes("CHF") ? "CHF" : currencies[0],
  );
  const [years, setYears] = useState(0);
  const [rows, setRows] = useState<{ date: string; rate: number }[] | null>(
    null,
  );
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  useEffect(() => {
    if (!currency) return;
    const c = new AbortController();
    setRows(null);
    setError("");
    api
      .fx(currency, c.signal)
      .then((data) => {
        if (!c.signal.aborted) setRows(data);
      })
      .catch((e) => {
        if (!c.signal.aborted) setError(String(e));
      });
    return () => c.abort();
  }, [currency, version]);
  const last = rows?.at(-1);
  const cutoff = last ? new Date(last.date + "T00:00Z") : null;
  if (cutoff) cutoff.setUTCFullYear(cutoff.getUTCFullYear() - years);
  const points =
    rows?.filter(
      (r) => !years || !cutoff || r.date >= cutoff.toISOString().slice(0, 10),
    ) ?? [];
  return (
    <article className="rates">
      <div className="row">
        <h2>ECB reference rates</h2>
        <Help title="Reference exchange rates">
          ECB quotes show currency units per euro on published dates. They
          document FX availability. Equity returns remain in native currencies.
          Periods end at the last available quote.
        </Help>
        {currency && (
          <label className="currency">
            <span className="sr">Quote currency</span>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
            >
              {currencies.map((c) => (
                <option value={c} key={c}>
                  EUR / {c}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {!currency ? (
        <p className="empty">No reference rates imported.</p>
      ) : error ? (
        <Retry error={error} retry={() => setVersion((v) => v + 1)} />
      ) : !rows ? (
        <p role="status">Loading reference rates…</p>
      ) : !last ? (
        <p>No quotes in this series.</p>
      ) : (
        <>
          <div className="row quote">
            <div>
              <strong>{last.rate.toFixed(4)}</strong> {currency} per EUR
            </div>
            <div className="segments" role="group" aria-label="FX history">
              {[1, 3, 5, 0].map((y) => (
                <button
                  type="button"
                  aria-pressed={years === y}
                  key={y}
                  onClick={() => setYears(y)}
                >
                  {y ? y + "Y" : "All"}
                </button>
              ))}
            </div>
          </div>
          <div
            className="chart"
            role="group"
            aria-label={"ECB reference rates in " + currency + " per euro"}
          >
            <ResponsiveContainer>
              <AreaChart
                data={points}
                margin={{ top: 8, right: 12, left: 2, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="fxFill" x1="0" x2="0" y1="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor="var(--plot)"
                      stopOpacity={0.2}
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--plot)"
                      stopOpacity={0.01}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="date"
                  tickFormatter={dateLabel}
                  minTickGap={34}
                />
                <YAxis width={48} domain={["auto", "auto"]} tickCount={5} />
                <Tooltip
                  formatter={(v) => [Number(v).toFixed(4), currency + " / EUR"]}
                />
                <Area
                  dataKey="rate"
                  type="linear"
                  stroke="var(--plot)"
                  strokeWidth={1.7}
                  dot={false}
                  fill="url(#fxFill)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-foot">
            <span>
              {fmt(points.length)} {points.length === 1 ? "quote" : "quotes"}
            </span>
            <span>
              {points[0]?.date} – {last.date}
            </span>
          </div>
        </>
      )}
    </article>
  );
}
function Metrics({ quality: q }: { quality: Quality }) {
  const sectors = Object.values(q.companies_by_sector).filter(Boolean).length;
  const entries = [
    {
      icon: Building2,
      label: "Companies",
      value: q.company_count,
      detail:
        sectors +
        (sectors === 1 ? " sector represented" : " sectors represented"),
    },
    {
      icon: ChartNoAxesCombined,
      label: "Closing prices",
      value: q.price_observations,
      detail:
        q.companies_with_prices +
        (q.companies_with_prices === 1
          ? " company with prices"
          : " companies with prices"),
    },
    {
      icon: Leaf,
      label: "Emission records",
      value: q.emission_observations,
      detail: "FY " + span(q.reporting_years),
    },
    {
      icon: Link2,
      label: "Daily matches",
      value: q.usable_matched_observations,
      detail: "Return and disclosure pairs",
    },
  ];
  return (
    <dl className="metrics">
      {entries.map(({ icon: Icon, label, value, detail }) => (
        <div key={label}>
          <dt>
            <Icon size={16} />
            {label}
          </dt>
          <dd>{fmt(value)}</dd>
          <dd>{detail}</dd>
        </div>
      ))}
    </dl>
  );
}
function Sectors({ quality: q }: { quality: Quality }) {
  const categories = Object.entries(q.companies_by_sector);
  return (
    <article>
      <div className="row">
        <h2>Sector coverage</h2>
        <Help title="Sector mapping">
          Company counts use research sector assignments. Price and disclosure
          counts measure record availability, including separate Scope 2 bases.
          Counts do not certify comparable histories.
        </Help>
      </div>
      <div className="table-scroll" tabIndex={0}>
        <table className="sectors">
          <thead>
            <tr>
              <th>Sector</th>
              <th>Companies</th>
              <th>Prices</th>
              <th>Disclosures</th>
            </tr>
          </thead>
          <tbody>
            {categories.map(([sector, count]) => {
              const firms = q.companies.filter((c) => c.sector === sector);
              return (
                <tr key={sector}>
                  <td>{sector}</td>
                  <td>
                    <div className="distribution">
                      <span>
                        <i
                          style={{
                            width: (100 * count) / (q.company_count || 1) + "%",
                          }}
                        />
                      </span>
                      {fmt(count)}
                    </div>
                  </td>
                  <td>{fmt(firms.reduce((n, f) => n + f.price_count, 0))}</td>
                  <td>
                    {fmt(firms.reduce((n, f) => n + f.emission_count, 0))}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </article>
  );
}
export function Overview() {
  const { coverage, state } = useCoverage("real");
  return (
    <>
      <Intro
        title="Research overview"
        description="Real corporate coverage and eligibility for carbon-aware portfolio research."
        action={
          <a href="#explorer" className="primary">
            Explore companies <ArrowUpRight size={16} />
          </a>
        }
      />
      {state}
      {coverage && (
        <>
          <Metrics quality={coverage.quality} />
          <div className="overview">
            <div className="stack">
              <Sectors quality={coverage.quality} />
              <Readiness />
            </div>
            <div className="stack">
              <Rates quality={coverage.quality} />
              <article>
                <div className="row">
                  <h2>Disclosure quality</h2>
                  <Help title="Disclosure status">
                    Count of non-missing Scope 1, 2 and 3 values. Separate Scope
                    2 bases can repeat Scope 1. These counts do not represent
                    unique observations for inference.
                  </Help>
                </div>
                <div className="statuses">
                  {Object.entries(coverage.quality.scope_status_counts).map(
                    ([k, v]) => (
                      <div key={k}>
                        <span>{k}</span>
                        <b>{fmt(v)}</b>
                      </div>
                    ),
                  )}
                  <div>
                    <span>Undated records</span>
                    <b>{fmt(coverage.quality.missing_publication_dates)}</b>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </>
      )}
    </>
  );
}
export function Quality() {
  const [mode, setMode] = useState<Mode>("real");
  const { coverage, state } = useCoverage(mode);
  const q = coverage?.quality;
  return (
    <>
      <Intro
        title="Data quality"
        description={
          mode === "real"
            ? "Review source coverage and eligibility before running a model."
            : "Synthetic CSV imports only. Model demonstrations use independent fixtures."
        }
        action={
          <Dataset mode={mode} label="Quality dataset" onChange={setMode} />
        }
      />
      {state}
      {q && (
        <>
          <Metrics quality={q} />
          <div className="stack">
            <article>
              <h2>Coverage by company</h2>
              <p>
                Missing scope counts refer to blank cells in imported rows. A
                company with no rows has no measured coverage.
                {mode === "real" &&
                  " Index snapshots only describe their stated dates. Expand a company below for dates and source details."}
              </p>
              <div className="table-scroll" tabIndex={0}>
                <table>
                  <thead>
                    <tr>
                      <th>Company</th>
                      <th>First / last close</th>
                      <th>Prices</th>
                      <th>Disclosure years</th>
                      <th>
                        Missing
                        <br />
                        S1 / S2 / S3
                      </th>
                      <th>Undated</th>
                      <th>Unsupported units</th>
                      <th>Index snapshots</th>
                    </tr>
                  </thead>
                  <tbody>
                    {q.companies.map((c) => (
                      <tr key={c.company_id}>
                        <td>
                          {coverage.companies.find((f) => f.id === c.company_id)
                            ?.name ?? c.company_id}
                        </td>
                        <td className="date-list">
                          {c.price_start ? (
                            <>
                              {c.price_start}
                              <br />
                              {c.price_end}
                            </>
                          ) : (
                            "Unavailable"
                          )}
                        </td>
                        <td>{fmt(c.price_count)}</td>
                        <td>{c.years.join(", ") || "Unavailable"}</td>
                        <td>
                          {c.emission_count
                            ? ["scope1", "scope2", "scope3"]
                                .map((s) => c.missing_scope_values[s])
                                .join(" / ")
                            : "—"}
                        </td>
                        <td>{c.missing_publication_dates}</td>
                        <td>{c.unsupported_unit_records}</td>
                        <td>{c.membership_snapshots}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {!q.company_count && (
                <p>No imported companies in this dataset.</p>
              )}
              <p>
                {fmt(q.rejected_import_attempts)} rejected batches ·{" "}
                {fmt(q.rejected_import_rows)} rejected rows
              </p>
              {mode === "real" && (
                <p>
                  {fmt(q.fx_observations)} ECB quotes{" "}
                  {q.fx_start && "· " + q.fx_start + " – " + q.fx_end}
                </p>
              )}
            </article>
            {mode === "real" && q.company_count > 0 && <Study />}
            <div className="overview">
              <article>
                <h2>Sources and exclusions</h2>
                {coverage.companies.map((c) => (
                  <details key={c.id}>
                    <summary>{c.name}</summary>
                    <Provenance source={c.source} />
                    {q.companies
                      .find((row) => row.company_id === c.id)
                      ?.membership_evidence?.map((record) => (
                        <p
                          key={[
                            record.index_name,
                            record.as_of,
                            record.manifest_sha256,
                          ].join("/")}
                        >
                          {record.index_name} · snapshot on {record.as_of}
                          {record.manifest_sha256 &&
                            " · source " + record.manifest_sha256.slice(0, 12)}
                        </p>
                      ))}
                    {Object.entries(
                      q.companies.find((f) => f.company_id === c.id)
                        ?.return_exclusions ?? {},
                    ).map(([reason, n]) => (
                      <p key={reason}>
                        {reason} · {n}
                      </p>
                    ))}
                    <a
                      className="text-link"
                      href={"#explorer?company=" + c.id + "&mode=" + mode}
                    >
                      Inspect observations <ArrowUpRight size={15} />
                    </a>
                  </details>
                ))}
                <ul>
                  {q.notes.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              </article>
              {mode === "real" ? (
                <Readiness expanded />
              ) : (
                <Sectors quality={q} />
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}

function Study() {
  const [study, setStudy] = useState<CoverageStudy>();
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setError("");
    api
      .coverageStudy(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setStudy(result);
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(String(e));
      });
    return () => controller.abort();
  }, [attempt]);
  if (error)
    return <Retry error={error} retry={() => setAttempt((n) => n + 1)} />;
  if (!study) return <p role="status">Checking dated observations…</p>;
  const rows = study.prior_disclosures;
  const years = [...new Set(rows.map((r) => r.year))];
  const sectors = [...new Set(rows.map((r) => r.sector))];
  return (
    <>
      <article>
        <h2>Disclosures available before 1 January</h2>
        <p>
          Across {fmt(study.issuer_years)} distinct issuer-years, each cell
          counts companies with at least one earlier disclosure covering Scope 1
          and market-based Scope 2. Estimates count. Comparability and
          eligibility require separate review.
        </p>
        <div className="table-scroll" tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th>Sector</th>
                {years.map((year) => (
                  <th key={year}>{year}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sectors.map((sector) => (
                <tr key={sector}>
                  <td>{sector}</td>
                  {years.map((year) => {
                    const row = rows.find(
                      (r) => r.sector === sector && r.year === year,
                    );
                    return (
                      <td key={year}>
                        {row?.companies
                          ? row.both_market + " / " + row.companies
                          : "—"}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
      <article>
        <h2>Year-end price changes</h2>
        <p>
          Each change compares two closing prices from one listing and source.
          The calculation adds no dividends. The provider may have restated
          historical prices. These changes stay out of the portfolio model.
        </p>
        {study.price_changes.length ? (
          <div className="table-scroll" tabIndex={0}>
            <table>
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Unit</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Change</th>
                  <th>Log ratio</th>
                </tr>
              </thead>
              <tbody>
                {study.price_changes.map((r) => (
                  <tr key={r.isin + r.end}>
                    <td>{r.company}</td>
                    <td>{r.currency}</td>
                    <td>{r.start}</td>
                    <td>{r.end}</td>
                    <td>{(100 * r.simple_price_change).toFixed(3)}%</td>
                    <td>{r.log_price_change.toFixed(5)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty">
            The complete reviewed year-end series is unavailable.
          </p>
        )}
      </article>
    </>
  );
}
