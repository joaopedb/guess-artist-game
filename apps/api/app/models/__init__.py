"""Every SQLAlchemy model is imported here so Alembic sees the whole metadata."""

from app.models.base import Base
from app.models.cache import ExternalCache
from app.models.catalog import Artist, ArtistGenre, Genre, Track
from app.models.game import DailyArtistUsage, DailyChallenge, GameSession, Guess

__all__ = [
    "Artist",
    "ArtistGenre",
    "Base",
    "DailyArtistUsage",
    "DailyChallenge",
    "ExternalCache",
    "GameSession",
    "Genre",
    "Guess",
    "Track",
]
