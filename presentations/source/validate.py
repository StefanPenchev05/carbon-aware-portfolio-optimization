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


def validate_handout(figures, tables):
    text = (
        subprocess.check_output(
            ["pdftotext", "-layout", str(OUT / "BSP_Corporate_Results.pdf"), "-"],
            text=True,
        )
        .rstrip()
        .split("\f")
    )
    assert len(text) == 4
    for page, data in zip([0, 0, 0, 1, 1], tables, strict=True):
        for row in data:
            assert compact("".join(row)) in compact(text[page]), row
    register = compact("".join(text[2:]))
    markers = {r"\emptycell": "·", r"\datedcell": "D", r"\undatedcell": "U"}
    checked = 0
    for line in (figures / "issuer-index.tex").read_text().splitlines():
        if not any(k in line for k in markers):
            continue
        cells = line.removesuffix(r"\\").strip().split(" & ")
        label = (
            "".join(cells[:3]).replace(r"\&", "&").replace(r"\textsuperscript{*}", "*")
        )
        expected = compact(label + "".join(markers[x] for x in cells[3:]))
        assert expected in register, expected
        checked += 1
    assert checked == 151
    print(
        "Verified the five corporate tables and all 151 entries in the four-page reference."
    )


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
    synthetic = csv_rows("correlations")[0]
    same(statistics.correlation(x, y), float(synthetic["coefficient_pearson"]))
    same(
        statistics.correlation(ranks(x), ranks(y)),
        float(synthetic["coefficient_spearman"]),
    )
    assert "maximizeμᵀw−γ(wᵀΣw)−λC(w)" in compact(pages[5])
    assert "Companyscore=(rank−1)/(N−1)" in compact(pages[5])
    assert all("synthetic" in pages[n - 1].lower() for n in (6, 8, 9))
    assert (
        "14,208" in pages[9]
        and "604" in pages[9]
        and "Eligible annual pairs" in pages[9]
    )
    assert "no" in pages[9] and "Pearson" in pages[9] and "Spearman" in pages[9]
    evidence = json.loads((HERE / "source/corporate.json").read_text())
    figures = HERE.parent / "reports" / "figures"
    for name, digest in evidence["paperInputs"].items():
        assert hashlib.sha256((figures / name).read_bytes()).hexdigest() == digest, name
    raw = (figures / "real-tables.tex").read_text()

    def report_rows(macro):
        body = raw.split("\\newcommand{\\" + macro + "Rows}{%")[1].split("\n}")[0]
        return [
            [
                cell.replace(r"\textemdash", "—")
                .replace("$", "")
                .replace("-", "−")
                .strip()
                for cell in line.replace("\\\\", "").split(" & ")
            ]
            for line in body.splitlines()
            if " & " in line
        ]

    cohort = report_rows("Cohort")
    inventory = report_rows("Inventory")
    availability = report_rows("Cutoff")
    basis = report_rows("Basis")
    changes = report_rows("Endpoint")
    validate_handout(figures, [cohort, inventory, availability, basis, changes])
    assert cohort[-1][1:] == ["151", "254,792", "125", "94", "328", "247", "27", "87"]
    assert sum(int(row[2]) for row in inventory) == 247
    assert sum(int(row[3]) for row in inventory) == 87
    assert sum(int(row[1]) for row in changes) == 716
    tables = {
        2: cohort,
        3: availability,
        4: [row[:-1] + [row[-1] + "%"] for row in basis],
        5: [row[:3] + [v + "%" if v != "—" else v for v in row[3:]] for row in changes],
        6: [
            [
                f"{float(row['carbon_penalty']):.2f}",
                percent(float(row["expected_return_annual"])),
                percent(float(row["volatility_annual"])),
                f"{float(row['carbon_exposure_score']):.4f}",
            ]
            for row in fit
        ],
    }
    coverage = [
        (int(r[0]), int(r[3]), int(r[0]), int(r[2]) - int(r[3])) for r in inventory
    ]
    gap = evidence["gap"]
    assert gap["ties"] == 2 and sum(gap["count"]) == 75
    histogram = []
    for edge, count in zip(gap["edges"][:-1], gap["count"], strict=True):
        mid = str(edge + 5).replace("-", "−")
        histogram.append(
            (mid, count if edge < 0 else 0, mid, count if edge >= 0 else 0)
        )
    assert [sum(c[j] for c in histogram) for j in (1, 3)] == [62, 13]
    charts = [coverage, histogram]
    for name, series in evidence["sector"].items():
        points = []
        assert name in pages[4]
        for year, _, q1, med, q3 in series:
            assert q1 <= med <= q3
            points.append([(v / 100, year) for v in [q1, q1, med, q3, q3]])
        points.append([(row[3] / 100, row[0]) for row in series])
        charts.append(
            [
                tuple(x for pair in cols for x in pair)
                for cols in zip(*points, strict=True)
            ]
        )
    for idx, row in enumerate(changes):
        assert sum(data[idx][1] for data in evidence["sector"].values()) == int(row[1])
    weight_rows = []
    holdings = [selection(weights, p) for p in PENALTIES]
    for first, second in zip(*holdings, strict=True):
        assert first["company_id"] == second["company_id"]
        key = "#" + first["company_id"][-2:]
        weight_rows.append((key, float(first["weight"]), key, float(second["weight"])))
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
    charts.append(weight_rows)
    charts.append(
        [(i, a - 1, i, b - 1) for i, (a, b) in enumerate(zip(*paths, strict=True))]
    )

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
        expected_images = [figures / "ui/overview-151.png"] + [
            HERE / "source" / name
            for name in ("weights.png", "backtest.png", "settings.png")
        ]
        assert len(images) == 4 and images == {p.read_bytes() for p in expected_images}
        assert len(books) == 7
        assert not any(
            b'TargetMode="External"' in archive.read(n)
            for n in files
            if n.endswith(".rels")
        )

        for i, (page, block) in enumerate(zip(pages, notes, strict=True), 1):
            slide = ET.fromstring(archive.read(f"ppt/slides/slide{i}.xml"))
            script = ET.fromstring(archive.read(f"ppt/notesSlides/notesSlide{i}.xml"))
            expected = compact(block.split("\n", 1)[1].replace("*", ""))
            assert (
                compact("".join(n.text or "" for n in script.findall(".//{*}t")))
                == expected
            ), i
            assert len(slide.findall(".//{*}chart")) == {
                3: 1,
                4: 1,
                5: 3,
                6: 1,
                8: 1,
            }.get(i, 0)
            assert len(slide.findall(".//{*}tbl")) == int(i in {2, 3, 4, 5, 6, 8})
            if i in tables:
                actual = [
                    [
                        "".join(t.text or "" for t in cell.findall(".//{*}t"))
                        for cell in row.findall("{*}tc")
                    ]
                    for row in slide.findall(".//{*}tr")
                ][1:]
                assert actual == tables[i], (i, actual, tables[i])
            assert "Chart Title" not in page
            for node in slide.findall(".//{*}t"):
                assert compact(node.text or "") in compact(page), (i, node.text)
    print("Verified 10 slides, matching notes, 600 seconds, PDF text, 6 native tables,")
    print(
        "7 chart workbooks, 4 screenshots, corporate aggregates and synthetic results."
    )


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O so validation assertions are enabled.")
    validate()
