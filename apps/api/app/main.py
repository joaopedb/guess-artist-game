"""FastAPI entry point. Phase 0 exposes the infrastructure health check."""

from collections.abc import Awaitable, Callable

from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware

from app.infra.config import get_settings
from app.routers import admin, audio, game, search

settings = get_settings()

app = FastAPI(title="Guess Artist API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def no_store_for_game(
    request: Request,
    call_next: Callable[[Request], Awaitable[Response]],
) -> Response:
    """Game responses must never be cached with the secret inside."""
    response = await call_next(request)
    if request.url.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"
    return response


app.include_router(game.router)
app.include_router(search.router)
app.include_router(admin.router)
app.include_router(audio.router)


@app.get("/health", tags=["infra"])
async def health() -> dict[str, str]:
    return {"status": "ok"}
