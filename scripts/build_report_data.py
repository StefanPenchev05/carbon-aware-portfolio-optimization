"""Reproduce the 22 December corporate tables, issuer register and vector figures.

Only the private audit and the real research run enter these figures. The resulting
files contain counts, public issuer names and aggregate statistics, never raw quotes
or issuer-level emissions values. Run from a checkout with the authorized sources.
"""

import argparse
import hashlib
import json
import re
from pathlib import Path
from tempfile import TemporaryDirectory

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from matplotlib.ticker import PercentFormatter

ROOT = Path(__file__).resolve().parents[1]
PRIVATE = ROOT / "data/private"
AUDIT = PRIVATE / "december_audit_v1"
RUN = PRIVATE / "research-runs/winter-expansion-2026-12-22"
MARKET = PRIVATE / "december_market_v1"
SECTORS = ("Energy", "Industrials", "Pharmaceuticals")
NAVY, TEAL, SKY, GOLD, GRID = "#213C59", "#006C60", "#A9CFDB", "#A45415", "#D7E1E5"
KEY = ["isin", "year"]


def check(ok, message):
    if not ok:
        raise ValueError(message)


def read(path):
    return json.loads(path.read_text())


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def sources():
    m = read(RUN / "manifest.json")
    check(
        m["configuration"]["data_mode"] == "real"
        and m["status"] == "INSUFFICIENT_DATA",
        "Unexpected study or eligibility outcome",
    )
    check(
        m["source_manifest_hashes"] == read(AUDIT / "sources.json"),
        "Private source versions changed",
    )
    for rel, expected in m["source_manifest_hashes"].items():
        check(sha(ROOT / rel) == expected, f"Source manifest changed: {rel}")
    for folder, hashes in [
        (AUDIT, read(AUDIT / "checksums.json")),
        (RUN, m["output_hashes"]),
    ]:
        for name, expected in hashes.items():
            check(sha(folder / name) == expected, f"Changed input {name}")
    market = read(MARKET / "manifest.json")
    for name in ("security-audit.csv", "large-moves.json"):
        check(
            sha(MARKET / name) == market["raw_files"][name],
            f"Changed market check {name}",
        )
    c = pd.read_csv(AUDIT / "companies.csv")
    e = pd.read_csv(AUDIT / "reported-scopes.csv")
    p = pd.read_csv(AUDIT / "year-end-prices.csv")
    london = pd.read_csv(RUN / "year_end_changes.csv")
    q = read(RUN / "quality.json")
    check(
        not q["synthetic"]
        and len(c) == q["company_count"] == 151
        and c["isin"].is_unique,
        "Wrong cohort",
    )
    check(
        len(e) == q["emission_observations"] == 328
        and c.price_rows.sum() == q["price_observations"] == 254792,
        "Record counts disagree",
    )
    check(
        c.distinct_days.sum() == 254765 and c.adjusted_rows.sum() == 210714,
        "Price coverage changed",
    )
    check(
        c.reporting_years.sum() == 247 and c.dated_years.sum() == 87,
        "Issuer-year counts disagree",
    )
    check(
        c.scope_rows.sum() == len(e) and set(e["isin"]) <= set(c["isin"]),
        "Unknown issuer",
    )
    check(
        e.disclosure_date.isna().sum() == q["missing_publication_dates"] == 182,
        "Date counts disagree",
    )
    check(
        q["usable_matched_observations"] == 14208 and q["fx_observations"] == 10728,
        "Quality counts changed",
    )
    check(
        sum(v["membership_snapshots"] for v in q["companies"]) == 152,
        "Snapshot count changed",
    )
    check(
        len(e.drop_duplicates(KEY + ["scope2_basis"])) == len(e),
        "Conflicting basis records",
    )
    check(
        len(e.drop_duplicates(KEY + ["manifest_sha256"])) == 247,
        "Overlapping source vintages",
    )
    for df in [p, london]:
        df["year"] = df.end.str[:4].astype(int)
        df["pct"] = 100 * df.simple_price_change
        check(
            not df.duplicated(KEY).any() and set(df["isin"]) <= set(c["isin"]),
            "Invalid price panel",
        )
    check(
        np.allclose(
            p.simple_price_change, p.end_close / p.start_close - 1, rtol=0, atol=1e-12
        ),
        "Price ratios disagree",
    )
    subset = london.merge(p, on=["isin", "start", "end"], validate="one_to_one")
    check(
        len(subset) == len(london) == 72
        and np.allclose(subset.pct_x, subset.pct_y, rtol=0, atol=1e-10),
        "London observations must be a strict subset",
    )
    check(
        len(p) == 716 and p["isin"].nunique() == 147 and london["isin"].nunique() == 24,
        "Changed panel size",
    )
    sec = pd.read_csv(MARKET / "security-audit.csv")
    check(
        len(sec) == 150
        and sec.venue.nunique() == 15
        and sec.rows.sum() == 254761
        and sec.missing_sessions_within_span.sum() == 18
        and len(read(MARKET / "large-moves.json")) == 21,
        "Market coverage changed",
    )
    overlaps = pd.read_csv(AUDIT / "source-comparison.csv")
    check(
        len(overlaps) == 27 and overlaps.agrees_within_0001.sum() == 24,
        "Overlap counts changed",
    )
    stats = read(RUN / "statistics.json")
    check(
        stats["valid_pairs"] == 0
        and sum(stats["exclusions"].values()) == 604
        and all(
            stats["coefficient_" + coef] is None for coef in ("pearson", "spearman")
        ),
        "Review updated analysis",
    )
    check(
        read(RUN / "portfolio.json")["readiness"]["eligible_count"] == 0
        and read(RUN / "evaluation.json")["readiness"]["scheduled_periods"] == 0,
        "Review updated portfolio results",
    )
    return c, e, p, london


def basis_analysis(e):
    eligible = e.dropna(subset=["scope1_tco2e", "scope2_tco2e"])
    market = eligible[eligible.scope2_basis == "market-based"].copy()
    local = eligible[eligible.scope2_basis == "location-based"]
    paired = market.merge(local, on=KEY, validate="one_to_one", suffixes=("_m", "_l"))
    for field in (
        "scope1_tco2e",
        "manifest_sha256",
        "methodology",
        "disclosure_reference",
        "disclosure_date",
        "units",
    ):
        check(
            paired[field + "_m"].equals(paired[field + "_l"]),
            f"Mismatched vintages or values in {field}",
        )
    denom = paired.scope1_tco2e_l + paired.scope2_tco2e_l
    check((denom > 0).all(), "Undefined percentage change")
    paired["gap"] = 100 * (paired.scope2_tco2e_m - paired.scope2_tco2e_l) / denom
    paired["reported"] = (
        paired[[f"scope{i}_status_{b}" for i in (1, 2) for b in ("l", "m")]]
        .eq("reported")
        .all(axis=1)
    )
    check(
        len(paired) == 77 and paired["isin"].nunique() == 26,
        "Scope 2 comparison changed",
    )
    return market, paired


def row(*cells):
    return " & ".join(map(str, cells)) + r" \\"


def macro(name, rows):
    return "\\newcommand{\\" + name + "}{%\n" + "\n".join(rows) + "\n}\n"


def annual_table(c, e, market, paired, p, london, out):
    content = (
        "% Generated by scripts/build_report_data.py from the 22 December 2026 audit.\n"
    )
    firms = []
    for s, group in [(s, c[c.sector == s]) for s in SECTORS] + [("Total", c)]:
        if s == "Total":
            firms.append(r"\midrule")
        firms.append(
            row(
                s,
                len(group),
                f"{group.price_rows.sum():,}",
                (group.adjusted_rows > 0).sum(),
                (group.scope_rows > 0).sum(),
                group.scope_rows.sum(),
                group.reporting_years.sum(),
                (group.dated_years > 0).sum(),
                group.dated_years.sum(),
            )
        )
    content += macro("CohortRows", firms)
    annual = e.groupby("year").agg(firms=("isin", "nunique"), records=("isin", "size"))
    dated = e.dropna(subset=["disclosure_date"]).groupby("year")["isin"].nunique()
    check((annual.firms >= dated).all() and dated.sum() == 87, "Dated totals changed")
    ar = []
    for y, g in e.groupby("year"):
        ar.append(
            row(
                y,
                len(g),
                g["isin"].nunique(),
                dated[y],
                sum(g.scope2_basis == "market-based"),
                sum(g.scope2_basis == "location-based"),
                sum(g.scope2_basis == "unknown"),
                g[g.scope3.notna()]["isin"].nunique(),
            )
        )
    content += macro("InventoryRows", ar)
    cutoffs = pd.read_csv(RUN / "disclosure_availability.csv")
    available = []
    for y, g in cutoffs.groupby("year"):
        published = market[market.disclosure_date.fillna("unknown") < f"{y}-01-01"]
        prior = (
            published.sort_values("year")
            .drop_duplicates("isin", keep="last")
            .merge(
                c[["isin", "adjusted_rows", "currency"]],
                on="isin",
                validate="one_to_one",
            )
        )
        counts = prior.groupby("sector").size().reindex(SECTORS, fill_value=0)
        check(
            np.array_equal(
                counts, g.set_index("sector").loc[list(SECTORS), "both_market"]
            ),
            "January eligibility differs from research runner",
        )
        prior_adj = prior[prior.adjusted_rows > 0]
        available.append(row(y, *counts, len(prior), len(prior_adj)))
        print(
            "Prior carbon + adjusted field",
            y,
            prior_adj.currency.value_counts().to_dict(),
        )
    content += macro("CutoffRows", available)
    summary = []
    for label, subset in [
        ("All pairs", paired),
        ("Reported only", paired[paired.reported]),
        ("Dated only", paired[paired.disclosure_date_m.notna()]),
        (
            "Latest per issuer",
            paired.sort_values("year").drop_duplicates("isin", keep="last"),
        ),
    ]:
        v = subset.gap
        summary.append(
            row(
                label,
                len(v),
                sum(v < 0),
                sum(v == 0),
                sum(v > 0),
                f"${v.median():+.1f}$",
            )
        )
    content += macro("BasisRows", summary)
    print(
        "Within-year median and quartiles",
        paired.gap.quantile([0.25, 0.50, 0.75]).tolist(),
    )
    balanced = p[p.groupby("isin").year.transform("size") == 5]
    check(balanced["isin"].nunique() == 139, "Balanced cohort changed")

    def value(x):
        return f"${x:+.2f}$" if pd.notna(x) else r"\textemdash"

    price = []
    for y, g in p.groupby("year"):
        v = g.pct
        price.append(
            row(
                y,
                len(v),
                int((v > 0).sum()),
                value(v.quantile(0.25)),
                value(v.median()),
                value(v.quantile(0.75)),
                value(balanced.loc[balanced.year == y, "pct"].median()),
                value(london.loc[london.year == y, "pct"].median()),
            )
        )
    content += macro("EndpointRows", price)
    (out / "real-tables.tex").write_text(content)
    return annual, dated


def charts(annual, dated, paired, p, out):
    plt.rcParams.update(
        {
            "font.size": 8,
            "axes.labelcolor": NAVY,
            "axes.titlecolor": NAVY,
            "text.color": NAVY,
            "xtick.color": NAVY,
            "ytick.color": NAVY,
            "axes.spines.top": False,
            "axes.spines.right": False,
            "axes.spines.left": False,
            "axes.spines.bottom": False,
            "axes.axisbelow": True,
            "axes.titlesize": 9,
            "axes.titleweight": "bold",
            "xtick.major.size": 0,
            "ytick.major.size": 0,
            "legend.frameon": False,
            "font.family": "DejaVu Sans",
            "pdf.fonttype": 42,
        }
    )

    def save(fig, name):
        fig.savefig(out / name, metadata={"CreationDate": None, "ModDate": None})
        plt.close(fig)

    fig, ax = plt.subplots(figsize=(3.27, 2.04))
    fig.subplots_adjust(left=0.105, right=0.985, top=0.88, bottom=0.15)
    ax.grid(axis="y", color=GRID, linewidth=0.55)
    ax.bar(annual.index, dated, color=TEAL, label="Dated", width=0.68)
    ax.bar(
        annual.index,
        annual.firms - dated,
        bottom=dated,
        color=SKY,
        label="Date unknown",
        width=0.68,
    )
    for y, v in annual.firms.items():
        ax.text(y, v + 1.5, str(v), ha="center", va="bottom", weight="bold")
        ax.text(
            y,
            dated[y] / 2,
            str(dated[y]),
            va="center",
            ha="center",
            color="white",
            weight="bold",
            fontsize=7.1,
        )
    ax.set(ylim=(0, 89), yticks=[0, 20, 40, 60, 80], xticks=annual.index)
    ax.legend(
        loc="upper left",
        bbox_to_anchor=(-0.05, 1.21),
        ncol=2,
        handlelength=1,
        handletextpad=0.45,
        columnspacing=1.1,
    )
    save(fig, "real-coverage.pdf")

    fig, ax = plt.subplots(figsize=(3.27, 2.06))
    fig.subplots_adjust(left=0.115, right=0.965, top=0.87, bottom=0.24)
    v = paired.gap
    bins = np.arange(-90, 41, 10)
    hist, _ = np.histogram(v[v != 0], bins)
    check(hist.sum() == len(v[v != 0]), "Gap outside histogram limits")
    ax.grid(axis="y", color=GRID, linewidth=0.55)
    ax.bar(bins[:-1] + 5, hist, width=8.8, color=np.where(bins[:-1] < 0, TEAL, GOLD))
    ax.axvline(0, color=NAVY, lw=0.8)
    ax.set(
        xlim=(-91, 41),
        ylim=(0, 21),
        yticks=[0, 5, 10, 15, 20],
        xticks=[-80, -60, -40, -20, 0, 20, 40],
        xlabel="Difference in combined emissions (%)",
    )
    ax.text(
        0.01,
        1.06,
        f"{sum(v < 0)} lower",
        color=TEAL,
        weight="bold",
        transform=ax.transAxes,
    )
    ax.text(
        0.99,
        1.06,
        f"{sum(v > 0)} higher",
        color=GOLD,
        weight="bold",
        ha="right",
        transform=ax.transAxes,
    )
    ax.text(0.47, 1.06, f"{sum(v == 0)} ties", ha="center", transform=ax.transAxes)
    save(fig, "real-basis.pdf")

    fig, axs = plt.subplots(ncols=3, figsize=(6.76, 2.18), sharex=True)
    fig.subplots_adjust(left=0.063, right=0.985, bottom=0.14, top=0.84, wspace=0.31)
    for ax, s, color in zip(axs, SECTORS, [GOLD, NAVY, TEAL], strict=True):
        group = p.loc[p.sector == s].groupby("year").pct
        years = group.size().index
        median = group.median()
        print(s, "median price changes", median.round(2).tolist())
        ax.grid(axis="x", color=GRID, lw=0.6)
        ax.axvline(0, color="#7E93A4", lw=0.9)
        ax.hlines(
            years,
            group.quantile(0.25),
            group.quantile(0.75),
            color=color,
            lw=2.1,
            alpha=0.72,
        )
        ax.scatter(
            median,
            years,
            s=36,
            edgecolor="white",
            linewidth=0.65,
            color=color,
            zorder=3,
        )
        ax.set(
            yticks=years,
            ylim=(2025.47, 2020.53),
            xticks=[-20, 0, 20, 40],
            xlim=(-32, 50),
        )
        ax.set_title(s, loc="left", pad=6)
        ax.xaxis.set_major_formatter(PercentFormatter(100, decimals=0))
    save(fig, "real-prices.pdf")


def issuer_index(c, e, out):
    def name(x):
        return re.sub(r"([&%$#_{}])", r"\\\1", x)

    marks = e.assign(dated=e.disclosure_date.notna()).groupby(KEY).dated.max().to_dict()
    table = c.sort_values("name", key=lambda x: x.str.casefold()).reset_index(drop=True)
    lines = ["% Generated by scripts/build_report_data.py. Coverage indicators only."]
    for start in range(0, len(table), 38):
        if start % 76 == 0:
            lines.append(r"\registerpage{" + ("1" if start == 0 else "2") + "}")
        else:
            lines.append(r"\hfill%")
        lines.append(
            r"\begin{minipage}[t]{.484\linewidth}\begin{tabular*}{\linewidth}{@{\extracolsep{\fill}}lcr*{6}{c}@{}}\toprule"
        )
        lines.append(row("Issuer", "S", "Prices", *range(20, 26)))
        lines.append(r"\midrule")
        for i, r in enumerate(table.iloc[start : start + 38].itertuples()):
            codes = []
            for year in range(2020, 2026):
                key = (r.isin, year)
                codes.append(
                    (r"\datedcell" if marks[key] else r"\undatedcell")
                    if key in marks
                    else r"\emptycell"
                )
            if i and i % 5 == 0:
                lines.append(r"\addlinespace[2.5pt]")
            prices = f"{r.price_rows:,}" + (
                r"\textsuperscript{*}" if not r.adjusted_rows else ""
            )
            lines.append(row(name(r.name), r.sector[0], prices, *codes))
        lines.append(r"\bottomrule\end{tabular*}\end{minipage}%")
        if start % 76 == 38:
            lines.append(r"\par\endgroup")
    text = "\n".join(lines) + "\n"
    check(
        text.count(r"\datedcell") == 87 and text.count(r"\undatedcell") == 160,
        "Calendar markers disagree",
    )
    (out / "issuer-index.tex").write_text(text)


def run(out):
    c, e, p, london = sources()
    market, paired = basis_analysis(e)
    annual, dated = annual_table(c, e, market, paired, p, london, out)
    issuer_index(c, e, out)
    charts(annual, dated, paired, p, out)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--check",
        action="store_true",
        help="Recompute without changing the report assets",
    )
    parser.add_argument("--output", type=Path, default=ROOT / "reports/figures")
    args = parser.parse_args()
    with TemporaryDirectory() as work:
        run(Path(work))
        for item in sorted(Path(work).iterdir()):
            dest = args.output / item.name
            if args.check:
                check(sha(dest) == sha(item), f"Rebuild mismatch for {item.name}")
            else:
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(item.read_bytes())
            print(item.name, sha(item))
