"""Protected internal endpoint called by the midnight GitHub Actions cron."""

from datetime import date, timedelta
from secrets import compare_digest

from fastapi import APIRouter, Depends, Header, HTTPException

from app.domain.daily import CATEGORIES, game_date
from app.infra.config import get_settings
from app.infra.db import SessionDep
from app.schemas.game import DailyPreparationResponse
from app.services.daily import prepare_day
from app.services.preview import prepare_previews

router = APIRouter(prefix="/api/internal", tags=["internal"])


def require_prepare_token(
    x_daily_token: str | None = Header(default=None, alias="X-Daily-Token"),
) -> None:
    expected = get_settings().daily_prepare_token
    if not expected or x_daily_token is None:
        raise HTTPException(status_code=401, detail="token inválido")
    # compare_digest on str rejects non-ASCII; headers are untrusted input.
    if not compare_digest(x_daily_token.encode("utf-8"), expected.encode("utf-8")):
        raise HTTPException(status_code=401, detail="token inválido")


def _target_day(day: date | None) -> date:
    """Allow a one-day window around today for operational recovery only."""
    today = game_date()
    target = day or today
    if not today - timedelta(days=1) <= target <= today + timedelta(days=1):
        raise HTTPException(status_code=400, detail="data fora da janela permitida")
    return target


@router.post(
    "/daily/prepare",
    response_model=DailyPreparationResponse,
    dependencies=[Depends(require_prepare_token)],
)
async def prepare_daily(
    session: SessionDep,
    day: date | None = None,
) -> DailyPreparationResponse:
    """Create the missing challenges for a date. Idempotent and safe to retry."""
    target = _target_day(day)
    async with session.begin():
        created = await prepare_day(session, target)
    # Apple calls must not hold a DB lock; prepare_previews owns short transactions.
    without_audio = await prepare_previews(session, target)
    return DailyPreparationResponse(
        challenge_date=target,
        created=created,
        already_present=[slug for slug in CATEGORIES if slug not in created],
        without_audio=without_audio,
    )
