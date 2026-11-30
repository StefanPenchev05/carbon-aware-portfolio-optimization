"""Run from repository root with backend/.venv/bin/python scripts/run_research.py."""

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))

from app.services.research import ResearchConfig, run  # noqa: E402


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--config", type=Path, required=True)
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    try:
        config = ResearchConfig.model_validate_json(args.config.read_text())
        output = args.output or (
            ROOT
            / ("data/private/research-runs" if config.data_mode == "real" else "research/outputs/synthetic")
            / config.experiment_id
        )
        if config.data_mode == "synthetic":
            manifest = run(config, output, ROOT)
        else:
            from app.core.database import SessionLocal

            with SessionLocal() as db:
                db.connection(execution_options={"isolation_level": "REPEATABLE READ"})
                manifest = run(config, output, ROOT, db)
        print(
            json.dumps(
                {
                    "output": str(output),
                    "status": manifest["status"],
                    "steps": manifest["steps"],
                },
                indent=2,
            )
        )
        return 1 if manifest["status"] == "FAILED" else 0
    except (OSError, ValueError) as exc:
        print(json.dumps({"status": "INVALID_INPUT", "reason": str(exc)}), file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
