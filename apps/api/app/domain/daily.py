"""Calendar rules for the daily challenge (game.md section 2)."""

from datetime import UTC, date, datetime
from zoneinfo import ZoneInfo

GAME_TIMEZONE = ZoneInfo("America/Sao_Paulo")
CATEGORIES = ("rock", "pop", "indie", "brasil", "geral")


def game_date(now: datetime | None = None) -> date:
    """Return the game's local date; the day flips at 00:00 in São Paulo."""
    moment = now or datetime.now(tz=UTC)
    if moment.tzinfo is None:
        moment = moment.replace(tzinfo=UTC)
    return moment.astimezone(GAME_TIMEZONE).date()


def valid_category(value: str) -> bool:
    return value in CATEGORIES
