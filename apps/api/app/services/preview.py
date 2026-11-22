"""Prepare the day's audio: warm the cache, use the reserve track, swap if needed.

All Apple I/O happens outside DB transactions. Every decision is then made from
a fresh read inside a short transaction, so concurrent bootstraps cannot act on
stale ORM objects.
"""

from dataclasses import dataclass
from datetime import date

from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import DailyChallenge, Genre, Track
from app.services.daily import lock_day, swap_challenge
from app.services.itunes import (
    LookupOutcome,
    LookupResult,
    TrackRef,
    read_cache,
    resolve_preview,
)


@dataclass(frozen=True)
class ChallengeRef:
    id: int
    genre_slug: str


async def _challenge_refs(session: AsyncSession, day: date) -> list[ChallengeRef]:
    rows = (
        await session.execute(
            select(DailyChallenge.id, Genre.slug)
            .join(Genre, Genre.id == DailyChallenge.genre_id)
            .where(DailyChallenge.challenge_date == day)
        )
    ).all()
    return [ChallengeRef(int(row[0]), str(row[1])) for row in rows]


async def _track_ref(session: AsyncSession, track_id: int) -> TrackRef | None:
    row = (
        await session.execute(
            select(Track.id, Track.itunes_track_id).where(Track.id == track_id)
        )
    ).first()
    if row is None:
        return None
    return TrackRef(int(row[0]), str(row[1]))


async def _reserve_track(session: AsyncSession, track: TrackRef) -> TrackRef | None:
    """Prefer the non-primary track of the same artist as an audio reserve."""
    artist_id = await session.scalar(
        select(Track.artist_id).where(Track.id == track.id)
    )
    if artist_id is None:
        return None
    row = (
        await session.execute(
            select(Track.id, Track.itunes_track_id)
            .where(
                Track.artist_id == artist_id,
                Track.id != track.id,
                Track.itunes_track_id != "",
            )
            .order_by(Track.is_primary.asc(), Track.id)
            .limit(1)
        )
    ).first()
    if row is None:
        return None
    return TrackRef(int(row[0]), str(row[1]))


async def _audio_for(
    session: AsyncSession, track: TrackRef | None
) -> tuple[LookupResult | None, TrackRef | None]:
    """Resolve a track, trying its reserve only on a permanent miss."""
    if track is None:
        return None, None
    result = await resolve_preview(session, track)
    if result.preview is not None:
        return result, track
    if result.outcome is not LookupOutcome.NOT_FOUND:
        # Throttling/outage: keep the challenge, never swap on a transient error.
        return result, None

    async with session.begin():
        reserve = await _reserve_track(session, track)
    if reserve is None:
        return result, None
    reserve_result = await resolve_preview(session, reserve)
    if reserve_result.preview is not None:
        return reserve_result, reserve
    return reserve_result, None


async def _update_track(
    session: AsyncSession,
    day: date,
    challenge_id: int,
    expected_track_id: int,
    new_track_id: int,
) -> None:
    """Apply the reserve choice under the same lock used by swaps and guesses."""
    async with session.begin():
        await lock_day(session, day)
        await session.execute(
            update(DailyChallenge)
            .where(
                DailyChallenge.id == challenge_id,
                DailyChallenge.track_id == expected_track_id,
            )
            .values(track_id=new_track_id)
        )


async def prepare_previews(session: AsyncSession, day: date) -> list[str]:
    """Warm every daily track's preview; return the categories left without audio."""
    async with session.begin():
        targets = await _challenge_refs(session, day)

    without_audio: list[str] = []
    for target in targets:
        async with session.begin():
            challenge = await session.get(DailyChallenge, target.id)
            if challenge is None:
                continue
            original_track_id = int(challenge.track_id)
            track = await _track_ref(session, original_track_id)
        if track is None:
            continue

        result, chosen = await _audio_for(session, track)
        if chosen is not None and chosen.id != original_track_id:
            await _update_track(session, day, target.id, original_track_id, chosen.id)
        if result is not None and result.preview is not None:
            continue

        if result is None or result.outcome is not LookupOutcome.NOT_FOUND:
            without_audio.append(target.genre_slug)
            continue

        # Both principal and reserve are permanently unavailable. Swap only
        # before the first guess, and re-read everything under the day lock.
        async with session.begin():
            await lock_day(session, day)
            challenge = await session.get(DailyChallenge, target.id)
            if challenge is None:
                continue
            current = await _track_ref(session, int(challenge.track_id))
            if current is None:
                continue
            snapshot = await read_cache(session, current.itunes_track_id)
            if snapshot.fresh and snapshot.preview is not None:
                continue
            replacement = await swap_challenge(
                session, day, challenge, target.genre_slug
            )
            if replacement is None:
                without_audio.append(target.genre_slug)
                continue
            replacement_id = int(replacement.id)
            replacement_track_id = int(replacement.track_id)

        async with session.begin():
            new_track = await _track_ref(session, replacement_track_id)
        if new_track is None:
            continue
        _, new_chosen = await _audio_for(session, new_track)
        if new_chosen is not None:
            if new_chosen.id != replacement_track_id:
                await _update_track(
                    session, day, replacement_id, replacement_track_id, new_chosen.id
                )
        else:
            without_audio.append(target.genre_slug)
    return without_audio
