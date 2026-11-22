"""Daily challenge and guess endpoints (architecture.md section 4)."""

from datetime import UTC, date, datetime
from uuid import UUID, uuid4

from fastapi import APIRouter, HTTPException, Request, Response
from sqlalchemy import select, text
from sqlalchemy.ext.asyncio import AsyncSession

from app.domain.comparison import ArtistProfile, compare_guess
from app.domain.daily import CATEGORIES, game_date, valid_category
from app.domain.eligibility import eligible_artist_filter
from app.domain.rules import MAX_ATTEMPTS, unlocked_seconds
from app.infra.db import SessionDep
from app.infra.security import read_session_cookie, set_session_cookie
from app.models import (
    Artist,
    ArtistGenre,
    DailyChallenge,
    GameSession,
    Genre,
    Guess,
    Track,
)
from app.schemas.game import (
    BootstrapResponse,
    GuessRequest,
    GuessResponse,
    GuessView,
    Reveal,
    TodayResponse,
)
from app.services.catalog import get_catalog_entries
from app.services.daily import genre_id, get_or_create_challenge, lock_day, prepare_day
from app.services.itunes import cached_preview_url
from app.services.preview import prepare_previews

router = APIRouter(prefix="/api/game", tags=["game"])


async def _find_session(
    session: AsyncSession,
    visitor_id: UUID,
    day: date,
    genre_id_value: int,
    *,
    for_update: bool = False,
) -> GameSession | None:
    statement = select(GameSession).where(
        GameSession.visitor_id == visitor_id,
        GameSession.challenge_date == day,
        GameSession.genre_id == genre_id_value,
    )
    if for_update:
        statement = statement.with_for_update()
    return await session.scalar(statement)


async def _get_or_create_session(
    session: AsyncSession, visitor_id: UUID, day: date, genre_id_value: int
) -> GameSession:
    game_session = await _find_session(session, visitor_id, day, genre_id_value)
    if game_session is not None:
        return game_session

    # A first visit can arrive twice at once; the unique constraint would turn
    # that into a 500 without an advisory lock around the double-check.
    key = f"session:{visitor_id}:{day.isoformat()}:{genre_id_value}"
    await session.execute(
        text("SELECT pg_advisory_xact_lock(hashtext(:key))"), {"key": key}
    )
    game_session = await _find_session(session, visitor_id, day, genre_id_value)
    if game_session is not None:
        return game_session

    game_session = GameSession(
        id=uuid4(),
        visitor_id=visitor_id,
        challenge_date=day,
        genre_id=genre_id_value,
        status="playing",
    )
    session.add(game_session)
    await session.flush()
    return game_session


async def _load_profile(
    session: AsyncSession, artist_id: int, track_id: int | None = None
) -> ArtistProfile:
    artist = await session.scalar(select(Artist).where(Artist.id == artist_id))
    if artist is None:
        raise HTTPException(status_code=404, detail="artista não encontrado")

    slugs = (
        (
            await session.execute(
                select(Genre.slug)
                .join(ArtistGenre, ArtistGenre.genre_id == Genre.id)
                .where(ArtistGenre.artist_id == artist_id)
            )
        )
        .scalars()
        .all()
    )

    if track_id is None:
        track = await session.scalar(
            select(Track)
            .where(Track.artist_id == artist_id, Track.is_primary.is_(True))
            .order_by(Track.id)
            .limit(1)
        )
    else:
        track = await session.scalar(select(Track).where(Track.id == track_id))

    if track is None:
        raise HTTPException(status_code=404, detail="faixa não encontrada")

    return ArtistProfile(
        name=artist.name,
        normalized_name=artist.normalized_name,
        genres=frozenset(str(slug) for slug in slugs),
        debut_year=artist.debut_year,
        track_year=track.release_year,
        country=artist.country,
        continent=artist.continent,
        formation=artist.formation,
    )


async def _build_reveal(
    session: AsyncSession, challenge: DailyChallenge
) -> Reveal | None:
    """Build the public reveal; only called once the game has ended."""
    secret_artist = await session.scalar(
        select(Artist).where(Artist.id == challenge.secret_artist_id)
    )
    secret_track = await session.scalar(
        select(Track).where(Track.id == challenge.track_id)
    )
    if secret_artist is None or secret_track is None:
        return None
    return Reveal(
        artist=secret_artist.name,
        track=secret_track.title,
        cover_url=secret_track.cover_url,
        preview_url=await cached_preview_url(session, secret_track.itunes_track_id),
    )


async def _today_view(
    session: AsyncSession, genre: str, day: date, visitor_id: UUID
) -> TodayResponse:
    # Serialize the read with audio swaps so the view never mixes an old
    # challenge with a replacement that commits while this transaction runs.
    await lock_day(session, day)
    genre_id_value = await genre_id(session, genre)
    challenge = await get_or_create_challenge(session, day, genre)
    game_session = await _get_or_create_session(
        session, visitor_id, day, genre_id_value
    )
    guesses = (
        (
            await session.execute(
                select(Guess)
                .where(Guess.session_id == game_session.id)
                .order_by(Guess.attempt_number)
            )
        )
        .scalars()
        .all()
    )
    reveal = (
        await _build_reveal(session, challenge)
        if game_session.status != "playing"
        else None
    )
    return TodayResponse(
        genre=genre,
        challenge_date=day,
        max_attempts=MAX_ATTEMPTS,
        unlocked_seconds=(
            30 if game_session.status != "playing" else unlocked_seconds(len(guesses))
        ),
        status=str(game_session.status),
        track_id=challenge.track_id,
        guesses=[GuessView.model_validate(guess.result_json) for guess in guesses],
        reveal=reveal,
    )


@router.get("/today", response_model=TodayResponse)
async def today(
    response: Response,
    request: Request,
    session: SessionDep,
    genre: str = "geral",
) -> TodayResponse:
    """Start (or resume) one category. Kept for backward compatibility."""
    if not valid_category(genre):
        raise HTTPException(status_code=400, detail="categoria inválida")
    day = game_date()
    visitor_id = read_session_cookie(request) or uuid4()
    async with session.begin():
        view = await _today_view(session, genre, day, visitor_id)
    set_session_cookie(response, visitor_id)
    return view


@router.get("/bootstrap", response_model=BootstrapResponse)
async def bootstrap(
    response: Response,
    request: Request,
    session: SessionDep,
) -> BootstrapResponse:
    """One request with every public piece needed to render the day."""
    day = game_date()
    visitor_id = read_session_cookie(request) or uuid4()
    async with session.begin():
        await prepare_day(session, day)
    # Cache miss resolves Apple's preview here only if the cron did not run.
    # prepare_previews manages its own short transactions around network I/O.
    await prepare_previews(session, day)
    async with session.begin():
        categories = {
            slug: await _today_view(session, slug, day, visitor_id)
            for slug in CATEGORIES
        }
        catalog = await get_catalog_entries(session)
    set_session_cookie(response, visitor_id)
    return BootstrapResponse(
        challenge_date=day,
        catalog=catalog,
        categories=categories,
    )


@router.post("/guess", response_model=GuessResponse)
async def guess(
    payload: GuessRequest,
    request: Request,
    session: SessionDep,
) -> GuessResponse:
    """Validate, compare and store a guess; reveal only when the game ends."""
    visitor_id = read_session_cookie(request)
    if visitor_id is None:
        raise HTTPException(status_code=401, detail="sessão não encontrada")
    if not valid_category(payload.genre):
        raise HTTPException(status_code=400, detail="categoria inválida")
    day = game_date()

    async with session.begin():
        # Same lock used by prepare_previews' swaps: a guess must be recorded
        # before a concurrent swap can decide that nobody played yet.
        await lock_day(session, day)
        challenge = await get_or_create_challenge(session, day, payload.genre)
        genre_id_value = await genre_id(session, payload.genre)
        game_session = await _find_session(
            session, visitor_id, day, genre_id_value, for_update=True
        )
        if game_session is None or game_session.genre_id != challenge.genre_id:
            raise HTTPException(
                status_code=409, detail="sessão inválida para o desafio"
            )
        if game_session.status != "playing":
            raise HTTPException(status_code=409, detail="partida encerrada")

        tried = (
            (
                await session.execute(
                    select(Guess.guessed_artist_id).where(
                        Guess.session_id == game_session.id
                    )
                )
            )
            .scalars()
            .all()
        )
        if payload.artist_id in tried:
            raise HTTPException(status_code=409, detail="artista já tentado")

        candidate = await session.scalar(
            select(Artist.id).where(
                Artist.id == payload.artist_id, eligible_artist_filter()
            )
        )
        if candidate is None:
            raise HTTPException(status_code=400, detail="artista inelegível")

        attempt = len(tried) + 1
        secret_profile = await _load_profile(
            session, challenge.secret_artist_id, challenge.track_id
        )
        guess_profile = await _load_profile(session, payload.artist_id)
        fields = compare_guess(guess_profile, secret_profile)

        solved = payload.artist_id == challenge.secret_artist_id
        finished = solved or attempt >= MAX_ATTEMPTS
        result = GuessView(
            attempt=attempt,
            guessed={"id": payload.artist_id, "name": guess_profile.name},
            fields=fields,
            unlocked_seconds=30 if finished else unlocked_seconds(attempt),
            solved=solved,
            finished=finished,
        )

        reveal = await _build_reveal(session, challenge) if finished else None

        session.add(
            Guess(
                session_id=game_session.id,
                attempt_number=attempt,
                guessed_artist_id=payload.artist_id,
                result_json=result.model_dump(),
            )
        )
        game_session.status = "won" if solved else ("lost" if finished else "playing")
        game_session.updated_at = datetime.now(tz=UTC)

    return GuessResponse(**result.model_dump(), reveal=reveal)
