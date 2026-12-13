import math
from datetime import date

import pytest
from pydantic import ValidationError

from app.models.entities import Company, Source, StockPrice
from app.services.coverage_study import YearEndPanel, disclosure_availability, year_end_changes
from app.services.research import ResearchConfig, sector_summary


def test_prior_availability_counts_issuers_once_and_respects_release_cutoff():
    companies = [dict(id=i, sector="Energy") for i in [1, 2, 3]]
    e = dict(
        company_id=1,
        year=2022,
        scope1=1,
        scope2=2,
        units="MtCO2e",
        scope1_status="reported",
        scope2_status="estimated",
        scope2_basis="market-based",
        disclosure_date="2023-12-31",
    )
    emissions = [
        e,
        dict(e, scope2_basis="location-based"),
        dict(e, year=2023),
        dict(e, company_id=2, disclosure_date="2024-01-01"),
        dict(e, company_id=3, disclosure_date=None),
    ]
    rows = disclosure_availability(companies, emissions, 2023, 2025)
    assert [r["both_market"] for r in rows if r["sector"] == "Energy"] == [0, 1, 2]
    summary = sector_summary(companies, emissions, [])
    assert summary[0]["mean_carbon_tco2e"] is None
    assert summary[0]["unambiguous_carbon_companies"] == 3
    assert summary[0]["status"] == "COVERAGE_ONLY"
    assert sector_summary(companies, emissions, [], common_boundary=True)[0]["mean_carbon_tco2e"] == 3000000


def test_scope2_does_not_cross_bases_and_missing_scopes_are_not_summed():
    e = dict(
        company_id=1,
        scope1=0,
        scope2=1,
        scope1_status="reported",
        scope2_status="reported",
        units="ktCO2e",
        scope2_basis="location-based",
        disclosure_date=date(2023, 12, 30),
    )
    other = dict(e, scope1=None, scope2_basis="market-based")
    row = disclosure_availability([dict(id=1, sector="Energy")], [e, other], 2024, 2024)[0]
    assert (row["scope1"], row["scope2_market"], row["both_market"]) == (1, 1, 0)


SPEC = dict(
    manifest="data/private/test/manifest.json",
    manifest_sha256="a" * 64,
    exchange="TEST",
    isins=["DE0007236101"],
    sessions=["2022-12-30", "2023-12-29"],
    evidence="Artificial test of two exact user-supplied sessions.",
)


@pytest.mark.parametrize(
    "dates", [["2022-12-31", "2023-12-29"], ["2022-12-30", "2024-12-31"], ["2022-12-30", "2023-11-30"]]
)
def test_price_endpoints_reject_weekends_skipped_years_and_non_december(dates):
    with pytest.raises(ValidationError):
        YearEndPanel.model_validate({**SPEC, "sessions": dates})


def test_price_only_source_is_explicit_and_never_used_for_synthetic_run():
    with pytest.raises(ValidationError, match="verified real source"):
        ResearchConfig(experiment_id="audit", dataset_version="a", year_end_panel=SPEC)
    with pytest.raises(ValidationError, match="verified real source"):
        ResearchConfig(
            experiment_id="audit",
            dataset_version="a",
            year_end_panel=SPEC,
            source_manifests=[SPEC["manifest"]],
            data_mode="synthetic",
            portfolio={"data_mode": "synthetic"},
            evaluation={"data_mode": "synthetic"},
        )


def test_same_listing_price_changes_are_source_locked_and_exclude_adjusted_prices(db):
    spec = YearEndPanel(**SPEC)
    source = Source(name="test", reference="test", synthetic=False, manifest_sha256="a" * 64)
    db.add(source)
    db.flush()
    company = Company(
        name="test",
        isin=spec.isins[0],
        source_id=source.id,
        exchange=spec.exchange,
        ticker="FIX",
        sector="Energy",
        currency="EUR",
    )
    db.add(company)
    db.flush()
    for i, d in enumerate(spec.sessions):
        db.add(
            StockPrice(
                company_id=company.id,
                date=d,
                close=100 + 10 * i,
                adjusted_close=200,
                currency="EUR",
                source_id=source.id,
            )
        )
        db.flush()
        if not i:
            with pytest.raises(ValueError, match="complete source"):
                year_end_changes(db, spec, source.manifest_sha256)
    result = year_end_changes(db, spec, source.manifest_sha256)["observations"][0]
    assert result["simple_price_change"] == pytest.approx(0.1)
    assert result["log_price_change"] == pytest.approx(math.log(1.1))
    with pytest.raises(ValueError, match="fingerprint"):
        year_end_changes(db, spec, "b" * 64)
    company.currency = "CHF"
    with pytest.raises(ValueError, match="quotation"):
        year_end_changes(db, spec, source.manifest_sha256)


def test_invalid_strategy_cannot_label_a_run_completed(tmp_path, monkeypatch):
    from app.services import research

    cfg = ResearchConfig(
        experiment_id="invalid",
        dataset_version="test",
        data_mode="synthetic",
        portfolio={"data_mode": "synthetic", "max_weight": 0.01},
        evaluation={"data_mode": "synthetic", "end_date": "2024-02-29"},
    )
    monkeypatch.setattr(research, "figures", lambda *_: dict(status="success"))
    manifest = research.run(cfg, tmp_path / "synthetic", tmp_path)
    assert manifest["steps"]["portfolio"]["status"] == "INVALID_INPUT"
    assert manifest["status"] == "INVALID_INPUT"
    assert (tmp_path / "synthetic" / "scope_correlations.csv").read_text().count("\n") == 4


def test_study_excludes_synthetic_fixtures_and_requires_real_config(client, tmp_path, monkeypatch):
    import json

    path = tmp_path / "study.json"
    monkeypatch.setenv("RESEARCH_CONFIG_FILE", str(path))
    endpoint = "/api/analysis/coverage-study"
    assert client.get(endpoint).status_code == 503
    config = dict(data_mode="real", source_manifests=[SPEC["manifest"]], analysis={}, year_end_panel=SPEC)
    path.write_text(json.dumps(config))
    data = client.get(endpoint).json()
    assert data["issuer_years"] == 0 and not data["price_changes"]
    assert all(r["companies"] == r["both_market"] == 0 for r in data["prior_disclosures"])
    config["analysis"] = {"data_mode": "synthetic"}
    path.write_text(json.dumps(config))
    assert client.get(endpoint).status_code == 503


def test_archive_replay_keeps_source_fingerprint_without_git(tmp_path):
    from app.services.research import code_identity

    scripts = tmp_path / "scripts"
    scripts.mkdir()
    (tmp_path / ".env").write_text("excluded")
    script = scripts / "run_research.py"
    script.write_text("# test")
    first = code_identity(tmp_path)
    assert first["git_commit"] is first["git_dirty"] is None
    assert list(first["source_files"]) == ["scripts/run_research.py"]
    script.write_text("# changed")
    assert code_identity(tmp_path)["source_sha256"] != first["source_sha256"]
