FROM python:3.12-slim
WORKDIR /app
COPY pyproject.toml requirements.lock ./
COPY app app
RUN pip install --no-cache-dir -c requirements.lock .
COPY alembic alembic
COPY alembic.ini .
COPY start.sh .
CMD ["sh", "start.sh"]
