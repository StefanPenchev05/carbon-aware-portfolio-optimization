from datetime import date

import pytest
from pydantic import ValidationError

from app.models.entities import FXRate, Source
from app.services.research import ResearchConfig

HISTORY = {"data_mode": "synthetic", "start_year": 2024, "end_year": 2024}


def test_history_does_not_replace_database_fixtures_or_real_default(client):
    assert client.get("/api/analysis/companies").json() == []
    assert client.get("/api/analysis/readiness?synthetic=true").json()["company_count"] == 3
    assert client.get("/api/analysis/readiness?data_mode=real&synthetic=true").status_code == 422
    assert client.get("/api/analysis/companies?data_mode=typo").status_code == 422
    companies = client.get("/api/analysis/companies?data_mode=synthetic").json()
    assert len(companies) == 8 and all(c["synthetic"] for c in companies)
    response = client.get("/api/analysis/readiness", params=HISTORY).json()
    assert response["company_count"] == 8
    correlation = response["correlation"]
    assert correlation["synthetic"] and correlation["valid_pairs"] == 8
    assert correlation["p_value_pearson"] is None
    assert {p["company_id"] for p in correlation["points"]} == {c["id"] for c in companies}


def test_history_filters_and_display_calendar(client):
    one = {**HISTORY, "company_id": 20001}
    rows = client.get("/api/analysis/returns", params=one).json()
    assert rows["synthetic"] and len(rows["series"]) == len(rows["carbon"]) == 1
    series = rows["series"][0]
    assert series["company_id"] == rows["carbon"][0]["company_id"] == 20001
    assert series["completeness"] == 1
    assert series["daily"][0]["simple_return"] is None
    assert series["valid_returns"] == series["price_count"] - 1
    assert series["annualized_volatility"] > 0
    assert {p["frequency"] for p in series["periods"]} == {"M", "Y"}
    assert client.get("/api/analysis/readiness", params=one).json()["price_count"] < 1100
    result = client.get("/api/analysis/correlations", params={**HISTORY, "methodology": "other"}).json()
    assert result["valid_pairs"] == 0 and result["coefficient_pearson"] is None
    result = client.get("/api/analysis/sectors", params=HISTORY).json()
    assert sum(r["valid_pairs"] for r in result.values()) == 8
    assert all(r["coefficient_spearman"] is None and r["synthetic"] for r in result.values())


def test_experiment_cannot_override_real_mode_with_history_selector():
    with pytest.raises(ValidationError, match="Analysis mode"):
        ResearchConfig(experiment_id="mode", dataset_version="v1", analysis=HISTORY)


def test_fx_is_ordered_unfilled_and_excludes_other_feeds(client, seeded):
    ecb = "https://www.ecb.europa.eu/stats/eurofxref/eurofxref-hist.xml"
    for i, ref in enumerate((ecb, ecb, "another feed", ecb)):
        source = Source(name=f"Fixture {i}", synthetic=i == 1, reference=ref)
        seeded.add(source)
        seeded.flush()
        for d in (4, 2):
            seeded.add(
                FXRate(source_id=source.id, date=date(2023, 1, d), base_currency="EUR", quote_currency="CHF", rate=d)
            )
        seeded.commit()
        if i == 2:
            assert client.get("/api/data/fx?currency=CHF").json() == [
                {"date": "2023-01-02", "rate": 2},
                {"date": "2023-01-04", "rate": 4},
            ]
    assert client.get("/api/data/fx?currency=CHF").status_code == 409
    assert client.get("/api/data/fx?currency=GBP").json() == []
    assert client.get("/api/data/fx?currency=gb").status_code == 422


def test_fx_accepts_disjoint_ecb_extensions_only(client, seeded):
    ecb = "https://www.ecb.europa.eu/stats/eurofxref/eurofxref-hist.xml"
    for year in (2025, 2026):
        source = Source(name=f"Archive {year}", synthetic=False, reference=ecb)
        seeded.add(source)
        seeded.flush()
        seeded.add(
            FXRate(source_id=source.id, date=date(year, 1, 2), base_currency="EUR", quote_currency="PLN", rate=4)
        )
    seeded.commit()
    assert client.get("/api/data/fx?currency=PLN").json() == [
        {"date": "2025-01-02", "rate": 4},
        {"date": "2026-01-02", "rate": 4},
    ]
    seeded.add(FXRate(source_id=source.id, date=date(2024, 1, 2), base_currency="EUR", quote_currency="PLN", rate=4))
    seeded.commit()
    assert client.get("/api/data/fx?currency=PLN").status_code == 409


def test_membership_audit_keeps_distinct_sources_and_dates_in_order(client, seeded):
    from app.models.entities import IndexMembership

    company = client.get("/api/data/quality?synthetic=true").json()["companies"][0]
    for i, month in enumerate([10, 9]):
        source = Source(name=f"Snapshot {i}", synthetic=True, reference="test", manifest_sha256=str(i) * 64)
        seeded.add(source)
        seeded.flush()
        seeded.add(
            IndexMembership(
                company_id=company["company_id"], index_name="Test", as_of=date(2026, month, 1), source_id=source.id
            )
        )
    seeded.commit()
    row = client.get("/api/data/quality?synthetic=true").json()["companies"][0]
    assert row["membership_snapshots"] == 2
    assert row["membership_evidence"] == [
        dict(index_name="Test", as_of="2026-09-01", manifest_sha256="1" * 64),
        dict(index_name="Test", as_of="2026-10-01", manifest_sha256="0" * 64),
    ]


def test_company_observations_carry_the_selected_listing_isin(client):
    for company in client.get("/api/companies").json():
        for name in ("prices", "emissions"):
            rows = client.get(f"/api/companies/{company['id']}/{name}").json()
            assert all(row["isin"] == company["isin"] for row in rows)
