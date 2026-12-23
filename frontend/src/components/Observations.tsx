import { useState } from "react";
import { Help } from "./Controls";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import type { Price, Emission, Source } from "../types/data";

function DisclosureNotes({ text }: { text?: string | null }) {
  if (!text) return <>No quality notes supplied.</>;
  const credit = text.match(
    /https:\/\/carbon3\.net\/data\/companies\/[a-z0-9-]+/i,
  );
  if (!credit || credit.index === undefined) return <>{text}</>;
  return (
    <>
      {text.slice(0, credit.index)}
      <a href={credit[0]} rel="noreferrer" target="_blank">
        company data page
      </a>
      {text.slice(credit.index + credit[0].length)}
    </>
  );
}

export function Provenance({ source }: { source: Source }) {
  return (
    <p className="provenance">
      <strong>
        {source.synthetic
          ? "Synthetic demonstration"
          : "Real data · verification required"}
      </strong>{" "}
      · {source.name}
      <br />
      <span>
        Reference: {source.reference} · Imported{" "}
        {new Date(source.imported_at).toLocaleDateString()}
      </span>
      {source.retrieved_at && (
        <>
          <br />
          Retrieved {new Date(source.retrieved_at).toISOString()}
        </>
      )}
      {source.license_reference && (
        <>
          <br />
          Usage terms: {source.license_reference}
        </>
      )}
      {source.notes && (
        <>
          <br />
          {source.notes}
        </>
      )}
    </p>
  );
}
export function Observations({
  prices,
  emissions,
}: {
  prices: Price[];
  emissions: Emission[];
}) {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [adjusted, setAdjusted] = useState(false);
  const visible = prices.filter(
    (p) => (!start || p.date >= start) && (!end || p.date <= end),
  );
  // Separate sources, currencies and methodologies; never connect incompatible series.
  const priceGroups = group(
    visible,
    (p) => `${p.source.id} / ${p.currency} / ${p.adjustment_method}`,
  );
  const emissionGroups = group(
    emissions,
    (e) => `${e.source.id} / ${e.units} / ${e.methodology} / ${e.scope2_basis}`,
  );
  return (
    <>
      <article>
        <div className="row">
          <h2>Closing prices</h2>
          <Help title="Reading the price chart">
            Dots are observations on actual trading dates in the reported
            currency. Sparse observations are displayed without connecting
            lines. Blank adjusted prices are never replaced with closes.
          </Help>
        </div>
        {prices.length > 0 && (
          <div className="date-range">
            <label>
              From
              <input
                type="date"
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
            </label>
            <label>
              Through
              <input
                type="date"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
              />
            </label>
            <label>
              Price basis
              <select
                value={adjusted ? "adjusted" : "raw"}
                onChange={(e) => setAdjusted(e.target.value === "adjusted")}
              >
                <option value="raw">Close</option>
                <option value="adjusted">Adjusted close</option>
              </select>
            </label>
            <button
              onClick={() => {
                setStart("");
                setEnd("");
              }}
            >
              Reset dates
            </button>
          </div>
        )}
        {prices.length > 0 && !visible.length && (
          <p className="empty">
            {start && end && start > end
              ? "Choose a start date before the end date."
              : "No observations in this date range."}
          </p>
        )}
        {!prices.length && (
          <p className="empty">No price observations available.</p>
        )}
        {[...priceGroups].map(([key, rows]) => {
          const sparse =
            rows.length < 10 ||
            rows.some(
              (r, i) =>
                i > 0 &&
                Date.parse(r.date) - Date.parse(rows[i - 1].date) >
                  7 * 86400000,
            );
          return (
            <div key={key}>
              <h3>
                {rows[0].currency} · {rows.length} closing dates{" "}
                {sparse ? "· sparse observations" : ""}
              </h3>
              {adjusted && rows.every((r) => r.adjusted_close === null) ? (
                <p className="empty">
                  Adjusted prices unavailable for this source and period.
                </p>
              ) : (
                <div
                  className="chart"
                  role="img"
                  aria-label="Closing price chart"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={rows.map((r) => ({
                        ...r,
                        time: Date.parse(r.date),
                      }))}
                      margin={{ top: 8, right: 14, left: 0, bottom: 0 }}
                    >
                      <CartesianGrid vertical={false} />
                      <XAxis
                        dataKey="time"
                        type="number"
                        domain={["dataMin", "dataMax"]}
                        minTickGap={30}
                        tickFormatter={(v) =>
                          new Date(v).toISOString().slice(0, 10)
                        }
                      />
                      <YAxis domain={["auto", "auto"]} />
                      <Tooltip
                        labelFormatter={(v) =>
                          new Date(Number(v)).toISOString().slice(0, 10)
                        }
                      />
                      <Line
                        dataKey={adjusted ? "adjusted_close" : "close"}
                        name={
                          (adjusted ? "Adjusted close · " : "Close · ") +
                          rows[0].currency
                        }
                        stroke="var(--plot)"
                        strokeWidth={sparse ? 0 : 2}
                        dot={
                          sparse
                            ? { r: 4, strokeWidth: 1, fill: "var(--plot)" }
                            : false
                        }
                        isAnimationActive={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
              <details>
                <summary>Price source and adjustments</summary>
                <Provenance source={rows[0].source} />
                <p className="provenance">
                  Adjustment metadata: {rows[0].adjustment_method ?? "unknown"}
                </p>
              </details>
              <details>
                <summary>Price observations</summary>
                <div className="table-scroll" tabIndex={0}>
                  <table>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Close</th>
                        <th>Adjusted close</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((p) => (
                        <tr key={p.date}>
                          <td>{p.date}</td>
                          <td>{p.close}</td>
                          <td>{p.adjusted_close ?? "Unavailable"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </div>
          );
        })}
      </article>
      <article>
        <h2>Carbon emissions</h2>
        <p>Scopes remain separate. Missing disclosures are never zero.</p>
        {!emissions.length && (
          <p className="empty">
            No emissions observations available for this company.
          </p>
        )}
        {[...emissionGroups].map(([key, rows]) => (
          <div key={key}>
            <h3>
              {rows[0].units} · {rows[0].methodology} · Scope 2{" "}
              {rows[0].scope2_basis ?? "unknown"}
            </h3>
            <div
              className="chart"
              role="img"
              aria-label="Emissions by scope chart"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={rows} maxBarSize={46}>
                  <CartesianGrid vertical={false} />
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="year" />
                  <YAxis
                    width={67}
                    tickFormatter={(n) =>
                      Intl.NumberFormat("en", { notation: "compact" }).format(n)
                    }
                  />
                  <Tooltip />
                  <Legend />
                  {["scope1", "scope2", "scope3"].map((scope, i) => (
                    <Bar
                      key={scope}
                      dataKey={scope}
                      name={`Scope ${i + 1}`}
                      fill={["var(--plot)", "var(--blue)", "var(--ochre)"][i]}
                      isAnimationActive={false}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
            <details>
              <summary>Disclosure source</summary>
              <Provenance source={rows[0].source} />
            </details>
            <div className="table-scroll" tabIndex={0}>
              <table>
                <thead>
                  <tr>
                    <th>Year</th>
                    <th>Scope 1</th>
                    <th>Scope 2</th>
                    <th>Scope 3</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((e) => (
                    <tr key={e.year}>
                      <td>{e.year}</td>
                      {[e.scope1, e.scope2, e.scope3].map((v, i) => (
                        <td key={i}>
                          {v === null
                            ? "Unavailable"
                            : `${v.toLocaleString()} (${[e.scope1_status, e.scope2_status, e.scope3_status][i] ?? "unknown"})`}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {rows.map((e) => (
              <p key={e.year} className="provenance">
                {e.year}: <DisclosureNotes text={e.notes} />
                <br />
                {e.disclosure_date
                  ? `Disclosure date: ${e.disclosure_date}`
                  : "Publication date unavailable; excluded from point-in-time analysis."}
                {e.disclosure_reference && (
                  <>
                    <br />
                    Disclosure: {e.disclosure_reference}
                  </>
                )}
              </p>
            ))}
          </div>
        ))}
      </article>
    </>
  );
}

function group<T>(rows: T[], key: (row: T) => string): Map<string, T[]> {
  const result = new Map<string, T[]>();
  for (const row of rows) {
    const k = key(row);
    const bucket = result.get(k);
    if (bucket) bucket.push(row);
    else result.set(k, [row]);
  }
  return result;
}
