"""Read-only reproducible experiments; reuse the dashboard's calculation services."""

import csv
import hashlib
import importlib.metadata
import json
import os
import subprocess
from datetime import UTC, datetime
from pathlib import Path
from typing import Literal

import numpy as np
from fastapi.encoders import jsonable_encoder
from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.api.analysis import Filters, calculation, load
from app.repositories.backtest import load_history
from app.repositories.portfolio import load_dataset
from app.schemas.backtest import BacktestRequest, BacktestResponse
from app.schemas.portfolio import PortfolioRequest, PortfolioResponse
from app.services.analysis import SECTORS, carbon_value
from app.services.backtest_engine import experiment
from app.services.coverage_study import YearEndPanel, disclosure_availability, year_end_changes
from app.services.portfolio_data import prepare
from app.services.portfolio_experiment import execute
from app.services.quality import data_quality
from app.services.synthetic_history import synthetic_analysis

STATUSES = {
    "success": "COMPLETED",
    "ready": "COMPLETED",
    "exploratory": "COMPLETED",
    "computable": "COMPLETED",
    "insufficient": "INSUFFICIENT_DATA",
    "invalid_inputs": "INVALID_INPUT",
    "infeasible": "INVALID_INPUT",
    "solver_error": "FAILED",
    "accounting_error": "FAILED",
}


class ResearchConfig(BaseModel):
    model_config = ConfigDict(extra="forbid")
    experiment_id: str = Field(pattern=r"^[a-zA-Z0-9][a-zA-Z0-9_-]{0,79}$")
    data_mode: Literal["real", "synthetic"] = "real"
    dataset_version: str = Field(min_length=1)
    analysis: dict = Field(default_factory=lambda: {"start_year": 2024, "end_year": 2024})
    portfolio: PortfolioRequest = Field(default_factory=PortfolioRequest)
    evaluation: BacktestRequest = Field(default_factory=BacktestRequest)
    year_end_panel: YearEndPanel | None = None
    source_manifests: list[str] = Field(default_factory=list)
    access_blockers: list[Literal["BLOCKED_BY_LICENSE", "BLOCKED_BY_ACCESS"]] = Field(default_factory=list)

    @model_validator(mode="after")
    def same_mode(self):
        if self.year_end_panel and (
            self.data_mode != "real" or self.year_end_panel.manifest not in self.source_manifests
        ):
            raise ValueError("A year-end panel requires an explicitly verified real source manifest")
        if self.portfolio.data_mode != self.data_mode or self.evaluation.data_mode != self.data_mode:
            raise ValueError("All experiment modes must match; real and synthetic cannot be mixed")
        if self.analysis.get("data_mode", self.data_mode) != self.data_mode:
            raise ValueError("Analysis mode must match experiment mode")
        if self.analysis.get("synthetic", self.data_mode == "synthetic") != (self.data_mode == "synthetic"):
            raise ValueError("Analysis mode must match experiment mode")
        if set(self.analysis) - set(Filters.model_fields):
            raise ValueError("Unknown analysis configuration fields")
        filters = Filters.model_validate(self.analysis)
        if not 1900 <= filters.start_year <= filters.end_year <= 2199:
            raise ValueError("Invalid analysis year range")
        if filters.mode == "cross-section" and filters.start_year != filters.end_year:
            raise ValueError("Cross-section requires one year; choose panel for multiple years")
        return self


def encoded(value):
    return jsonable_encoder(value, custom_encoder={np.float64: float, np.int64: int, np.ndarray: lambda a: a.tolist()})


def digest(value):
    return hashlib.sha256(json.dumps(encoded(value), sort_keys=True, allow_nan=False).encode()).hexdigest()


def write_json(path, value):
    path.write_text(json.dumps(encoded(value), indent=2, sort_keys=True, allow_nan=False) + "\n")


def write_csv(path, rows, fields):
    with path.open("w", newline="") as stream:
        writer = csv.DictWriter(stream, fieldnames=fields, extrasaction="ignore", lineterminator="\n")
        writer.writeheader()
        writer.writerows(encoded(rows))


def code_identity(root):
    def git(*args):
        return subprocess.check_output(["git", "-C", str(root), *args], text=True, stderr=subprocess.DEVNULL).strip()

    try:
        # Never attribute an extracted source archive to an unrelated parent checkout.
        if not (root / ".git").exists():
            raise FileNotFoundError
        commit = git("rev-parse", "HEAD")
        dirty = bool(git("status", "--porcelain"))
        paths = git("ls-files").splitlines()
    except (OSError, subprocess.CalledProcessError):
        commit = dirty = None
        paths = [
            p.relative_to(root).as_posix()
            for folder in ("backend/app", "scripts", "frontend/src")
            for p in (root / folder).rglob("*")
            if p.suffix in {".py", ".ts", ".tsx", ".css"}
        ] + ["backend/requirements.lock", "backend/pyproject.toml"]
    hashes = {
        p: hashlib.sha256((root / p).read_bytes()).hexdigest()
        for p in paths
        if (root / p).is_file()
        and (
            p.startswith(("backend/app/", "scripts/", "frontend/src/"))
            or p in ("backend/requirements.lock", "backend/pyproject.toml")
        )
    }
    # Include newly authored source before its first commit, without scanning private/untracked data.
    for path in [*root.glob("backend/app/**/*.py"), *root.glob("scripts/*.py")]:
        hashes[path.relative_to(root).as_posix()] = hashlib.sha256(path.read_bytes()).hexdigest()
    return dict(git_commit=commit, git_dirty=dirty, source_sha256=digest(hashes), source_files=hashes)


def sector_summary(companies, emissions, pairs, *, common_boundary=False):
    """Raw coverage versus eligible one-company/year pairs; no pooled iid inference."""
    result = []
    for sector in SECTORS:
        ids = {c["id"] for c in companies if c["sector"] == sector}
        years = sorted(
            {e["year"] for e in emissions if e["company_id"] in ids}
            | {p["period"] for p in pairs if p["company_id"] in ids}
        )
        for year in years or [None]:
            rows = [e for e in emissions if e["company_id"] in ids and e["year"] == year]
            # Different bases/vintages are never averaged as if independent companies.
            grouped = {}
            for row in rows:
                grouped.setdefault(row["company_id"], []).append(row)
            values = []
            for stream in grouped.values():
                selected = [e for e in stream if e.get("scope2_basis") == "market-based"]
                if len(selected) == 1:
                    value, issue = carbon_value(selected[0], "scope1+2", "market-based")
                    if issue is None:
                        values.append(value)
            # Raw amounts from unrelated issuer boundaries are not comparable.
            # Only the artificial recipe declares a common reporting boundary.
            summarize = len(values) == 1 or (common_boundary and bool(values))
            financial = [p["y"] for p in pairs if p["sector"] == sector and p["period"] == year]
            result.append(
                dict(
                    sector=sector,
                    year=year,
                    companies=len(ids),
                    disclosure_rows=len(rows),
                    unambiguous_carbon_companies=len(values),
                    mean_carbon_tco2e=float(np.mean(values)) if summarize else None,
                    median_carbon_tco2e=float(np.median(values)) if summarize else None,
                    carbon_std_tco2e=float(np.std(values, ddof=1)) if summarize and len(values) > 1 else None,
                    eligible_return_pairs=len(financial),
                    mean_return=float(np.mean(financial)) if financial else None,
                    median_return=float(np.median(financial)) if financial else None,
                    status=("DESCRIPTIVE_ONLY" if summarize else "COVERAGE_ONLY") if values else "INSUFFICIENT_DATA",
                )
            )
    return result


def run(config, output, root, db=None):
    """Never overwrite a run. Real outputs must stay in an ignored private directory."""
    output, root = Path(output).resolve(), Path(root).resolve()
    if config.data_mode == "real" and not output.is_relative_to(root / "data/private"):
        raise ValueError("Real exports must remain under ignored data/private; redistribution is not inferred")
    if output.exists():
        raise FileExistsError("Output exists: use a new run directory")
    output.mkdir(parents=True)
    steps, results, inputs = {}, {}, {}
    manifest = dict(
        experiment_id=config.experiment_id,
        created_at=datetime.now(UTC).isoformat(),
        data_mode=config.data_mode,
        synthetic=config.data_mode == "synthetic",
        dataset_version=config.dataset_version,
        configuration=config.model_dump(mode="json"),
        config_sha256=digest(config.model_dump(mode="json")),
        **code_identity(root),
        versions={},
        input_hashes={},
        access_blockers=config.access_blockers,
        notes=[
            "COMPLETED means executed, not empirical adequacy or scientific significance.",
            "No best-penalty selection; all sensitivity values are exploratory.",
        ],
    )
    manifest["random_seeds"] = (
        {"portfolio": 20261103, "evaluation": 20261106} if config.data_mode == "synthetic" else {}
    )
    manifest["estimator"] = "252 * sample daily mean; 252 * sample covariance ddof=1; configured diagonal shrinkage"
    manifest["carbon_metric"] = "Scope1 + market-based Scope2; contemporaneous average ranks; target long-book only"
    for name in ("carbon-aware-api", "numpy", "scipy", "pandas", "cvxpy", "clarabel", "matplotlib"):
        try:
            manifest["versions"][name] = importlib.metadata.version(name)
        except importlib.metadata.PackageNotFoundError:
            manifest["versions"][name] = None

    def step(name, action):
        try:
            result = encoded(action())
            status = STATUSES.get(result.get("status", "success"), "FAILED")
            results[name] = result
            steps[name] = dict(
                status=status,
                reason=result.get("message"),
                warnings=result.get("warnings", []),
                exclusions=result.get("exclusions", result.get("readiness", {}).get("exclusions", {})),
            )
            write_json(output / f"{name}.json", result)
            return result
        except Exception as exc:
            # Preserve independent steps; surface failures in the manifest and process exit code.
            steps[name] = dict(status="FAILED", reason=f"{type(exc).__name__}: {exc}")
            return None

    def available():
        hashes = {}
        for name in config.source_manifests:
            path = (root / name).resolve()
            if not path.is_relative_to(root / "data"):
                raise ValueError("Source manifests must be inside project data/")
            payload = json.loads(path.read_text())
            if payload.get("synthetic", False) != (config.data_mode == "synthetic"):
                raise ValueError("Source manifest dataset mode mismatch")
            for rel, expected in {**payload["files"], **payload.get("raw_files", {})}.items():
                target = (path.parent / rel).resolve()
                if (
                    not target.is_relative_to(path.parent)
                    or hashlib.sha256(target.read_bytes()).hexdigest() != expected
                ):
                    raise ValueError("Source bundle hash mismatch")
            hashes[name] = hashlib.sha256(path.read_bytes()).hexdigest()
        manifest["source_manifest_hashes"] = hashes
        for key in ("ANALYSIS_REVIEW_FILE", "PORTFOLIO_REVIEW_FILE", "BACKTEST_REVIEW_FILE"):
            path = os.environ.get(key)
            if path:
                hashes[key] = hashlib.sha256(Path(path).read_bytes()).hexdigest()
        return dict(status="success", verified_bundles=len(config.source_manifests))

    sources = step("sources", available)
    if sources is None:
        for name in (
            "quality",
            "statistics",
            *(["year_end_changes"] if config.year_end_panel else []),
            "scopes",
            "sectors",
            "portfolio",
            "sensitivity",
            "evaluation",
            "exports",
            "figures",
        ):
            steps[name] = dict(status="FAILED", reason="Source validation failed; no experiment run")
    else:
        if config.data_mode == "real":
            quality = step("quality", lambda: data_quality(db, False))
            if config.year_end_panel:
                panel = config.year_end_panel
                step(
                    "year_end_changes",
                    lambda: year_end_changes(db, panel, manifest["source_manifest_hashes"][panel.manifest]),
                )
        else:
            quality = None
            steps["quality"] = dict(status="COMPLETED", reason="Separate deterministic synthetic recipes; no DB inputs")
        try:
            inputs["portfolio"] = load_dataset(db, config.data_mode)
            inputs["evaluation"] = load_history(db, config.data_mode)
            for name, data in inputs.items():
                manifest["input_hashes"][name] = digest(data)
            manifest["selected_companies"] = {
                name: [
                    c["id"]
                    for c in data["companies"]
                    if not getattr(config, name).company_ids or c["id"] in getattr(config, name).company_ids
                ]
                for name, data in inputs.items()
            }
        except Exception as exc:
            steps["dataset_loading"] = dict(status="FAILED", reason=f"{type(exc).__name__}: {exc}")
        f = Filters.model_validate({**config.analysis, "synthetic": config.data_mode == "synthetic"})

        def study_data(filters):
            if config.data_mode == "real":
                return load(db, filters)
            if "evaluation" not in inputs:
                raise ValueError("Synthetic historical dataset unavailable")
            return synthetic_analysis(inputs["evaluation"], filters)

        try:
            analysis_data = study_data(f)
            manifest["input_hashes"]["analysis"] = digest(analysis_data)
        except Exception as exc:
            for name in ("statistics", "sectors", "scopes"):
                steps[name] = dict(status="FAILED", reason=f"{type(exc).__name__}: {exc}")
        else:
            corr = step("statistics", lambda: calculation(analysis_data, f))
            sectors = [f.sector] if f.sector else SECTORS
            step(
                "sectors",
                lambda: dict(
                    status="success",
                    summaries=sector_summary(
                        analysis_data[0],
                        analysis_data[2],
                        (corr or {}).get("points", []),
                        common_boundary=config.data_mode == "synthetic",
                    ),
                    prior_disclosures=disclosure_availability(
                        analysis_data[0], analysis_data[2], f.start_year, f.end_year
                    ),
                    correlations={s: calculation(study_data(f.model_copy(update={"sector": s})), f) for s in sectors},
                ),
            )

            def scope_study():
                metrics = {
                    m: calculation(analysis_data, f.model_copy(update={"metric": m}))
                    for m in ("scope1", "scope2", "scope1+2")
                }
                return dict(
                    status="insufficient"
                    if all(r["status"] == "insufficient" for r in metrics.values())
                    else "success",
                    basis=f.basis,
                    correlations=metrics,
                )

            step("scopes", scope_study)
        if "portfolio" in inputs:

            def optimize(operation):
                prepared, ready = prepare(inputs["portfolio"], config.portfolio)
                return PortfolioResponse.model_validate(execute(prepared, ready, config.portfolio, operation))

            step("portfolio", lambda: optimize("compare"))
            step("sensitivity", lambda: optimize("sensitivity"))
        else:
            steps["portfolio"] = steps["sensitivity"] = dict(status="FAILED", reason="Dataset unavailable")
        if "evaluation" in inputs:
            step(
                "evaluation",
                lambda: BacktestResponse.model_validate(experiment(inputs["evaluation"], config.evaluation, "compare")),
            )
        else:
            steps["evaluation"] = dict(status="FAILED", reason="Dataset unavailable")
        step("exports", lambda: export_tables(output, results, quality))
        step("figures", lambda: figures(output, results, quality, config.data_mode))
    manifest["steps"] = steps
    manifest["status"] = next(
        (
            status
            for status in ("FAILED", "INVALID_INPUT", "INSUFFICIENT_DATA")
            if any(s["status"] == status for s in steps.values())
        ),
        "COMPLETED",
    )
    manifest["output_hashes"] = {
        p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(output.iterdir()) if p.is_file()
    }
    write_json(output / "manifest.json", manifest)
    summary = [
        f"# {config.experiment_id}",
        "",
        f"Dataset: **{config.data_mode.upper()}**",
        f"Overall: **{manifest['status']}**",
        "",
        "| Step | Status |",
        "|---|---|",
    ]
    summary += [f"| {name} | {s['status']} |" for name, s in steps.items()]
    (output / "README.md").write_text("\n".join(summary) + "\n")
    return manifest


def export_tables(output, results, quality):
    for step_name, key, filename in (
        ("sectors", "prior_disclosures", "disclosure_availability"),
        ("year_end_changes", "observations", "year_end_changes"),
    ):
        records = results.get(step_name, {}).get(key, [])
        if records:
            write_csv(output / f"{filename}.csv", records, list(records[0]))
    scopes = results.get("scopes", {})
    if scopes:
        write_csv(
            output / "scope_correlations.csv",
            [dict(metric=k, basis=scopes["basis"], **v) for k, v in scopes["correlations"].items()],
            [
                "metric",
                "basis",
                "status",
                "valid_pairs",
                "distinct_companies",
                "coefficient_pearson",
                "coefficient_spearman",
            ],
        )
    if quality:
        write_csv(
            output / "coverage.csv",
            quality["companies"],
            [
                "company_id",
                "sector",
                "price_count",
                "emission_count",
                "price_start",
                "price_end",
                "missing_publication_dates",
                "usable_matched_observations",
            ],
        )
        missing = [
            dict(company_id=c["company_id"], scope=s, missing=n)
            for c in quality["companies"]
            for s, n in c["missing_scope_values"].items()
        ]
        write_csv(output / "missingness.csv", missing, ["company_id", "scope", "missing"])
    pairs = results.get("statistics", {}).get("points", [])
    correlations = [dict(group="all", **results.get("statistics", {}))]
    correlations.extend(dict(group=s, **r) for s, r in results.get("sectors", {}).get("correlations", {}).items())
    write_csv(
        output / "correlations.csv",
        correlations,
        [
            "group",
            "status",
            "valid_pairs",
            "distinct_companies",
            "coefficient_pearson",
            "coefficient_spearman",
            "p_value_pearson",
            "p_value_spearman",
        ],
    )
    write_csv(
        output / "company_year_pairs.csv",
        pairs,
        ["company_id", "company", "sector", "period", "x", "y", "currency", "disclosure_year", "disclosure_date"],
    )
    rows = results.get("sectors", {}).get("summaries", [])
    write_csv(output / "sector_summary.csv", rows, list(rows[0]) if rows else ["sector", "status"])
    portfolios = results.get("sensitivity", {}).get("sensitivity", {}) or {}
    rows, weights = [], []
    estimates = results.get("portfolio", {}).get("estimates") or {}
    sectors = {a["company_id"]: a["sector"] for a in estimates.get("assets", [])}
    for p in portfolios.get("portfolios", []):
        rows.append({**p, "concentration_sum_squared_weights": sum(x["weight"] ** 2 for x in p["positions"])})
        weights.extend(
            dict(carbon_penalty=p["carbon_penalty"], sector=sectors.get(x["company_id"]), **x) for x in p["positions"]
        )
    write_csv(
        output / "optimization.csv",
        rows,
        [
            "carbon_penalty",
            "expected_return_annual",
            "volatility_annual",
            "carbon_exposure_score",
            "gross_exposure",
            "net_exposure",
            "solver_status",
            "concentration_sum_squared_weights",
        ],
    )
    write_csv(
        output / "weights.csv",
        weights,
        ["carbon_penalty", "company_id", "name", "sector", "sleeve", "weight", "carbon_score", "emissions_tco2e"],
    )
    histories = results.get("evaluation", {}).get("strategies", [])
    write_csv(
        output / "evaluation_metrics.csv",
        [dict(carbon_penalty=s["carbon_penalty"], **s["financial"], **s["carbon"]) for s in histories],
        [
            "carbon_penalty",
            "cumulative_return",
            "annualized_return",
            "annualized_volatility",
            "maximum_drawdown",
            "sharpe_ratio",
            "daily_observations",
            "evaluation_periods",
            "turnover_l1_total",
            "average_gross_exposure",
            "average_net_exposure",
            "average_rebalance_score",
        ],
    )
    write_csv(
        output / "equity.csv",
        [dict(carbon_penalty=s["carbon_penalty"], **d) for s in histories for d in s["daily"]],
        ["carbon_penalty", "date", "equity", "realized_return", "gross_exposure", "net_exposure"],
    )
    rebalances = [
        dict(
            carbon_penalty=s["carbon_penalty"],
            decision_date=r["decision_date"],
            training_end=r["training_end"],
            carbon_score=r["target_portfolio"]["carbon_exposure_score"],
            concentration=sum(p["weight"] ** 2 for p in r["target_portfolio"]["positions"]),
            turnover_l1=r["turnover_l1"],
        )
        for s in histories
        for r in s["rebalances"]
    ]
    write_csv(
        output / "rebalances.csv",
        rebalances,
        ["carbon_penalty", "decision_date", "training_end", "carbon_score", "concentration", "turnover_l1"],
    )
    return dict(status="success")


def figures(output, results, quality, mode):
    import matplotlib

    matplotlib.use("Agg")
    from matplotlib import pyplot as plt

    plt.rcParams.update({"svg.hashsalt": "bsp-research", "font.size": 10})
    label = mode.upper()

    def save(name, title, draw):
        fig, ax = plt.subplots(figsize=(8, 4.5), layout="constrained")
        ax.set_title(f"{label}: {title}")
        draw(ax)
        fig.savefig(output / f"{name}.svg", metadata={"Date": None})
        path = output / f"{name}.svg"
        path.write_text("\n".join(line.rstrip() for line in path.read_text().splitlines()) + "\n")
        plt.close(fig)

    if quality:

        def coverage(ax):
            xs = np.arange(3)
            ax.bar(xs - 0.18, [quality["companies_by_sector"][s] for s in SECTORS], 0.36, label="Companies")
            counts = [sum(c["sector"] == s and c["price_count"] > 0 for c in quality["companies"]) for s in SECTORS]
            ax.bar(xs + 0.18, counts, 0.36, label="With any prices (not daily-ready)")
            ax.set_xticks(xs, SECTORS)
            ax.set_ylabel("Company count")
            ax.legend()

        save("coverage", "corporate coverage (not statistical adequacy)", coverage)

        def missing(ax):
            values = [quality["missing_scope_values"].get(s, 0) for s in ("scope1", "scope2", "scope3")]
            ax.bar(["Scope 1", "Scope 2", "Scope 3"], values)
            ax.set_ylabel("Missing cells among imported disclosure rows")

        save("missingness", "disclosure missingness (absent years excluded)", missing)
    pairs = results.get("statistics", {}).get("points", [])

    def scatter(ax):
        if pairs:
            for sector in SECTORS:
                selected = [p for p in pairs if p["sector"] == sector]
                ax.scatter([p["x"] for p in selected], [p["y"] for p in selected], label=sector)
            ax.legend()
        else:
            ax.text(
                0.5,
                0.5,
                "INSUFFICIENT_DATA\n0 eligible company-year pairs; no coefficient",
                ha="center",
                va="center",
                transform=ax.transAxes,
            )
        ax.set_xlabel("Selected emissions measure (tCO₂e)")
        ax.set_ylabel("Annual window return (fraction)")

    save("emissions_returns", "emissions versus returns", scatter)
    sensitivity = (results.get("sensitivity", {}).get("sensitivity") or {}).get("portfolios", [])
    if sensitivity:

        def sensitivity_plot(ax):
            ax.plot([p["carbon_penalty"] for p in sensitivity], [p["carbon_exposure_score"] for p in sensitivity], "o-")
            ax.set_xlabel("Carbon penalty lambda (annual return-equivalent units)")
            ax.set_ylabel("Long-book relative carbon score")

        save("penalty_sensitivity", "in-sample penalty sensitivity", sensitivity_plot)
    histories = results.get("evaluation", {}).get("strategies", [])
    if histories:
        from datetime import date

        def equity(ax):
            for s in histories:
                ax.plot(
                    [date.fromisoformat(s["initial_date"]), *[date.fromisoformat(d["date"]) for d in s["daily"]]],
                    [1, *[d["equity"] for d in s["daily"]]],
                    label=f"lambda={s['carbon_penalty']}",
                )
            ax.set_ylabel("Signed portfolio equity (initial=1; zero costs)")
            ax.legend()

        save("equity", "subsequent walk-forward evaluation", equity)

        def carbon(ax):
            for s in histories:
                ax.step(
                    [date.fromisoformat(r["decision_date"]) for r in s["rebalances"]],
                    [r["target_portfolio"]["carbon_exposure_score"] for r in s["rebalances"]],
                    where="post",
                    label=f"lambda={s['carbon_penalty']}",
                )
            ax.set_ylabel("Target long-book relative rank score")
            ax.legend()

        save("carbon_history", "carbon score at rebalances (changing relative universe)", carbon)
    return dict(status="success", count=len(list(output.glob("*.svg"))))
