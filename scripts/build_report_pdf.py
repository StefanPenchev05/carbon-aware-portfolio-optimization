"""Render the report draft to a readable PDF; Markdown remains the editable source."""

import argparse
import csv
import html
import io
import re
from datetime import date
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import Image, PageBreak, Paragraph, Preformatted, SimpleDocTemplate, Spacer, Table, TableStyle


def inline(text):
    text = html.escape(text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", text)
    text = re.sub(r"`([^`]+)`", r"<font name='Courier'>\1</font>", text)
    text = re.sub(r"(?<!\*)\*([^*]+)\*(?!\*)", r"<i>\1</i>", text)
    return text


def companion_figure(source, link):
    """Regenerate PDF raster figures from the same exported tables as the SVGs."""
    import matplotlib

    matplotlib.use("Agg")
    from matplotlib import pyplot as plt

    path = (Path(source).parent / link).resolve()
    fig, ax = plt.subplots(figsize=(8, 4), layout="constrained")
    if path.stem == "equity":
        rows = list(csv.DictReader((path.parent / "equity.csv").open()))
        for penalty in sorted({float(r["carbon_penalty"]) for r in rows}):
            selected = [r for r in rows if float(r["carbon_penalty"]) == penalty]
            ax.plot(
                [date(2024, 1, 2), *[date.fromisoformat(r["date"]) for r in selected]],
                [1, *[float(r["equity"]) for r in selected]],
                label=f"lambda={penalty}",
            )
        ax.set_title("SYNTHETIC subsequent evaluation: zero-cost equity")
        ax.set_ylabel("Signed equity (initial=1)")
        ax.legend()
    else:
        rows = list(csv.DictReader((path.parent / "optimization.csv").open()))
        ax.plot([float(r["carbon_penalty"]) for r in rows], [float(r["carbon_exposure_score"]) for r in rows], "o-")
        ax.set_title("SYNTHETIC fitted penalty sensitivity")
        ax.set_xlabel("Carbon penalty lambda")
        ax.set_ylabel("Long-book relative carbon score")
    buffer = io.BytesIO()
    fig.savefig(buffer, format="png", dpi=150)
    plt.close(fig)
    buffer.seek(0)
    return Image(buffer, width=17 * cm, height=8.5 * cm)


def build(source, target):
    styles = getSampleStyleSheet()
    styles.add(
        ParagraphStyle(
            name="ReportBody",
            fontName="Helvetica",
            fontSize=10,
            leading=14,
            spaceAfter=8,
            alignment=TA_LEFT,
            splitLongWords=True,
        )
    )
    styles.add(ParagraphStyle(name="SmallCell", fontName="Helvetica", fontSize=8, leading=11, splitLongWords=True))
    story, paragraph, table, code = [], [], [], None

    def flush():
        if paragraph:
            story.append(Paragraph(inline(" ".join(paragraph)), styles["ReportBody"]))
            paragraph.clear()
        if table:
            rows = [[Paragraph(inline(cell), styles["SmallCell"]) for cell in row] for row in table]
            t = Table(rows, colWidths=[17 * cm / len(rows[0])] * len(rows[0]), repeatRows=1, hAlign="LEFT")
            t.setStyle(
                TableStyle(
                    [
                        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#e8eef4")),
                        ("VALIGN", (0, 0), (-1, -1), "TOP"),
                        ("GRID", (0, 0), (-1, -1), 0.3, colors.HexColor("#ccd3db")),
                        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
                    ]
                )
            )
            story.extend([t, Spacer(1, 10)])
            table.clear()

    for line in Path(source).read_text().replace("ᵀ", "^T").splitlines():
        if line.startswith("```"):
            flush()
            if code is None:
                code = []
            else:
                story.extend([Preformatted("\n".join(code), styles["Code"], maxLineLength=90), Spacer(1, 8)])
                code = None
            continue
        if code is not None:
            code.append(line)
        elif line.startswith("|"):
            if not re.fullmatch(r"[| :\-]+", line):
                table.append([c.strip() for c in line.strip("|").split("|")])
        elif line.startswith("#"):
            flush()
            if line.strip() == "## Abstract":
                story.append(PageBreak())
            level = len(line) - len(line.lstrip("#"))
            story.append(Paragraph(inline(line.lstrip("# ")), styles[f"Heading{min(level, 3)}"]))
        elif line.startswith("!["):
            flush()
            match = re.search(r"\]\(([^)]+)\)", line)
            if match:
                story.append(companion_figure(source, match.group(1)))
            story.append(
                Paragraph(
                    "Companion figure: " + inline(line[2:].split("]")[0]) + " (see SVG in research outputs).",
                    styles["ReportBody"],
                )
            )
        elif not line.strip():
            flush()
        else:
            if table:
                flush()
            if re.match(r"\d+\. ", line):
                flush()
                story.append(Paragraph(inline(line), styles["ReportBody"]))
                continue
            paragraph.append(line.strip())
            if line.endswith("  "):
                flush()
    flush()

    def footer(canvas, doc):
        canvas.setFont("Helvetica", 8)
        canvas.drawString(2 * cm, 1.2 * cm, "BSP research draft - empirical research incomplete")
        canvas.drawRightString(19 * cm, 1.2 * cm, str(doc.page))

    SimpleDocTemplate(
        str(target),
        title="Carbon-Aware Portfolio Optimization - Research Draft",
        author="Stefan Penchev",
        leftMargin=2 * cm,
        rightMargin=2 * cm,
        topMargin=1.7 * cm,
        bottomMargin=2 * cm,
    ).build(story, onFirstPage=footer, onLaterPages=footer)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, default=Path("reports/final-report.md"))
    parser.add_argument("--output", type=Path, default=Path("reports/final-report.pdf"))
    args = parser.parse_args()
    build(args.source, args.output)
    print(args.output)
