"""Reusable SQL condition for the catalog eligibility rules (game.md section 8).

An artist is eligible only when the curated identity fields are complete, at
least one non-``geral`` tag exists and there is a playable primary track.
"""

from sqlalchemy import and_, exists, select
from sqlalchemy.sql.elements import ColumnElement

from app.models import Artist, ArtistGenre, Genre, Track


def eligible_artist_filter() -> ColumnElement[bool]:
    """Return a SQLAlchemy predicate that can be reused by the game and search.

    ``correlate(Artist)`` is essential: without it, SQLAlchemy also correlates
    ``tracks``/``artist_genres`` when the caller already joins those tables and
    removes every FROM clause from the subquery.
    """
    has_genre = exists(
        select(ArtistGenre.artist_id)
        .join(Genre, Genre.id == ArtistGenre.genre_id)
        .where(ArtistGenre.artist_id == Artist.id, Genre.slug != "geral")
        .correlate(Artist)
    )
    has_track = exists(
        select(Track.id)
        .where(
            Track.artist_id == Artist.id,
            Track.itunes_track_id != "",
            Track.release_year > 0,
            Track.is_primary.is_(True),
        )
        .correlate(Artist)
    )
    return and_(
        Artist.normalized_name != "",
        Artist.country != "",
        Artist.continent != "",
        Artist.debut_year > 0,
        has_genre,
        has_track,
    )
