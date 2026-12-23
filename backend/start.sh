#!/bin/sh
set -eu

alembic upgrade head

if [ "${SEED_DEMO_DATA:-}" = "1" ]; then
    for kind in companies prices emissions; do
        python -m app.services.ingest "$kind" "/data/samples/synthetic_${kind}.csv" \
            --source "Synthetic demonstration v1" --reference data/samples --synthetic --skip-imported
    done

    python -m app.services.ingest fx /data/real/ecb_2020_2025/real_fx.csv \
        --manifest /data/real/ecb_2020_2025/manifest.json --real --skip-imported
fi

exec uvicorn app.main:app --host 0.0.0.0 --port 8000
