"""iTunes preview resolution with a short-lived cache in ``external_cache``.

Only the official Apple ``previewUrl`` is used: no audio is downloaded or
redistributed. Permanent absences are cached for 24h, but throttling/network
failures get a short TTL and never look like "this track has no audio" to the
daily fallback.
"""

import asyncio
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from enum import StrEnum

import httpx
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from app.infra.config import get_settings
from app.models import ExternalCache

ITUNES_LOOKUP_URL = "https://itunes.apple.com/lookup"
ITUNES_COUNTRY = "br"
REQUEST_TIMEOUT = 8.0
RETRY_ATTEMPTS = 3
RETRY_BASE_DELAY = 0.3
RETRYABLE_CLIENT_ERRORS = {403, 429}


class LookupOutcome(StrEnum):
    FOUND = "found"
    NOT_FOUND = "not_found"
    TRANSIENT_ERROR = "transient_error"


@dataclass(frozen=True)
class Preview:
    preview_url: str


@dataclass(frozen=True)
class LookupResult:
    outcome: LookupOutcome
    preview: Preview | None = None


@dataclass(frozen=True)
class CacheSnapshot:
    fresh: bool
    outcome: LookupOutcome | None = None
    preview: Preview | None = None


@dataclass(frozen=True)
class TrackRef:
    """Detached track identity, safe to carry across short DB transactions."""

    id: int
    itunes_track_id: str


def cache_key(itunes_track_id: str) -> str:
    return f"itunes:track:{itunes_track_id}"


async def lookup(itunes_track_id: str) -> LookupResult:
    """Fetch the preview once, classifying permanent misses and transient errors."""
    async with httpx.AsyncClient(
        timeout=REQUEST_TIMEOUT,
        headers={"User-Agent": "guess-artist-game/1.0"},
    ) as client:
        for attempt in range(RETRY_ATTEMPTS):
            try:
                response = await client.get(
                    ITUNES_LOOKUP_URL,
                    params={
                        "id": itunes_track_id,
                        "entity": "song",
                        "country": ITUNES_COUNTRY,
                    },
                )
                status = response.status_code
                if status in RETRYABLE_CLIENT_ERRORS or status >= 500:
                    if attempt < RETRY_ATTEMPTS - 1:
                        await asyncio.sleep(RETRY_BASE_DELAY * (attempt + 1))
                        continue
                    return LookupResult(LookupOutcome.TRANSIENT_ERROR)
                # Other 4xx codes are permanent: no preview, no retry, no 500.
                if 400 <= status < 500:
                    return LookupResult(LookupOutcome.NOT_FOUND)

                results = response.json().get("results", [])
                if not results or not isinstance(results[0], dict):
                    return LookupResult(LookupOutcome.NOT_FOUND)
                url = str(results[0].get("previewUrl") or "")
                if not url:
                    return LookupResult(LookupOutcome.NOT_FOUND)
                return LookupResult(LookupOutcome.FOUND, Preview(url))
            except (httpx.TransportError, ValueError, KeyError, TypeError):
                if attempt == RETRY_ATTEMPTS - 1:
                    return LookupResult(LookupOutcome.TRANSIENT_ERROR)
                await asyncio.sleep(RETRY_BASE_DELAY * (attempt + 1))
    return LookupResult(LookupOutcome.TRANSIENT_ERROR)


async def read_cache(session: AsyncSession, itunes_track_id: str) -> CacheSnapshot:
    """Return the cached outcome; old rows without ``outcome`` are inferred."""
    row = await session.get(ExternalCache, cache_key(itunes_track_id))
    if row is None or row.expires_at <= datetime.now(tz=UTC):
        return CacheSnapshot(False)

    url = row.payload.get("preview_url")
    preview = Preview(url) if isinstance(url, str) and url else None
    raw_outcome = row.payload.get("outcome")
    outcome: LookupOutcome | None = None
    if isinstance(raw_outcome, str):
        try:
            outcome = LookupOutcome(raw_outcome)
        except ValueError:
            outcome = None
    if outcome is None:
        outcome = LookupOutcome.FOUND if preview else LookupOutcome.NOT_FOUND
    elif outcome is LookupOutcome.FOUND and preview is None:
        outcome = LookupOutcome.NOT_FOUND
    elif outcome is LookupOutcome.TRANSIENT_ERROR and preview is not None:
        outcome = LookupOutcome.FOUND
    return CacheSnapshot(True, outcome, preview)


async def write_cache(
    session: AsyncSession, itunes_track_id: str, result: LookupResult
) -> None:
    """Upsert so two concurrent cold requests cannot violate the primary key."""
    transient = result.outcome is LookupOutcome.TRANSIENT_ERROR
    ttl = (
        get_settings().itunes_transient_cache_ttl_seconds
        if transient
        else get_settings().itunes_cache_ttl_seconds
    )
    payload: dict[str, object] = {
        "preview_url": result.preview.preview_url if result.preview else None,
        "outcome": result.outcome.value,
    }
    expires_at = datetime.now(tz=UTC) + timedelta(seconds=ttl)
    statement = (
        insert(ExternalCache)
        .values(
            cache_key=cache_key(itunes_track_id),
            payload=payload,
            expires_at=expires_at,
        )
        .on_conflict_do_update(
            index_elements=["cache_key"],
            set_={"payload": payload, "expires_at": expires_at},
        )
    )
    await session.execute(statement)


async def resolve_preview(
    session: AsyncSession, track: TrackRef, *, allow_network: bool = True
) -> LookupResult:
    """Read cache in a short transaction; do network I/O with no transaction open."""
    async with session.begin():
        snapshot = await read_cache(session, track.itunes_track_id)
    if snapshot.fresh:
        assert snapshot.outcome is not None
        return LookupResult(snapshot.outcome, snapshot.preview)
    if not allow_network:
        return LookupResult(LookupOutcome.TRANSIENT_ERROR)

    result = await lookup(track.itunes_track_id)
    async with session.begin():
        await write_cache(session, track.itunes_track_id, result)
    return result


async def cached_preview_url(session: AsyncSession, itunes_track_id: str) -> str | None:
    """Read-only projection used by the reveal; never calls iTunes."""
    snapshot = await read_cache(session, itunes_track_id)
    return snapshot.preview.preview_url if snapshot.preview else None
