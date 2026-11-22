"""Creation of the day's challenges — lazy fallback and midnight batch."""

from datetime import date

from fastapi import HTTPException
from sqlalchemy import delete, exists, func, select, text
from sqlalchemy.ext.asyncio import AsyncSession

from app.domain.daily import CATEGORIES
from app.domain.eligibility import eligible_artist_filter
from app.models import (
    Artist,
    ArtistGenre,
    DailyArtistUsage,
    DailyChallenge,
    GameSession,
    Genre,
    Guess,
    Track,
)


async def genre_id(session: AsyncSession, slug: str) -> int:
    value = await session.scalar(select(Genre.id).where(Genre.slug == slug))
    if value is None:
        raise HTTPException(status_code=400, detail="categoria inválida")
    return int(value)


async def _challenge_row(
    session: AsyncSession, day: date, genre_id: int
) -> DailyChallenge | None:
    return await session.scalar(
        select(DailyChallenge).where(
            DailyChallenge.challenge_date == day,
            DailyChallenge.genre_id == genre_id,
        )
    )


async def lock_day(session: AsyncSession, day: date) -> None:
    """One lock per date, shared by every category and by both creation paths.

    A per-category lock would let two transactions pick the same secret artist
    for different categories before either commits its ``daily_artist_usage``.
    One lock per day keeps the anti-repetition rule correct and also serializes
    challenge reads, guesses and audio swaps for the date.
    """
    key = f"game:{day.isoformat()}"
    await session.execute(
        text("SELECT pg_advisory_xact_lock(hashtext(:key))"), {"key": key}
    )


async def _create_challenge(
    session: AsyncSession,
    day: date,
    slug: str,
    genre_id: int,
    *,
    exclude_artist_id: int | None = None,
) -> DailyChallenge:
    """Pick an unused artist and insert the challenge. Caller holds the lock."""
    already_used = exists(
        select(DailyArtistUsage.artist_id).where(
            DailyArtistUsage.challenge_date == day,
            DailyArtistUsage.artist_id == Artist.id,
        )
    )
    candidate = (
        select(Artist.id, Track.id)
        .join(Track, Track.artist_id == Artist.id)
        .where(
            Track.is_primary.is_(True),
            Track.itunes_track_id != "",
            Track.release_year > 0,
            ~already_used,
            eligible_artist_filter(),
        )
    )
    if exclude_artist_id is not None:
        candidate = candidate.where(Artist.id != exclude_artist_id)
    if slug != "geral":
        candidate = (
            candidate.join(ArtistGenre, ArtistGenre.artist_id == Artist.id)
            .join(Genre, Genre.id == ArtistGenre.genre_id)
            .where(Genre.slug == slug)
        )

    chosen = (await session.execute(candidate.order_by(func.random()).limit(1))).first()
    if chosen is None:
        raise HTTPException(
            status_code=503, detail="sem artistas elegíveis disponíveis"
        )

    secret_artist_id, track_id = chosen
    challenge = DailyChallenge(
        challenge_date=day,
        genre_id=genre_id,
        track_id=int(track_id),
        secret_artist_id=int(secret_artist_id),
    )
    session.add(challenge)
    session.add(DailyArtistUsage(challenge_date=day, artist_id=int(secret_artist_id)))
    await session.flush()
    return challenge


async def get_or_create_challenge(
    session: AsyncSession, day: date, slug: str
) -> DailyChallenge:
    """Lazy path: create a missing challenge with a lock against concurrent hits."""
    genre_id_value = await genre_id(session, slug)
    challenge = await _challenge_row(session, day, genre_id_value)
    if challenge is not None:
        return challenge

    await lock_day(session, day)
    challenge = await _challenge_row(session, day, genre_id_value)
    if challenge is not None:
        return challenge
    return await _create_challenge(session, day, slug, genre_id_value)


async def prepare_day(session: AsyncSession, day: date) -> list[str]:
    """Midnight path: create all missing challenges of a date in one transaction."""
    pending: list[tuple[str, int]] = []
    for slug in CATEGORIES:
        genre_id_value = await genre_id(session, slug)
        if await _challenge_row(session, day, genre_id_value) is None:
            pending.append((slug, genre_id_value))
    if not pending:
        return []

    await lock_day(session, day)
    created: list[str] = []
    for slug, genre_id_value in pending:
        if await _challenge_row(session, day, genre_id_value) is None:
            await _create_challenge(session, day, slug, genre_id_value)
            created.append(slug)
    return created


async def swap_challenge(
    session: AsyncSession, day: date, challenge: DailyChallenge, slug: str
) -> DailyChallenge | None:
    """Replace an audio-less challenge before the first guess.

    The caller must hold the day lock. A created-but-unplayed session is not a
    started match for this rule: bootstrap opens sessions for every category.
    The delete/create pair runs in a savepoint so a failed replacement cannot
    commit the deletions and leave the day without a challenge.
    """
    guessed = await session.scalar(
        select(Guess.id)
        .join(GameSession, GameSession.id == Guess.session_id)
        .where(
            GameSession.challenge_date == day,
            GameSession.genre_id == challenge.genre_id,
        )
        .limit(1)
    )
    if guessed is not None:
        return None

    old_artist_id = challenge.secret_artist_id
    genre_id_value = await genre_id(session, slug)
    savepoint = await session.begin_nested()
    try:
        await session.execute(
            delete(DailyArtistUsage).where(
                DailyArtistUsage.challenge_date == day,
                DailyArtistUsage.artist_id == old_artist_id,
            )
        )
        await session.execute(
            delete(DailyChallenge).where(DailyChallenge.id == challenge.id)
        )
        await session.flush()
        replacement = await _create_challenge(
            session, day, slug, genre_id_value, exclude_artist_id=old_artist_id
        )
    except HTTPException:
        await savepoint.rollback()
        return None
    await savepoint.commit()
    return replacement
