import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import type { Company, Emission, Price } from "../types/data";
import { api } from "../services/api";
import { Observations, Provenance } from "./Observations";
import { Dataset, Intro, Retry, type Mode } from "./Controls";

export default function Explorer() {
  const query = new URLSearchParams(location.hash.split("?")[1]);
  const [mode, setMode] = useState<Mode>(
    query.get("mode") === "synthetic" ? "synthetic" : "real",
  );
  const [sector, setSector] = useState("");
  const [search, setSearch] = useState("");
  const [companies, setCompanies] = useState<Company[] | null>(null);
  const [id, setId] = useState<number | null>(
    Number(query.get("company")) || null,
  );
  const [version, setVersion] = useState(0);
  const [error, setError] = useState("");
  const [failure, setFailure] = useState("");
  const [data, setData] = useState<{
    id: number;
    prices: Price[];
    emissions: Emission[];
  } | null>(null);
  useEffect(() => {
    const c = new AbortController();
    setCompanies(null);
    setError("");
    api
      .companies(sector, c.signal)
      .then((rows) => {
        if (!c.signal.aborted)
          setCompanies(
            rows.filter((r) => r.source.synthetic === (mode === "synthetic")),
          );
      })
      .catch((e) => {
        if (!c.signal.aborted) setError(String(e));
      });
    return () => c.abort();
  }, [sector, mode, version]);
  const firms = companies?.filter((c) =>
    [c.name, c.isin, c.ticker].some((v) =>
      v.toLowerCase().includes(search.trim().toLowerCase()),
    ),
  );
  const selected = firms?.find((c) => c.id === id) ?? firms?.[0];
  useEffect(() => {
    setData(null);
    setFailure("");
    if (!selected) return;
    const c = new AbortController();
    Promise.all([
      api.prices(selected.id, c.signal),
      api.emissions(selected.id, c.signal),
    ])
      .then(([prices, emissions]) => {
        if (!c.signal.aborted)
          setData({
            id: selected.id,
            prices: prices.filter(
              (p) => p.source.synthetic === selected.source.synthetic,
            ),
            emissions: emissions.filter(
              (e) => e.source.synthetic === selected.source.synthetic,
            ),
          });
      })
      .catch((e) => {
        if (!c.signal.aborted) setFailure(String(e));
      });
    return () => c.abort();
  }, [selected]);
  return (
    <>
      <Intro
        title="Company explorer"
        description={
          mode === "real"
            ? "Inspect listed securities, price observations and original disclosures."
            : "Synthetic CSV examples for testing the import workflow."
        }
        action={
          <Dataset
            mode={mode}
            label="Explorer dataset"
            onChange={(m) => {
              setMode(m);
              setSector("");
              setSearch("");
              setId(null);
            }}
          />
        }
      />
      <div className="workspace">
        <aside>
          <label className="search">
            <span className="sr">Search companies</span>
            <Search size={16} />
            <input
              type="search"
              placeholder="Name, ticker or ISIN"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <label>
            <span className="sr">Sector</span>
            <select value={sector} onChange={(e) => setSector(e.target.value)}>
              <option value="">All sectors</option>
              {["Energy", "Industrials", "Pharmaceuticals"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          {firms ? (
            <>
              <div className="group">
                {firms.length} {firms.length === 1 ? "company" : "companies"}
              </div>
              <nav aria-label="Companies">
                {firms.map((c) => (
                  <button
                    key={c.id}
                    aria-pressed={selected?.id === c.id}
                    onClick={() => setId(c.id)}
                  >
                    <strong>{c.name}</strong>
                    <span>
                      {c.ticker} · {c.sector}
                    </span>
                  </button>
                ))}
              </nav>
            </>
          ) : (
            !error && <p role="status">Loading companies…</p>
          )}
        </aside>
        <div className="stack">
          {error && (
            <Retry error={error} retry={() => setVersion((v) => v + 1)} />
          )}
          {firms && !firms.length && (
            <p className="empty">
              No companies match these filters. Check your search, sector or
              imported dataset.
            </p>
          )}
          {selected && (
            <>
              <article className="company">
                <div className="row">
                  <h2>{selected.name}</h2>
                  <span className="ticker">{selected.ticker}</span>
                </div>
                <p>
                  {selected.sector} · {selected.exchange} · {selected.currency}{" "}
                  · ISIN {selected.isin}
                </p>
                <details>
                  <summary>Classification and source</summary>
                  {selected.original_sector && (
                    <p>
                      Original classification · {selected.original_sector} (
                      {selected.classification_system ?? "taxonomy unavailable"}
                      )<br />
                      {selected.sector_mapping_notes}
                    </p>
                  )}
                  <Provenance source={selected.source} />
                </details>
              </article>
              {failure ? (
                <Retry error={failure} retry={() => setVersion((v) => v + 1)} />
              ) : data && data.id === selected.id ? (
                <Observations key={selected.id} {...data} />
              ) : (
                <p role="status">Loading observations…</p>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
