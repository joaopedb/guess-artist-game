"""Public game contracts. The secret artist is never part of them."""

from datetime import date

from pydantic import BaseModel, Field


class GuessView(BaseModel):
    attempt: int
    guessed: dict[str, object]
    fields: dict[str, dict[str, object]]
    unlocked_seconds: int
    solved: bool
    finished: bool


class Reveal(BaseModel):
    artist: str
    track: str
    cover_url: str | None = None
    preview_url: str | None = None


class GuessResponse(GuessView):
    reveal: Reveal | None = None


class GuessRequest(BaseModel):
    genre: str
    artist_id: int = Field(gt=0)


class TodayResponse(BaseModel):
    genre: str
    challenge_date: date
    max_attempts: int
    unlocked_seconds: int
    status: str
    track_id: int
    guesses: list[GuessView]
    reveal: Reveal | None = None


class ArtistSuggestion(BaseModel):
    id: int
    name: str
    country: str


class ArtistCatalogEntry(BaseModel):
    """One eligible artist, sent once so the front can filter without a DB hit."""

    id: int
    name: str
    normalized_name: str
    country: str


class BootstrapResponse(BaseModel):
    """Everything public needed to render the day without per-action reads."""

    challenge_date: date
    catalog: list[ArtistCatalogEntry]
    categories: dict[str, TodayResponse]


class DailyPreparationResponse(BaseModel):
    """Result of the protected midnight job; safe to repeat."""

    challenge_date: date
    created: list[str]
    already_present: list[str]
    without_audio: list[str]
