"""Read a selected cohort without materialising unrelated price histories."""

from sqlalchemy import select


def observations(db, model, company_ids, sources, *, synthetic):
    if not company_ids or not sources:
        return []
    query = (
        select(model.__table__)
        .where(model.company_id.in_(company_ids), model.source_id.in_(sources.keys()))
        .order_by(model.id)
        .execution_options(yield_per=4096)
    )
    return [{**row, "synthetic": synthetic} for row in db.execute(query).mappings()]
