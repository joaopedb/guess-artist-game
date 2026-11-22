"""End-to-end coverage of the F2 routers.

Skipped by default because CI has no database. Run locally with::

    RUN_DB_TESTS=1 pytest -q tests/test_game_api.py

The fixtures remove only the rows created by each test.
"""

import os
from collections.abc import AsyncIterator
from uuid import UUID

import httpx
import pytest
import pytest_asyncio
from sqlalchemy import delete, select

from app.domain.daily import CATEGORIES, game_date
from app.domain.eligibility import eligible_artist_filter
from app.infra.db import get_session_factory
from app.main import app
from app.models import (
    Artist,
    DailyArtistUsage,
    DailyChallenge,
    GameSession,
    Genre,
    Guess,
)

pytestmark = pytest.mark.skipif(
    os.getenv("RUN_DB_TESTS") != "1",
    reason="precisa do banco local; use RUN_DB_TESTS=1",
)


@pytest_asyncio.fixture
async def api() -> AsyncIterator[tuple[httpx.AsyncClient, int]]:
    factory = get_session_factory()
    day = game_date()
    genre_ids: dict[str, int] = {}
    prior_challenges: set[int] = set()
    prior_sessions: set[UUID] = set()

    async with factory() as session:
        for slug in CATEGORIES:
            genre_id = (
                await session.execute(select(Genre.id).where(Genre.slug == slug))
            ).scalar_one()
            genre_ids[slug] = int(genre_id)
            prior_challenges.update(
                (
                    await session.execute(
                        select(DailyChallenge.id).where(
                            DailyChallenge.challenge_date == day,
                            DailyChallenge.genre_id == genre_id,
                        )
                    )
                )
                .scalars()
                .all()
            )
            prior_sessions.update(
                (
                    await session.execute(
                        select(GameSession.id).where(
                            GameSession.challenge_date == day,
                            GameSession.genre_id == genre_id,
                        )
                    )
                )
                .scalars()
                .all()
            )

    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        yield client, genre_ids["geral"]

    async with factory() as session:
        current_challenges: set[int] = set()
        current_sessions: set[UUID] = set()
        for genre_id in genre_ids.values():
            current_challenges.update(
                (
                    await session.execute(
                        select(DailyChallenge.id).where(
                            DailyChallenge.challenge_date == day,
                            DailyChallenge.genre_id == genre_id,
                        )
                    )
                )
                .scalars()
                .all()
            )
            current_sessions.update(
                (
                    await session.execute(
                        select(GameSession.id).where(
                            GameSession.challenge_date == day,
                            GameSession.genre_id == genre_id,
                        )
                    )
                )
                .scalars()
                .all()
            )
        new_sessions = current_sessions - prior_sessions
        new_challenges = current_challenges - prior_challenges

        if new_sessions:
            await session.execute(
                delete(Guess).where(Guess.session_id.in_(new_sessions))
            )
            await session.execute(
                delete(GameSession).where(GameSession.id.in_(new_sessions))
            )
        created = (
            (
                await session.execute(
                    select(DailyChallenge).where(DailyChallenge.id.in_(new_challenges))
                )
            )
            .scalars()
            .all()
        )
        for challenge in created:
            await session.execute(
                delete(DailyArtistUsage).where(
                    DailyArtistUsage.challenge_date == challenge.challenge_date,
                    DailyArtistUsage.artist_id == challenge.secret_artist_id,
                )
            )
        if new_challenges:
            await session.execute(
                delete(DailyChallenge).where(DailyChallenge.id.in_(new_challenges))
            )
        await session.commit()


async def _secret_and_wrong_ids(genre_id: int, count: int = 6) -> tuple[int, list[int]]:
    factory = get_session_factory()
    day = game_date()
    async with factory() as session:
        challenge = (
            await session.execute(
                select(DailyChallenge).where(
                    DailyChallenge.challenge_date == day,
                    DailyChallenge.genre_id == genre_id,
                )
            )
        ).scalar_one()
        secret = challenge.secret_artist_id
        wrong = list(
            (
                await session.execute(
                    select(Artist.id)
                    .where(eligible_artist_filter(), Artist.id != secret)
                    .order_by(Artist.id)
                    .limit(count)
                )
            )
            .scalars()
            .all()
        )
    return int(secret), wrong


@pytest.mark.asyncio
async def test_full_game_cycle(api: tuple[httpx.AsyncClient, int]) -> None:
    client, genre_id = api

    response = await client.get("/api/game/today", params={"genre": "geral"})
    assert response.status_code == 200
    assert response.headers["cache-control"] == "no-store"
    today = response.json()
    assert today["status"] == "playing"
    assert today["unlocked_seconds"] == 2
    assert today["guesses"] == []
    assert "secret_artist_id" not in today

    secret, wrong = await _secret_and_wrong_ids(genre_id)

    response = await client.post(
        "/api/game/guess", json={"genre": "geral", "artist_id": wrong[0]}
    )
    assert response.status_code == 200
    first = response.json()
    assert first["unlocked_seconds"] == 4
    assert first["finished"] is False
    assert first["reveal"] is None
    assert set(first["fields"]) == {
        "name",
        "genre",
        "debut_year",
        "track_year",
        "country",
        "formation",
    }

    response = await client.post(
        "/api/game/guess", json={"genre": "geral", "artist_id": wrong[0]}
    )
    assert response.status_code == 409

    resumed = (await client.get("/api/game/today", params={"genre": "geral"})).json()
    assert len(resumed["guesses"]) == 1
    assert resumed["unlocked_seconds"] == 4

    response = await client.post(
        "/api/game/guess", json={"genre": "geral", "artist_id": secret}
    )
    won = response.json()
    assert response.status_code == 200
    assert won["solved"] is True
    assert won["finished"] is True
    assert won["unlocked_seconds"] == 30
    assert won["reveal"]["artist"]

    response = await client.post(
        "/api/game/guess", json={"genre": "geral", "artist_id": secret}
    )
    assert response.status_code == 409

    resumed = (await client.get("/api/game/today", params={"genre": "geral"})).json()
    assert resumed["status"] == "won"
    assert resumed["unlocked_seconds"] == 30
    assert resumed["reveal"] == won["reveal"]


@pytest.mark.asyncio
async def test_loss_on_sixth_attempt(api: tuple[httpx.AsyncClient, int]) -> None:
    _, genre_id = api

    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app), base_url="http://test"
    ) as client:
        await client.get("/api/game/today", params={"genre": "geral"})
        _, wrong = await _secret_and_wrong_ids(genre_id)
        unlocked = []
        for artist_id in wrong:
            response = await client.post(
                "/api/game/guess", json={"genre": "geral", "artist_id": artist_id}
            )
            assert response.status_code == 200
            unlocked.append(response.json()["unlocked_seconds"])

        assert unlocked == [4, 7, 11, 15, 15, 30]
        last = response.json()
        assert last["finished"] is True
        assert last["solved"] is False
        assert last["reveal"]["artist"]

        response = await client.post(
            "/api/game/guess", json={"genre": "geral", "artist_id": wrong[0]}
        )
        assert response.status_code == 409


@pytest.mark.asyncio
async def test_search_and_validation(api: tuple[httpx.AsyncClient, int]) -> None:
    client, _ = api

    response = await client.get("/api/search/artists", params={"q": "legiao"})
    assert response.status_code == 200
    assert any(item["name"] == "Legião Urbana" for item in response.json())

    response = await client.get("/api/game/today", params={"genre": "jazz"})
    assert response.status_code == 400

    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app), base_url="http://test"
    ) as anonymous:
        response = await anonymous.get("/api/search/artists", params={"q": "zzzz"})
        assert response.json() == []

        response = await anonymous.post(
            "/api/game/guess", json={"genre": "geral", "artist_id": 1}
        )
        assert response.status_code == 401


@pytest.mark.asyncio
async def test_bootstrap_delivers_every_category(
    api: tuple[httpx.AsyncClient, int],
) -> None:
    client, genre_id = api

    response = await client.get("/api/game/bootstrap")
    assert response.status_code == 200
    body = response.json()
    assert body["challenge_date"] == game_date().isoformat()
    assert set(body["categories"]) == set(CATEGORIES)
    assert len(body["catalog"]) > 0
    assert all("normalized_name" in item for item in body["catalog"])
    assert all(item["status"] == "playing" for item in body["categories"].values())
    assert "secret_artist_id" not in body
    assert "active_genre" not in body

    _, wrong = await _secret_and_wrong_ids(genre_id)
    guessed = await client.post(
        "/api/game/guess", json={"genre": "geral", "artist_id": wrong[0]}
    )
    assert guessed.status_code == 200

    resumed = (await client.get("/api/game/bootstrap")).json()
    assert len(resumed["categories"]["geral"]["guesses"]) == 1
    assert resumed["categories"]["rock"]["guesses"] == []


@pytest.mark.asyncio
async def test_prepare_endpoint_requires_token(
    api: tuple[httpx.AsyncClient, int],
) -> None:
    client, _ = api
    response = await client.post("/api/internal/daily/prepare")
    assert response.status_code == 401
