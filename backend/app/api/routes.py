from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import select, text
from sqlalchemy.exc import SQLAlchemyError

from app.core.database import get_db
from app.models.entities import CarbonEmission, FXRate, Source, StockPrice
from app.repositories import catalog
from app.schemas.data import CompanyOut, CoverageOut, EmissionOut, PriceOut

router = APIRouter(prefix="/api")


@router.get("/health")
def health(db=Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
    except SQLAlchemyError:
        raise HTTPException(503, "Database unavailable") from None
    return {"status": "ok", "database": "connected"}


@router.get("/companies", response_model=list[CompanyOut])
def companies(sector: str | None = None, db=Depends(get_db)):
    return [catalog.serialize(db, c) for c in catalog.companies(db, sector)]


def require_company(db, company_id):
    item = catalog.company(db, company_id)
    if item is None:
        raise HTTPException(404, "Company not found")
    return item


@router.get("/companies/{company_id}", response_model=CompanyOut)
def company(company_id: int, db=Depends(get_db)):
    return catalog.serialize(db, require_company(db, company_id))


@router.get("/companies/{company_id}/prices", response_model=list[PriceOut])
def prices(company_id: int, start: date | None = None, end: date | None = None, db=Depends(get_db)):
    company = require_company(db, company_id)
    if start and end and start > end:
        raise HTTPException(422, "start must not be after end")
    return [
        {**catalog.serialize(db, p), "isin": company.isin}
        for p in catalog.observations(db, StockPrice, company_id, start, end)
    ]


@router.get("/companies/{company_id}/emissions", response_model=list[EmissionOut])
def emissions(
    company_id: int,
    start_year: int | None = Query(None, ge=1900, le=2200),
    end_year: int | None = Query(None, ge=1900, le=2200),
    db=Depends(get_db),
):
    company = require_company(db, company_id)
    if start_year is not None and end_year is not None and start_year > end_year:
        raise HTTPException(422, "start_year must not be after end_year")
    return [
        {**catalog.serialize(db, p), "isin": company.isin}
        for p in catalog.observations(db, CarbonEmission, company_id, start_year, end_year)
    ]


@router.get("/data/coverage", response_model=list[CoverageOut])
def coverage(db=Depends(get_db)):
    return catalog.coverage(db)


@router.get("/data/quality")
def quality(synthetic: bool = False, db=Depends(get_db)):
    from app.services.quality import data_quality

    return data_quality(db, synthetic)


class ReferenceRate(BaseModel):
    date: date
    rate: float


@router.get("/data/fx", response_model=list[ReferenceRate])
def reference_rates(currency: str = Query(pattern="^[A-Z]{3}$"), db=Depends(get_db)):
    """Observed ECB reference quotes in units of the requested currency per EUR."""
    query = (
        select(FXRate)
        .join(Source)
        .where(
            Source.synthetic.is_(False),
            Source.reference == "https://www.ecb.europa.eu/stats/eurofxref/eurofxref-hist.xml",
            FXRate.base_currency == "EUR",
            FXRate.quote_currency == currency,
        )
        .order_by(FXRate.date)
    )
    rates = list(db.scalars(query))
    # Allow a later ECB archive to extend a completed period. Do not mix
    # overlapping vintages or choose between competing quotes on the same day.
    seen_sources = set()
    previous = None
    for rate in rates:
        if previous is None or rate.source_id != previous.source_id:
            if rate.source_id in seen_sources or (previous and previous.date == rate.date):
                raise HTTPException(409, "Overlapping ECB vintages. Select a single reviewed source before plotting.")
            seen_sources.add(rate.source_id)
        previous = rate
    return rates
