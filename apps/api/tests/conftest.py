"""Deterministic settings for tests: never use the developer's real .env values."""

import os

if os.environ.get("RUN_DB_TESTS") != "1":
    os.environ.setdefault(
        "DATABASE_URL", "postgresql://user:pass@localhost:6543/postgres?pgbouncer=true"
    )
    os.environ.setdefault("SESSION_SECRET", "t" * 64)
    os.environ.setdefault("ENV", "local")
    os.environ.setdefault("ALLOWED_ORIGINS", "http://localhost:5173")
