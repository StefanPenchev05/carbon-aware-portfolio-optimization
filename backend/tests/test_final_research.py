"""Pipeline provenance, failure isolation and historical lifecycle safeguards."""

import json
from datetime import date

import pytest
from pydantic import ValidationError

from app.schemas.backtest import BacktestRequest, HistoryReviewFile
from app.services.backtest_data import at_decision
from app.services.backtest_schedule import windows
from app.services.portfolio import PortfolioError
from app.services.research import ResearchConfig, digest, run, sector_summary
from app.services.synthetic_history import dataset


def test_mode_mismatch_and_nonfinite_parameters_rejected():
    with pytest.raises(ValidationError, match="modes must match"):
        ResearchConfig(experiment_id="bad", dataset_version="v1", data_mode="synthetic")
    with pytest.raises(ValidationError):
        ResearchConfig(experiment_id="../escape", dataset_version="v1")
    with pytest.raises(ValidationError):
        ResearchConfig(experiment_id="bad", dataset_version="v1", portfolio={"risk_aversion": float("nan")})


def test_real_export_private_and_immutable(tmp_path):
    c = ResearchConfig(experiment_id="real", dataset_version="v1")
    with pytest.raises(ValueError, match="private"):
        run(c, tmp_path / "public", tmp_path)
    existing = tmp_path / "data/private/existing"
    existing.mkdir(parents=True)
    with pytest.raises(FileExistsError):
        run(c, existing, tmp_path)


def test_bad_source_hash_stops_all_research_and_records_failure(tmp_path):
    bundle = tmp_path / "data/bundle"
    bundle.mkdir(parents=True)
    (bundle / "rows.csv").write_text("altered")
    (bundle / "manifest.json").write_text(json.dumps({"files": {"rows.csv": "wrong"}}))
    cfg = ResearchConfig(
        experiment_id="hashcheck", dataset_version="v1", source_manifests=["data/bundle/manifest.json"]
    )
    result = run(cfg, tmp_path / "data/private/run", tmp_path)
    assert result["status"] == "FAILED"
    assert result["steps"]["sources"]["status"] == "FAILED"
    assert result["steps"]["portfolio"]["status"] == "FAILED"
    assert not (tmp_path / "data/private/run/portfolio.json").exists()


def test_real_insufficiency_not_success_and_independent_exports(seeded, tmp_path):
    cfg = ResearchConfig(experiment_id="no-real", dataset_version="empty-real")
    output = tmp_path / "data/private/run"
    result = run(cfg, output, tmp_path, seeded)
    assert result["status"] == "INSUFFICIENT_DATA"
    for key in ("statistics", "portfolio", "sensitivity", "evaluation"):
        assert result["steps"][key]["status"] == "INSUFFICIENT_DATA"
    assert result["steps"]["figures"]["status"] == "COMPLETED"
    assert (output / "company_year_pairs.csv").read_text().count("\n") == 1
    assert "INSUFFICIENT_DATA" in (output / "README.md").read_text()
    assert all(len(h) == 64 for h in result["output_hashes"].values())
    assert len(result["input_hashes"]["analysis"]) == 64


def test_same_dataset_and_config_hash_reproducible():
    first, second = dataset(), dataset()
    assert digest(first) == digest(second)
    second["prices"][0]["close"] += 0.01
    assert digest(first) != digest(second)


def test_sector_summary_does_not_double_count_basis_or_vintage():
    companies = [dict(id=1, sector="Energy")]
    row = dict(
        company_id=1,
        year=2024,
        scope1=1,
        scope2=2,
        units="tCO2e",
        scope2_basis="market-based",
        scope1_status="reported",
        scope2_status="reported",
    )
    result = sector_summary(companies, [row, dict(row, scope2_basis="location-based")], [])
    assert result[0]["disclosure_rows"] == 2
    assert result[0]["unambiguous_carbon_companies"] == 1
    assert result[0]["mean_carbon_tco2e"] == 3
    ambiguous = sector_summary(companies, [row, dict(row, scope1=5)], [])
    assert ambiguous[0]["unambiguous_carbon_companies"] == 0
    assert ambiguous[0]["mean_carbon_tco2e"] is None


def test_dated_classification_never_uses_future_sector_and_filters_after_history():
    data = dataset()
    cfg = BacktestRequest(data_mode="synthetic", end_date=date(2024, 3, 29))
    w = windows(data["calendar"], cfg)[0]
    data["classification_events"] = [
        dict(company_id=20001, effective="2022-01-01", published="2021-12-01", sector="Industrials"),
        dict(company_id=20001, effective="2024-01-02", published="2024-01-03", sector="Energy"),
    ]
    first = at_decision(data, cfg, w)
    assets = first["prepared"]["estimates"]["assets"]
    assert next(a for a in assets if a["company_id"] == 20001)["sector"] == "Industrials"
    data["classification_events"].pop(0)
    with pytest.raises(PortfolioError, match="cannot be backdated"):
        at_decision(data, cfg, w)


def test_security_transition_requires_explicit_price_continuity_review():
    data = dataset()
    cfg = BacktestRequest(data_mode="synthetic", end_date=date(2024, 3, 29))
    w = windows(data["calendar"], cfg)[0]
    data["security_events"] = [
        dict(company_id=20001, effective="2023-01-01", published="2022-12-01", price_continuity_verified=False)
    ]
    with pytest.raises(PortfolioError, match="no automatic price splice"):
        at_decision(data, cfg, w)
    data["security_events"][0]["price_continuity_verified"] = True
    assert at_decision(data, cfg, w)["prepared"]["ids"]


def test_history_event_contract_requires_evidence():
    d = dataset()
    allowed = set(HistoryReviewFile.model_fields)
    payload = {k: v for k, v in d.items() if k in allowed}
    payload["classification_events"] = [
        dict(company_id=20001, effective="2023-01-01", published="2022-12-01", sector="Energy", evidence="short")
    ]
    with pytest.raises(ValidationError):
        HistoryReviewFile.model_validate(payload)


def test_synthetic_annual_analysis_runs_existing_pair_builder():
    from app.api.analysis import Filters, calculation
    from app.services.research import synthetic_analysis

    f = Filters(start_year=2024, end_year=2024, synthetic=True)
    result = calculation(synthetic_analysis(dataset(), f), f)
    assert result["status"] == "exploratory"
    assert result["valid_pairs"] == result["distinct_companies"] == 8
    assert result["p_value_pearson"] is None and result["p_value_spearman"] is None
    assert all(p["disclosure_date"] < date(2024, 1, 1) for p in result["points"])


def test_invalid_analysis_config_rejected_before_output_creation():
    with pytest.raises(ValidationError, match="Cross-section"):
        ResearchConfig(experiment_id="bad", dataset_version="v1", analysis={"start_year": 2022, "end_year": 2024})
    with pytest.raises(ValidationError, match="Unknown analysis"):
        ResearchConfig(experiment_id="bad", dataset_version="v1", analysis={"pretend_verified": True})


def test_synthetic_pipeline_exports_and_records_independent_failure(tmp_path, monkeypatch):
    from app.services import research

    cfg = ResearchConfig(
        experiment_id="synthetic",
        dataset_version="v1",
        data_mode="synthetic",
        portfolio={"data_mode": "synthetic"},
        evaluation={"data_mode": "synthetic", "end_date": "2024-03-29", "penalties": [0, 0.1]},
    )

    def failed_figure(*args):
        raise OSError("fixture export failure")

    monkeypatch.setattr(research, "figures", failed_figure)
    result = run(cfg, tmp_path / "synthetic", tmp_path)
    assert result["status"] == "FAILED"
    assert result["steps"]["statistics"]["status"] == "COMPLETED"
    assert result["steps"]["portfolio"]["status"] == "COMPLETED"
    assert result["steps"]["evaluation"]["status"] == "COMPLETED"
    assert result["steps"]["figures"]["status"] == "FAILED"
    assert result["random_seeds"] == {"portfolio": 20261103, "evaluation": 20261106}
    assert (tmp_path / "synthetic/weights.csv").read_text().count("\n") > 8


def test_dataset_access_failure_is_persisted_not_unrecorded(tmp_path, monkeypatch):
    from app.services import research

    cfg = ResearchConfig(
        experiment_id="unavailable",
        dataset_version="v1",
        data_mode="synthetic",
        portfolio={"data_mode": "synthetic"},
        evaluation={"data_mode": "synthetic"},
    )

    def unavailable(*args):
        raise OSError("fixture dataset access failure")

    monkeypatch.setattr(research, "load_dataset", unavailable)
    result = run(cfg, tmp_path / "run", tmp_path)
    assert result["status"] == "FAILED"
    for name in ("dataset_loading", "statistics", "sectors", "portfolio", "evaluation"):
        assert result["steps"][name]["status"] == "FAILED"
    assert (tmp_path / "run/manifest.json").exists()
