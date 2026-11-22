"""add game_sessions.visitor_id

Revision ID: c4d8e1a7b930
Revises: 2c2ecb7d726c
Create Date: 2026-11-20 02:10:00.000000

One anonymous visitor can now have one session per category on the same day.
The cookie keeps its old name (``sid``) but points to ``visitor_id`` instead of
a single session id. Existing rows are backfilled with their own id, so an old
cookie keeps working for the category it was already playing.
"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "c4d8e1a7b930"
down_revision: str | None = "2c2ecb7d726c"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column("game_sessions", sa.Column("visitor_id", sa.UUID(), nullable=True))
    op.execute("UPDATE game_sessions SET visitor_id = id")
    op.alter_column("game_sessions", "visitor_id", nullable=False)
    op.create_unique_constraint(
        "uq_game_sessions_visitor_day_genre",
        "game_sessions",
        ["visitor_id", "challenge_date", "genre_id"],
    )


def downgrade() -> None:
    op.drop_constraint(
        "uq_game_sessions_visitor_day_genre", "game_sessions", type_="unique"
    )
    op.drop_column("game_sessions", "visitor_id")
