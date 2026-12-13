"""Compile the two-column LaTeX report, optionally regenerating the synthetic plots."""

import argparse
import csv
import hashlib
import io
import json
import shutil
import subprocess
from datetime import date
from pathlib import Path
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
REFERENCE = ROOT / "research/outputs/synthetic/reference-2026-11-30"
REPORTS = ROOT / "reports"


def refresh_plots():
    """Only use the public synthetic run cited by the validation appendix."""
    import matplotlib

    matplotlib.use("Agg")
    import matplotlib.dates as mdates
    import matplotlib.pyplot as plt
    import numpy as np
    from matplotlib.ticker import PercentFormatter

    manifest = json.loads((REFERENCE / "manifest.json").read_text())
    if manifest["data_mode"] != "synthetic" or manifest["status"] != "COMPLETED":
        raise ValueError("The cited synthetic experiment must have completed")

    def read(name):
        data = (REFERENCE / name).read_bytes()
        if hashlib.sha256(data).hexdigest() != manifest["output_hashes"][name]:
            raise ValueError(f"{name} does not match the cited run manifest")
        return list(csv.DictReader(io.StringIO(data.decode("utf-8"))))

    weights = read("weights.csv")
    equity = read("equity.csv")
    stats = read("company_year_pairs.csv")
    navy, teal, ochre = "#233D5A", "#007769", "#9D5117"
    plt.rcParams.update(
        {
            "font.size": 8,
            "axes.titlesize": 8.5,
            "axes.titleweight": "bold",
            "axes.labelcolor": navy,
            "axes.titlecolor": navy,
            "axes.spines.right": False,
            "axes.spines.top": False,
            "axes.edgecolor": "#91A2AB",
            "axes.linewidth": 0.6,
            "xtick.color": navy,
            "ytick.color": navy,
            "xtick.major.size": 2.5,
            "ytick.major.size": 2.5,
            "pdf.fonttype": 42,
            "legend.frameon": False,
            "legend.fontsize": 7.5,
            "path.simplify": False,
        }
    )

    def save(fig, name):
        for ax in fig.axes:
            ax.set_axisbelow(True)
            ax.grid(axis="y", color="#DAE1E5", lw=0.5)
        fig.savefig(REPORTS / "figures" / name, metadata={"CreationDate": None, "ModDate": None})
        plt.close(fig)

    fig, ax = plt.subplots(figsize=(3.28, 2.18), layout="constrained")
    for sector, color, marker in [("Energy", navy, "o"), ("Industrials", teal, "s"), ("Pharmaceuticals", ochre, "^")]:
        rows = [r for r in stats if r["sector"] == sector]
        x = [float(r["x"]) / 1000 for r in rows]
        y = [float(r["y"]) for r in rows]
        ax.scatter(x, y, marker=marker, s=24, color=color, label=sector)
    ax.axhline(0, color=navy, lw=0.6)
    ax.yaxis.set_major_formatter(PercentFormatter(1, decimals=0))
    ax.set(title="Synthetic cross-section  /  2024", xlabel="Prior Scope 1 + 2 (ktCO₂e)", ylabel="Annual return")
    ax.set_xlim(0, 1000)
    ax.set_ylim(-0.65, 0.29)
    ax.legend(loc="lower right", handletextpad=0.25, borderaxespad=0.2)
    save(fig, "synthetic-pairs.pdf")

    fig, ax = plt.subplots(figsize=(3.28, 2.16), layout="constrained")
    for offset, penalty, color in [(-0.19, 0, navy), (0.19, 0.1, teal)]:
        rows = [r for r in weights if float(r["carbon_penalty"]) == penalty]
        x = np.arange(1, len(rows) + 1)
        ax.bar(x + offset, [float(r["weight"]) for r in rows], width=0.35, color=color, label=f"λ = {penalty}")
        ax.set_xticks(x, [r["name"].split()[-1] for r in rows])
    ax.axhline(0, color=navy, lw=0.6)
    ax.yaxis.set_major_formatter(PercentFormatter(1, decimals=0))
    ax.set(title="Synthetic fitted weights", xlabel="Company ID suffix", ylabel="Signed weight")
    ax.legend(loc="upper right", ncol=1)
    save(fig, "synthetic-weights.pdf")

    fig, (value, loss) = plt.subplots(2, figsize=(3.28, 2.79), sharex=True, layout="constrained")
    start = date.fromisoformat(manifest["configuration"]["evaluation"]["start_date"])
    for penalty, color, style in [(0, navy, "-"), (0.1, teal, "--")]:
        rows = [r for r in equity if float(r["carbon_penalty"]) == penalty]
        dates = [start, *[date.fromisoformat(r["date"]) for r in rows]]
        values = np.array([1.0, *[float(r["equity"]) for r in rows]])
        value.plot(dates, values, style, lw=0.9, color=color, label=f"λ = {penalty}")
        loss.plot(dates, 1 - values / np.maximum.accumulate(values), style, lw=0.9, color=color)
    value.set(title="Synthetic walk-forward evaluation", ylabel="Equity")
    value.axhline(1, color=navy, lw=0.45)
    value.legend(ncol=2, loc="lower left", borderaxespad=0.1)
    value.set_ylim(bottom=min(value.get_ylim()[0], 0.90))
    loss.yaxis.set_major_formatter(PercentFormatter(1, decimals=0))
    loss.set(ylabel="Drawdown", ylim=(0, 0.16))
    loss.set_xticks([date(2024, 1, 1), date(2024, 7, 1), date(2025, 1, 1), date(2025, 7, 1), date(2025, 12, 31)])
    loss.xaxis.set_major_formatter(mdates.DateFormatter("%b %y"))
    save(fig, "synthetic-history.pdf")


def build(source, target):
    """Keep the previous PDF intact if TeX, BibTeX or final cross-reference checks fail."""
    if not shutil.which("tectonic"):
        raise SystemExit("Install Tectonic first. See docs/report-validation.md.")
    if source.suffix != ".tex" or target.suffix != ".pdf":
        raise ValueError("Expected a .tex source and .pdf output")
    with TemporaryDirectory() as work:
        subprocess.run(["tectonic", "--untrusted", "--keep-logs", "--outdir", work, str(source)], check=True)
        log = (Path(work) / source.with_suffix(".log").name).read_text(errors="replace")
        for issue in ("undefined references", "undefined citations", "Overfull", "Missing character:"):
            if issue in log:
                raise ValueError(f"Check the final TeX log for {issue}. PDF not replaced.")
        shutil.copyfile(Path(work) / source.with_suffix(".pdf").name, target)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, default=REPORTS / "final-report.tex")
    parser.add_argument("--output", type=Path, default=REPORTS / "final-report.pdf")
    parser.add_argument(
        "--refresh-plots", action="store_true", help="Regenerate vector plots using the research extras"
    )
    args = parser.parse_args()
    if args.refresh_plots:
        refresh_plots()
    build(args.source, args.output)
    print(args.output)
