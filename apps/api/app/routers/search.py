"""Local autocomplete over the curated catalog (game.md section 4)."""

from fastapi import APIRouter
from sqlalchemy import func, or_, select

from app.domain.eligibility import eligible_artist_filter
from app.domain.normalization import normalize_name
from app.infra.db import SessionDep
from app.models import Artist
from app.schemas.game import ArtistCatalogEntry, ArtistSuggestion
from app.services.catalog import get_catalog_entries

router = APIRouter(prefix="/api/search", tags=["search"])


@router.get("/catalog", response_model=list[ArtistCatalogEntry])
async def artist_catalog(session: SessionDep) -> list[ArtistCatalogEntry]:
    """Legacy standalone catalog endpoint; bootstrap now delivers it once."""
    return await get_catalog_entries(session)


@router.get("/artists", response_model=list[ArtistSuggestion])
async def search_artists(
    session: SessionDep,
    q: str = "",
    limit: int = 8,
) -> list[ArtistSuggestion]:
    """Return eligible artists matching a trigram/prefix search, without external calls."""
    term = normalize_name(q)
    if len(term) < 2:
        return []

    statement = (
        select(Artist.id, Artist.name, Artist.country)
        .where(
            eligible_artist_filter(),
            or_(
                Artist.normalized_name.op("%")(term),
                Artist.normalized_name.ilike(f"%{term}%"),
            ),
        )
        .order_by(func.similarity(Artist.normalized_name, term).desc(), Artist.name)
        .limit(max(1, min(limit, 20)))
    )
    rows = (await session.execute(statement)).all()
    return [
        ArtistSuggestion(id=row.id, name=row.name, country=row.country) for row in rows
    ]
