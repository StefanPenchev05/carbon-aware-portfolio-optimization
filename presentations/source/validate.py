"""Check both presentation files against the public project evidence and script."""

import csv
import hashlib
import io
import json
import math
import re
import statistics
import subprocess
import sys
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

from openpyxl import load_workbook

HERE = Path(__file__).resolve().parents[1]
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE
STEM = OUT / "BSP_Final_Presentation"
REF = HERE.parent / "research/outputs/synthetic/reference-2026-11-30"
PENALTIES = [0, 0.1]


def compact(value):
    return "".join(value.split())


def csv_rows(name):
    with (REF / f"{name}.csv").open(encoding="utf-8", newline="") as src:
        return list(csv.DictReader(src))


def selection(table, penalty):
    return [row for row in table if float(row["carbon_penalty"]) == penalty]


def same(a, b):
    if isinstance(b, str):
        assert a == b, (a, b)
    else:
        assert math.isclose(a, b, rel_tol=1e-12, abs_tol=1e-15), (a, b)


def check_chart(data, expected):
    book = load_workbook(io.BytesIO(data), data_only=True)
    actual = list(book.active.values)[1:]
    assert len(actual) == len(expected)
    for row, target in zip(actual, expected, strict=True):
        for cell, value in zip(row, target, strict=True):
            same(cell, value)
    book.close()


def percent(value):
    return f"{100 * value:.2f}%".replace("-", "−")


def ranks(values):
    # The eight public scatterplot points have no ties on either axis.
    order = sorted(values)
    assert len(order) == len(set(values))
    return [order.index(v) + 1 for v in values]


def validate():
    manifest = json.loads((REF / "manifest.json").read_text())
    assert manifest["status"] == "COMPLETED" and manifest["data_mode"] == "synthetic"
    for src in REF.glob("*.csv"):
        assert (
            hashlib.sha256(src.read_bytes()).hexdigest()
            == manifest["output_hashes"][src.name]
        )
    pages = (
        subprocess.check_output(
            ["pdftotext", "-layout", str(STEM.with_suffix(".pdf")), "-"], text=True
        )
        .rstrip()
        .split("\f")
    )
    notes = (HERE / "speaker-notes.md").read_text().split("\n## ")[1:]
    assert len(pages) == len(notes) == 10
    assert sum(int(re.search(r"· (\d+) seconds", block)[1]) for block in notes) == 600
    pairs, fit, weights, equity, metrics, steps = map(
        csv_rows,
        [
            "company_year_pairs",
            "optimization",
            "weights",
            "equity",
            "evaluation_metrics",
            "rebalances",
        ],
    )
    x = [float(p["x"]) / 1000 for p in pairs]
    y = [float(p["y"]) for p in pairs]
    assert len(x) == 8
    for coefficient in [
        statistics.correlation(x, y),
        statistics.correlation(ranks(x), ranks(y)),
    ]:
        assert f"{coefficient:.4f}" in pages[3]
    assert "rₜ=Pₜ/Pₜ₋₁−1" in compact(pages[3])
    assert "maximizeμᵀw−γ(wᵀΣw)−λC(w)" in compact(pages[4])
    assert "Companyscore=(rank−1)/(N−1)" in compact(pages[5])
    assert all("synthetic" in pages[n - 1].lower() for n in (4, 5, 6, 8, 9))

    charts = [list(zip(x, y, strict=True)), [], [], []]
    holdings = [selection(weights, p) for p in PENALTIES]
    for first, second in zip(*holdings, strict=True):
        assert first["company_id"] == second["company_id"]
        key = "#" + first["company_id"][-2:]
        charts[1].append((key, float(first["weight"]), key, float(second["weight"])))
    for row in fit:
        penalty, score = (
            float(row["carbon_penalty"]),
            float(row["carbon_exposure_score"]),
        )
        portfolio = selection(weights, penalty)
        assert row["solver_status"] == "optimal"
        for side, target in (("long", 0.5), ("short", -0.5)):
            values = [float(a["weight"]) for a in portfolio if a["sleeve"] == side]
            assert abs(sum(values) - target) < 1e-7
            assert all(abs(w) <= 0.25 + 1e-7 and w * target >= -1e-7 for w in values)
        same(
            sum(
                float(a["weight"]) * float(a["carbon_score"])
                for a in portfolio
                if a["sleeve"] == "long"
            ),
            score,
        )
        charts[2].append((penalty, score))
        if penalty in PENALTIES:
            for field in ("expected_return_annual", "volatility_annual"):
                assert percent(float(row[field])) in pages[5]
            assert f"{score:.4f}" in pages[5]

    paths = []
    for penalty in PENALTIES:
        observations = selection(equity, penalty)
        decisions = selection(steps, penalty)
        assert len(observations) == 521 and len(decisions) == 24
        assert all(r["training_end"] < r["decision_date"] for r in decisions)
        curve = [1.0] + [float(r["equity"]) for r in observations]
        paths.append(curve)
        returns = [float(r["realized_return"]) for r in observations]
        drawdown = max(1 - value / max(curve[: i + 1]) for i, value in enumerate(curve))
        result = selection(metrics, penalty)[0]
        for field, value in [
            ("cumulative_return", curve[-1] - 1),
            ("annualized_volatility", statistics.stdev(returns) * math.sqrt(252)),
            ("maximum_drawdown", drawdown),
        ]:
            same(float(result[field]), value)
            assert percent(value) in pages[7]
        score = statistics.mean(float(r["carbon_score"]) for r in decisions)
        same(float(result["average_rebalance_score"]), score)
        assert f"{score:.4f}" in pages[7]
    charts[3] = [
        (i, a - 1, i, b - 1) for i, (a, b) in enumerate(zip(*paths, strict=True))
    ]

    with zipfile.ZipFile(STEM.with_suffix(".pptx")) as archive:
        assert archive.testzip() is None
        files = archive.namelist()
        assert (
            len([n for n in files if re.fullmatch(r"ppt/slides/slide\d+\.xml", n)])
            == 10
        )
        books = sorted(n for n in files if n.endswith(".xlsx"))
        for book, data in zip(books, charts, strict=True):
            check_chart(archive.read(book), data)
        images = {archive.read(n) for n in files if n.startswith("ppt/media/")}
        assert len(images) == 5
        assert images == {p.read_bytes() for p in (HERE / "source").glob("*.png")}
        for i, (page, block) in enumerate(zip(pages, notes, strict=True), 1):
            slide = ET.fromstring(archive.read(f"ppt/slides/slide{i}.xml"))
            script = ET.fromstring(archive.read(f"ppt/notesSlides/notesSlide{i}.xml"))
            expected = compact(block.split("\n", 1)[1].replace("*", ""))
            assert (
                compact("".join(n.text or "" for n in script.findall(".//{*}t")))
                == expected
            ), i
            assert len(slide.findall(".//{*}chart")) == int(i in {4, 5, 6, 8})
            assert len(slide.findall(".//{*}tbl")) == int(i in {2, 4, 6, 8})
            assert "Chart Title" not in page
            for node in slide.findall(".//{*}t"):
                assert compact(node.text or "") in compact(page), (i, node.text)
    print("Verified 10 slides and scripts, 600 seconds, PDF text, 4 native tables,")
    print(
        "4 embedded chart datasets, 5 original screenshots and the synthetic measures."
    )


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O so validation assertions are enabled.")
    validate()
