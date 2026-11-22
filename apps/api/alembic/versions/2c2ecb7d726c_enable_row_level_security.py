"""enable row level security

Revision ID: 2c2ecb7d726c
Revises: 9e8e0176a12e
Create Date: 2026-11-19 11:02:56.089536

Defense in depth only: the API connects as the table owner (postgres role),
which bypasses RLS by design. With RLS enabled and no policies, the anon and
authenticated roles see zero rows if the Supabase anon key ever leaks.
"""

from collections.abc import Sequence

from alembic import op

revision: str = "2c2ecb7d726c"
down_revision: str | None = "9e8e0176a12e"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

TABLES = (
    "artists",
    "artist_genres",
    "daily_artist_usage",
    "daily_challenges",
    "external_cache",
    "game_sessions",
    "genres",
    "guesses",
    "tracks",
)


def upgrade() -> None:
    # Table names are fixed constants from the schema, never external input.
    for table in TABLES:
        op.execute(f"ALTER TABLE {table} ENABLE ROW LEVEL SECURITY")


def downgrade() -> None:
    for table in TABLES:
        op.execute(f"ALTER TABLE {table} DISABLE ROW LEVEL SECURITY")
