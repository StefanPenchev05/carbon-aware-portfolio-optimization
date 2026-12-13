"""Descriptive audit only. These observations never enter the estimation matrix."""

import math
from datetime import date
from itertools import pairwise

from pydantic import BaseModel, ConfigDict, Field, model_validator
from sqlalchemy import select

from app.models.entities import Company, Source, StockPrice
from app.services.analysis import SECTORS, carbon_value
from app.services.preparation import day
from app.services.provenance import valid_isin


class YearEndPanel(BaseModel):
    """Explicit, externally checked closing dates for a single source and venue."""

    model_config = ConfigDict(extra="forbid")
    manifest: str
    manifest_sha256: str = Field(pattern=r"^[a-f0-9]{64}$")
    exchange: str
    isins: list[str] = Field(min_length=1)
    sessions: list[date] = Field(min_length=2)
    evidence: str = Field(min_length=20)

    @model_validator(mode="after")
    def check_panel(self):
        if len(set(self.isins)) != len(self.isins) or not all(map(valid_isin, self.isins)):
            raise ValueError("Require unique valid ISINs")
        if any(d.month != 12 or d.weekday() > 4 for d in self.sessions) or any(
            b.year != a.year + 1 for a, b in pairwise(self.sessions)
        ):
            raise ValueError("Supply the confirmed December closing sessions of consecutive years")
        return self


def year_end_changes(db, panel, manifest_hash):
    """Compare only raw same-line closes without assuming an adjusted return chain."""
    if panel.manifest_sha256 != manifest_hash:
        raise ValueError("Year-end source fingerprint does not match the reviewed manifest")
    observations = []
    for isin in panel.isins:
        company = db.scalar(
            select(Company)
            .join(Source)
            .where(Company.isin == isin, Company.exchange == panel.exchange, Source.synthetic.is_(False))
        )
        if not company:
            raise ValueError("Unknown real listing for price-only study")
        rows = list(
            db.scalars(
                select(StockPrice)
                .join(Source)
                .where(
                    StockPrice.company_id == company.id,
                    StockPrice.date.in_(panel.sessions),
                    Source.synthetic.is_(False),
                    Source.manifest_sha256 == manifest_hash,
                )
                .order_by(StockPrice.date)
            )
        )
        if [r.date for r in rows] != panel.sessions or len({(r.source_id, r.adjustment_method) for r in rows}) != 1:
            raise ValueError("Require a single complete source for reviewed year-end dates")
        if any(r.currency != company.currency or not math.isfinite(r.close) or r.close <= 0 for r in rows):
            raise ValueError("Invalid or incompatible quotation")
        for a, b in pairwise(rows):
            ratio = b.close / a.close
            if not math.isfinite(ratio) or ratio <= 0:
                raise ValueError("Invalid closing price ratio")
            observations.append(
                dict(
                    isin=isin,
                    company=company.name,
                    exchange=panel.exchange,
                    currency=company.currency,
                    start=a.date,
                    end=b.date,
                    simple_price_change=ratio - 1,
                    log_price_change=math.log(ratio),
                    interpretation="Unadjusted endpoints only. No dividends, capital adjustments or daily inference.",
                )
            )
    return dict(status="success", observations=observations, evidence=panel.evidence)


def disclosure_availability(companies, emissions, start_year, end_year):
    """Count firms with at least one dated disclosure. Do not rank, average or repeat firms."""
    results = []
    for year in range(start_year, end_year + 1):
        for sector in SECTORS:
            ids = {c["id"] for c in companies if c["sector"] == sector}
            prior = [
                e
                for e in emissions
                if e["company_id"] in ids and e.get("disclosure_date") and day(e["disclosure_date"]) < date(year, 1, 1)
            ]
            counts = {
                metric: len({e["company_id"] for e in prior if carbon_value(e, metric, "market-based")[1] is None})
                for metric in ("scope1", "scope2", "scope1+2")
            }
            results.append(
                dict(
                    year=year,
                    sector=sector,
                    companies=len(ids),
                    scope1=counts["scope1"],
                    scope2_market=counts["scope2"],
                    both_market=counts["scope1+2"],
                )
            )
    return results
