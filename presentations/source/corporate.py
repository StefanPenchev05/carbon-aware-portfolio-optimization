"""Regenerate the public chart inputs from the paper's verified private run."""

import argparse
import hashlib
import json
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))
import build_report_data as report


def make_snapshot():
    figures = ROOT / "reports" / "figures"
    with TemporaryDirectory() as tmp:
        report.run(Path(tmp))
        for item in Path(tmp).iterdir():
            if item.read_bytes() != (figures / item.name).read_bytes():
                raise ValueError(f"Different research output for {item.name}")
    _, scopes, prices, _ = report.sources()
    _, pairs = report.basis_analysis(scopes)
    gaps = pairs.gap
    counts, edges = np.histogram(gaps[gaps != 0], np.arange(-90, 41, 10))
    by_sector = {}
    for sector in report.SECTORS:
        series = prices[prices.sector == sector].groupby("year").pct
        by_sector[sector] = [
            [
                int(year),
                len(v),
                *(round(float(q), 9) for q in v.quantile([0.25, 0.50, 0.75])),
            ]
            for year, v in series
        ]
    snapshot = {
        "study": "winter-expansion-2026-12-22",
        "paperInputs": {
            name: hashlib.sha256((figures / name).read_bytes()).hexdigest()
            for name in (
                "real-tables.tex",
                "real-coverage.pdf",
                "real-basis.pdf",
                "real-prices.pdf",
                "issuer-index.tex",
            )
        },
        "gap": {
            "edges": edges.tolist(),
            "count": counts.tolist(),
            "ties": int((gaps == 0).sum()),
        },
        "sectorColumns": ["endYear", "listings", "q1Pct", "medianPct", "q3Pct"],
        "sector": by_sector,
    }
    return json.dumps(snapshot, indent=2) + "\n"


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument(
        "--check", action="store_true", help="Verify without changing corporate.json"
    )
    target = Path(__file__).with_name("corporate.json")
    if cli.parse_args().check:
        if target.read_text() != make_snapshot():
            raise SystemExit("Data differ from the presentation aggregate snapshot")
        print("All five paper assets and the presentation aggregates agree.")
    else:
        target.write_text(make_snapshot())
