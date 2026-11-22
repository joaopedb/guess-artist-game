"""Anonymous visitor cookie.

F2 stores an opaque UUID without a signature; F4 will replace this with an
``itsdangerous`` signature, rate limiting and hardened cookie flags. The cookie
identifies the visitor, not one single session: each category has its own
``game_sessions`` row for the same visitor and date.
"""

from uuid import UUID

from fastapi import Request, Response

from app.infra.config import get_settings

SESSION_COOKIE = "sid"


def set_session_cookie(response: Response, session_id: UUID) -> None:
    response.set_cookie(
        key=SESSION_COOKIE,
        value=str(session_id),
        httponly=True,
        samesite="lax",
        secure=get_settings().is_production,
        path="/",
    )


def read_session_cookie(request: Request) -> UUID | None:
    raw = request.cookies.get(SESSION_COOKIE)
    if not raw:
        return None
    try:
        return UUID(raw)
    except ValueError:
        return None
