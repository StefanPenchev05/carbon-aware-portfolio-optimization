"""Create review candidates from a lawfully retained PDF; never import guessed values."""

import argparse
import hashlib
import json
from pathlib import Path


def extract(pdf, pages, source_url):
    from pypdf import PdfReader

    pdf = Path(pdf)
    reader = PdfReader(pdf)
    candidates = []
    for number in pages:
        if not 1 <= number <= len(reader.pages):
            raise ValueError("Page outside PDF")
        text = reader.pages[number - 1].extract_text(extraction_mode="layout") or ""
        lines = text.splitlines()
        for index, line in enumerate(lines):
            if any(token in line.lower() for token in ("scope 1", "scope 2", "scope 3", "tco2", "tco₂")):
                candidates.append(
                    dict(
                        pdf_page=number,
                        line=index + 1,
                        context="\n".join(lines[max(0, index - 1) : index + 3]),
                        status="MANUAL_REVIEW_REQUIRED",
                        values_approved=False,
                    )
                )
    return dict(
        source_url=source_url,
        pdf_sha256=hashlib.sha256(pdf.read_bytes()).hexdigest(),
        extraction="pypdf layout text; columns/units/dates/boundaries require visual source review",
        status="MANUAL_REVIEW_REQUIRED",
        candidates=candidates,
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--pdf", type=Path, required=True)
    parser.add_argument("--pages", type=int, nargs="+", required=True)
    parser.add_argument("--source-url", required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    private = Path(__file__).resolve().parents[1] / "data/private"
    if not args.output.resolve().is_relative_to(private.resolve()):
        parser.error("Extracted source text must remain under ignored data/private")
    result = extract(args.pdf, args.pages, args.source_url)
    with args.output.open("x") as stream:
        json.dump(result, stream, indent=2)
    print(json.dumps({"status": result["status"], "candidate_count": len(result["candidates"])}))


if __name__ == "__main__":
    main()
