"""Game tables: daily challenges, anonymous sessions and guesses."""

from datetime import date, datetime
from uuid import UUID, uuid4

from sqlalchemy import Date, Enum, ForeignKey, Integer, UniqueConstraint, func
from sqlalchemy.dialects.postgresql import JSONB, TIMESTAMP
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base

GameStatus = Enum("playing", "won", "lost", name="game_status_enum")


class DailyChallenge(Base):
    __tablename__ = "daily_challenges"
    __table_args__ = (
        UniqueConstraint(
            "challenge_date", "genre_id", name="uq_daily_challenges_date_genre"
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    challenge_date: Mapped[date] = mapped_column(Date, nullable=False)
    genre_id: Mapped[int] = mapped_column(
        ForeignKey("genres.id", ondelete="RESTRICT"), nullable=False
    )
    track_id: Mapped[int] = mapped_column(
        ForeignKey("tracks.id", ondelete="RESTRICT"), nullable=False
    )
    secret_artist_id: Mapped[int] = mapped_column(
        ForeignKey("artists.id", ondelete="RESTRICT"), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), nullable=False, server_default=func.now()
    )


class DailyArtistUsage(Base):
    """Guarantees that one artist is never the secret in two genres on the same day."""

    __tablename__ = "daily_artist_usage"

    challenge_date: Mapped[date] = mapped_column(Date, primary_key=True)
    artist_id: Mapped[int] = mapped_column(
        ForeignKey("artists.id", ondelete="CASCADE"), primary_key=True
    )


class GameSession(Base):
    __tablename__ = "game_sessions"
    __table_args__ = (
        UniqueConstraint(
            "visitor_id",
            "challenge_date",
            "genre_id",
            name="uq_game_sessions_visitor_day_genre",
        ),
    )

    id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True), primary_key=True, default=uuid4
    )
    visitor_id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), nullable=False)
    challenge_date: Mapped[date] = mapped_column(Date, nullable=False)
    genre_id: Mapped[int] = mapped_column(
        ForeignKey("genres.id", ondelete="RESTRICT"), nullable=False
    )
    status: Mapped[str] = mapped_column(
        GameStatus, nullable=False, server_default="playing"
    )
    started_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), nullable=False, server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )


class Guess(Base):
    __tablename__ = "guesses"
    __table_args__ = (
        UniqueConstraint(
            "session_id", "attempt_number", name="uq_guesses_session_attempt"
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    session_id: Mapped[UUID] = mapped_column(
        ForeignKey("game_sessions.id", ondelete="CASCADE"), nullable=False
    )
    attempt_number: Mapped[int] = mapped_column(Integer, nullable=False)
    guessed_artist_id: Mapped[int] = mapped_column(
        ForeignKey("artists.id", ondelete="RESTRICT"), nullable=False
    )
    result_json: Mapped[dict[str, object]] = mapped_column(JSONB, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), nullable=False, server_default=func.now()
    )
