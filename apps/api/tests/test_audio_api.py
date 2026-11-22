"""Audio endpoint and preview preparation against the real database.

Skipped by default like ``test_game_api.py``; run with::

    RUN_DB_TESTS=1 pytest -q tests/test_audio_api.py

All rows use a dedicated date and randomly suffixed identifiers, and the fixture
removes only what it created.
"""

import asyncio
import os
from collections.abc import AsyncIterator
from datetime import UTC, date, datetime, timedelta
from uuid import uuid4

import httpx
import pytest
import pytest_asyncio
from fastapi import HTTPException
from sqlalchemy import delete, insert, select

from app.infra.db import get_session_factory
from app.main import app
from app.models import (
    Artist,
    ArtistGenre,
    DailyArtistUsage,
    DailyChallenge,
    ExternalCache,
    GameSession,
    Genre,
    Guess,
    Track,
)
from app.services import daily, itunes
from app.services.itunes import LookupOutcome, LookupResult, TrackRef
from app.services.preview import prepare_previews

pytestmark = pytest.mark.skipif(
    os.getenv("RUN_DB_TESTS") != "1",
    reason="precisa do banco local; use RUN_DB_TESTS=1",
)

TEST_DAY = date(2020, 1, 1)
APPLE_URL = "https://audio.example/preview.m4a"


async def _break_reserve(itunes_id: str, outcome: str = "not_found") -> None:
    """Mark the reserve cache entry as failed to exercise the swap fallback."""
    factory = get_session_factory()
    async with factory() as session, session.begin():
        entry = await session.get(ExternalCache, itunes.cache_key(itunes_id))
        assert entry is not None
        entry.payload = {"preview_url": None, "outcome": outcome}
        entry.expires_at = datetime.now(tz=UTC) + timedelta(hours=1)


@pytest_asyncio.fixture
async def audio_db() -> AsyncIterator[dict[str, object]]:
    """Create a private genre, artists, tracks and cache entries; clean up after."""
    factory = get_session_factory()
    suffix = uuid4().hex[:10]
    slug = f"test-audio-{suffix}"
    ids = [f"test-{suffix}-{name}" for name in ("a1", "a2", "b1")]

    async with factory() as session:
        genre_id = int(
            (
                await session.execute(
                    insert(Genre)
                    .values(slug=slug, name_pt="Teste Áudio", active=True)
                    .returning(Genre.id)
                )
            ).scalar_one()
        )
        artist_a = Artist(
            name=f"Test Artist A {suffix}",
            normalized_name=f"test artist a {suffix}",
            country="Brasil",
            continent="América do Sul",
            formation="solo",
            debut_year=2000,
        )
        artist_b = Artist(
            name=f"Test Artist B {suffix}",
            normalized_name=f"test artist b {suffix}",
            country="Brasil",
            continent="América do Sul",
            formation="solo",
            debut_year=2001,
        )
        session.add_all([artist_a, artist_b])
        await session.flush()
        artist_ids = [int(artist_a.id), int(artist_b.id)]
        session.add(
            ArtistGenre(artist_id=artist_b.id, genre_id=genre_id, is_primary=True)
        )

        tracks = [
            Track(
                artist_id=artist_a.id,
                title="Faixa A1",
                release_year=2001,
                itunes_track_id=ids[0],
                is_primary=True,
            ),
            Track(
                artist_id=artist_a.id,
                title="Faixa A2 (reserva)",
                release_year=2002,
                itunes_track_id=ids[1],
                is_primary=False,
            ),
            Track(
                artist_id=artist_b.id,
                title="Faixa B1",
                release_year=2003,
                itunes_track_id=ids[2],
                is_primary=True,
            ),
        ]
        session.add_all(tracks)
        await session.flush()
        track_ids = [int(track.id) for track in tracks]

        expires = datetime.now(tz=UTC) + timedelta(hours=1)
        cache_keys = [itunes.cache_key(identifier) for identifier in ids]
        # Principal falha, reserva funciona. Os testes de troca derrubam a reserva.
        for key, url in zip(cache_keys, (None, APPLE_URL, APPLE_URL), strict=True):
            session.add(
                ExternalCache(
                    cache_key=key,
                    payload={
                        "preview_url": url,
                        "outcome": "found" if url else "not_found",
                    },
                    expires_at=expires,
                )
            )

        challenge = DailyChallenge(
            challenge_date=TEST_DAY,
            genre_id=genre_id,
            track_id=track_ids[0],
            secret_artist_id=artist_ids[0],
        )
        session.add(challenge)
        session.add(DailyArtistUsage(challenge_date=TEST_DAY, artist_id=artist_ids[0]))
        await session.commit()

    yield {
        "genre_id": genre_id,
        "ids": ids,
        "artist_a": artist_ids[0],
        "artist_b": artist_ids[1],
        "track_a1": track_ids[0],
        "track_a2": track_ids[1],
        "track_b1": track_ids[2],
        "slug": slug,
        "cache_keys": cache_keys,
    }

    async with factory() as session:
        owned_sessions = (
            (
                await session.execute(
                    select(GameSession.id).where(
                        GameSession.challenge_date == TEST_DAY,
                        GameSession.genre_id == genre_id,
                    )
                )
            )
            .scalars()
            .all()
        )
        if owned_sessions:
            await session.execute(
                delete(Guess).where(Guess.session_id.in_(owned_sessions))
            )
            await session.execute(
                delete(GameSession).where(GameSession.id.in_(owned_sessions))
            )
        await session.execute(
            delete(DailyArtistUsage).where(
                DailyArtistUsage.challenge_date == TEST_DAY,
                DailyArtistUsage.artist_id.in_(artist_ids),
            )
        )
        challenges = (
            (
                await session.execute(
                    select(DailyChallenge.id).where(
                        DailyChallenge.challenge_date == TEST_DAY,
                        DailyChallenge.genre_id == genre_id,
                    )
                )
            )
            .scalars()
            .all()
        )
        if challenges:
            await session.execute(
                delete(DailyChallenge).where(DailyChallenge.id.in_(challenges))
            )
        await session.execute(
            delete(ArtistGenre).where(ArtistGenre.artist_id.in_(artist_ids))
        )
        await session.execute(delete(Track).where(Track.id.in_(track_ids)))
        await session.execute(
            delete(ExternalCache).where(ExternalCache.cache_key.in_(cache_keys))
        )
        await session.execute(delete(Artist).where(Artist.id.in_(artist_ids)))
        await session.execute(delete(Genre).where(Genre.id == genre_id))
        await session.commit()


async def _challenge(audio_db: dict[str, object]) -> DailyChallenge:
    factory = get_session_factory()
    async with factory() as session:
        return (
            await session.execute(
                select(DailyChallenge).where(
                    DailyChallenge.challenge_date == TEST_DAY,
                    DailyChallenge.genre_id == audio_db["genre_id"],
                )
            )
        ).scalar_one()


@pytest.mark.asyncio
async def test_audio_endpoint_redirects_from_cache(
    audio_db: dict[str, object], monkeypatch: pytest.MonkeyPatch
) -> None:
    def fail_lookup(identifier: str) -> object:
        raise AssertionError("cache hit não deve chamar o iTunes")

    monkeypatch.setattr(itunes, "lookup", fail_lookup)
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get(
            f"/api/audio/{audio_db['track_b1']}", follow_redirects=False
        )
    assert response.status_code == 302
    assert response.headers["location"] == APPLE_URL


@pytest.mark.asyncio
async def test_audio_endpoint_returns_404_for_negative_cache(
    audio_db: dict[str, object], monkeypatch: pytest.MonkeyPatch
) -> None:
    def fail_lookup(identifier: str) -> object:
        raise AssertionError("cache negativo não deve chamar o iTunes")

    monkeypatch.setattr(itunes, "lookup", fail_lookup)
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get(f"/api/audio/{audio_db['track_a1']}")
    assert response.status_code == 404
    assert response.json()["detail"] == "áudio indisponível"


@pytest.mark.asyncio
async def test_audio_endpoint_returns_404_for_unknown_track(
    audio_db: dict[str, object],
) -> None:
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/audio/999999999")
    assert response.status_code == 404


@pytest.mark.asyncio
async def test_transient_lookup_is_cached_only_briefly(
    audio_db: dict[str, object], monkeypatch: pytest.MonkeyPatch
) -> None:
    factory = get_session_factory()
    cache_key = itunes.cache_key(str(audio_db["ids"][2]))
    async with factory() as session, session.begin():
        await session.execute(
            delete(ExternalCache).where(ExternalCache.cache_key == cache_key)
        )

    async def transient(identifier: str) -> LookupResult:
        return LookupResult(LookupOutcome.TRANSIENT_ERROR)

    monkeypatch.setattr(itunes, "lookup", transient)
    async with factory() as session:
        result = await itunes.resolve_preview(
            session, TrackRef(int(audio_db["track_b1"]), str(audio_db["ids"][2]))
        )
        assert result.outcome is LookupOutcome.TRANSIENT_ERROR
        async with session.begin():
            entry = await session.get(ExternalCache, cache_key)
            assert entry is not None
            assert entry.payload["outcome"] == "transient_error"
            assert entry.expires_at < datetime.now(tz=UTC) + timedelta(hours=1)


@pytest.mark.asyncio
async def test_prepare_previews_uses_reserve_track(audio_db: dict[str, object]) -> None:
    factory = get_session_factory()
    async with factory() as session:
        without_audio = await prepare_previews(session, TEST_DAY)
        challenge = await _challenge(audio_db)
        assert without_audio == []
        assert challenge.track_id == audio_db["track_a2"]
        assert challenge.secret_artist_id == audio_db["artist_a"]


@pytest.mark.asyncio
async def test_prepare_previews_swaps_when_nobody_played(
    audio_db: dict[str, object],
) -> None:
    await _break_reserve(str(audio_db["ids"][1]))
    factory = get_session_factory()
    async with factory() as session:
        without_audio = await prepare_previews(session, TEST_DAY)
        challenge = await _challenge(audio_db)
        assert without_audio == []
        assert challenge.secret_artist_id == audio_db["artist_b"]
        assert challenge.track_id == audio_db["track_b1"]


@pytest.mark.asyncio
async def test_prepare_previews_keeps_challenge_after_first_guess(
    audio_db: dict[str, object],
) -> None:
    await _break_reserve(str(audio_db["ids"][1]))
    factory = get_session_factory()
    visitor = uuid4()
    async with factory() as session, session.begin():
        game_session = GameSession(
            id=visitor,
            visitor_id=visitor,
            challenge_date=TEST_DAY,
            genre_id=int(audio_db["genre_id"]),
            status="playing",
        )
        session.add(game_session)
        await session.flush()
        session.add(
            Guess(
                session_id=game_session.id,
                attempt_number=1,
                guessed_artist_id=int(audio_db["artist_b"]),
                result_json={},
            )
        )

    async with factory() as session:
        without_audio = await prepare_previews(session, TEST_DAY)
        challenge = await _challenge(audio_db)
        assert without_audio == [audio_db["slug"]]
        assert challenge.secret_artist_id == audio_db["artist_a"]
        assert challenge.track_id == audio_db["track_a1"]


@pytest.mark.asyncio
async def test_prepare_previews_swaps_with_session_but_no_guess(
    audio_db: dict[str, object],
) -> None:
    """Bootstrap-created sessions do not count as a started match."""
    await _break_reserve(str(audio_db["ids"][1]))
    factory = get_session_factory()
    visitor = uuid4()
    async with factory() as session, session.begin():
        session.add(
            GameSession(
                id=visitor,
                visitor_id=visitor,
                challenge_date=TEST_DAY,
                genre_id=int(audio_db["genre_id"]),
                status="playing",
            )
        )

    async with factory() as session:
        without_audio = await prepare_previews(session, TEST_DAY)
        challenge = await _challenge(audio_db)
        assert without_audio == []
        assert challenge.secret_artist_id == audio_db["artist_b"]


@pytest.mark.asyncio
async def test_prepare_previews_keeps_challenge_on_transient_failure(
    audio_db: dict[str, object],
) -> None:
    await _break_reserve(str(audio_db["ids"][1]), outcome="transient_error")
    factory = get_session_factory()
    async with factory() as session:
        without_audio = await prepare_previews(session, TEST_DAY)
        challenge = await _challenge(audio_db)
        assert without_audio == [audio_db["slug"]]
        assert challenge.secret_artist_id == audio_db["artist_a"]


@pytest.mark.asyncio
async def test_failed_swap_preserves_challenge_and_usage(
    audio_db: dict[str, object], monkeypatch: pytest.MonkeyPatch
) -> None:
    await _break_reserve(str(audio_db["ids"][1]))

    async def unavailable(*args: object, **kwargs: object) -> object:
        raise HTTPException(
            status_code=503, detail="sem artistas elegíveis disponíveis"
        )

    monkeypatch.setattr(daily, "_create_challenge", unavailable)
    factory = get_session_factory()
    async with factory() as session:
        without_audio = await prepare_previews(session, TEST_DAY)
        challenge = await _challenge(audio_db)
        assert without_audio == [audio_db["slug"]]
        assert challenge.secret_artist_id == audio_db["artist_a"]
        async with session.begin():
            usage = await session.scalar(
                select(DailyArtistUsage).where(
                    DailyArtistUsage.challenge_date == TEST_DAY,
                    DailyArtistUsage.artist_id == audio_db["artist_a"],
                )
            )
            assert usage is not None


@pytest.mark.asyncio
async def test_concurrent_prepare_previews_swaps_once(
    audio_db: dict[str, object],
) -> None:
    await _break_reserve(str(audio_db["ids"][1]))
    factory = get_session_factory()

    async def run() -> list[str]:
        async with factory() as session:
            return await prepare_previews(session, TEST_DAY)

    results = await asyncio.gather(run(), run(), return_exceptions=True)
    assert all(not isinstance(result, BaseException) for result in results)
    challenge = await _challenge(audio_db)
    assert challenge.secret_artist_id == audio_db["artist_b"]
