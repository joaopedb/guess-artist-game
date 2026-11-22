"""Public catalog projection used by autocomplete and the daily bootstrap."""

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.domain.eligibility import eligible_artist_filter
from app.models import Artist
from app.schemas.game import ArtistCatalogEntry


async def get_catalog_entries(session: AsyncSession) -> list[ArtistCatalogEntry]:
    """Return every eligible artist once, ordered by display name."""
    rows = (
        await session.execute(
            select(Artist.id, Artist.name, Artist.normalized_name, Artist.country)
            .where(eligible_artist_filter())
            .order_by(Artist.name)
        )
    ).all()
    return [
        ArtistCatalogEntry(
            id=row.id,
            name=row.name,
            normalized_name=row.normalized_name,
            country=row.country,
        )
        for row in rows
    ]
