"""Import the curated CSVs into Postgres. Safe to run repeatedly.

Usage (from the repository root):
    PYTHONPATH=apps/api .venv/bin/python scripts/catalog/import_catalog.py
"""

import asyncio
import csv
import re
import sys
from collections import Counter
from collections.abc import Mapping
from pathlib import Path

from sqlalchemy import delete, select
from sqlalchemy.dialects.postgresql import insert

REPO_ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO_ROOT / "apps" / "api"))

from app.domain.normalization import display_name, normalize_name
from app.infra.db import get_session_factory
from app.models import Artist, ArtistGenre, Genre, Track

GENRES = (
    ("rock", "Rock"),
    ("pop", "Pop"),
    ("indie", "Indie"),
    ("brasil", "Brasil"),
    ("geral", "Geral"),
)
ARTIST_KEY_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")


def read_csv(path: Path) -> list[dict[str, str]]:
    with path.open(encoding="utf-8") as handle:
        return list(csv.DictReader(handle))


def build_artist_plan(rows: list[dict[str, str]]) -> dict[str, dict[str, object]]:
    """Map each stable ``artist_key`` to the values inserted into ``artists``.

    Homonyms get a country suffix in the display name, keeping their
    ``normalized_name`` unique. Duplicated or malformed keys fail loudly:
    ``tracks.csv`` references artists only by this key.
    """
    name_counts = Counter(normalize_name(row["name"]) for row in rows)
    plan: dict[str, dict[str, object]] = {}
    for row in rows:
        key = (row.get("artist_key") or "").strip()
        if not ARTIST_KEY_RE.fullmatch(key):
            raise ValueError(
                f"artist_key inválido {key!r} para {row['name']!r}; "
                "use um slug estável (ex.: legiao-urbana-br)"
            )
        if key in plan:
            raise ValueError(f"artist_key duplicado: {key!r}")
        label = display_name(
            row["name"],
            row["country"],
            name_counts[normalize_name(row["name"])] > 1,
        )
        plan[key] = {
            "name": label,
            "normalized_name": normalize_name(label),
            "country": row["country"],
            "continent": row["continent"],
            "formation": row["formation"],
            "debut_year": int(row["debut_year"]),
        }
    return plan


def validate_track_keys(
    rows: list[dict[str, str]], plan: Mapping[str, dict[str, object]]
) -> None:
    """Reject tracks with a missing ``artist_key`` or one absent from the CSV."""
    for row in rows:
        key = (row.get("artist_key") or "").strip()
        if key not in plan:
            raise ValueError(
                f"artist_key desconhecido em tracks.csv: {key!r} "
                f"(faixa {row.get('requested_track')!r})"
            )


async def main() -> None:
    artists_rows = read_csv(REPO_ROOT / "data/curated/artists.csv")
    tracks_rows = read_csv(REPO_ROOT / "data/curated/tracks.csv")
    plan = build_artist_plan(artists_rows)
    validate_track_keys(tracks_rows, plan)

    # get_session_factory() binds to the engine configured from the root .env.
    session_factory = get_session_factory()
    async with session_factory() as session:
        genre_ids: dict[str, int] = {}
        for slug, name_pt in GENRES:
            statement = (
                insert(Genre)
                .values(slug=slug, name_pt=name_pt, active=True)
                .on_conflict_do_update(
                    index_elements=[Genre.slug],
                    set_={"name_pt": name_pt, "active": True},
                )
                .returning(Genre.id)
            )
            genre_ids[slug] = (await session.execute(statement)).scalar_one()

        artist_ids: dict[str, int] = {}
        for key, values in plan.items():
            statement = (
                insert(Artist)
                .values(**values)
                .on_conflict_do_update(
                    index_elements=[Artist.normalized_name], set_=values
                )
                .returning(Artist.id)
            )
            artist_ids[key] = (await session.execute(statement)).scalar_one()

        for row in artists_rows:
            artist_id = artist_ids[row["artist_key"].strip()]
            tags = {tag.strip() for tag in row["genres"].split("|")} | {"geral"}
            for tag in tags:
                if tag not in genre_ids:
                    raise ValueError(f"Etiqueta desconhecida: {tag}")
                await session.execute(
                    insert(ArtistGenre)
                    .values(
                        artist_id=artist_id,
                        genre_id=genre_ids[tag],
                        is_primary=tag != "geral",
                    )
                    .on_conflict_do_nothing()
                )

        imported_tracks = 0
        valid_track_ids: list[str] = []
        # Primaries are inserted last: if two rows share a trackId, the primary
        # flag must win instead of being overwritten by a fallback.
        for row in sorted(tracks_rows, key=lambda item: item["role"] == "primary"):
            if not row["itunes_track_id"]:
                continue
            valid_track_ids.append(row["itunes_track_id"])
            values = {
                "artist_id": artist_ids[row["artist_key"].strip()],
                "title": row["requested_track"],
                "release_year": int(row["release_year"]) if row["release_year"] else 0,
                "itunes_track_id": row["itunes_track_id"],
                "cover_url": row["cover_url"] or None,
                "is_primary": row["role"] == "primary",
            }
            track_statement = (
                insert(Track)
                .values(**values)
                .on_conflict_do_update(
                    index_elements=[Track.itunes_track_id], set_=values
                )
            )
            await session.execute(track_statement)
            imported_tracks += 1

        # The curated CSV is the source of truth: drop tracks removed from it.
        if valid_track_ids:
            await session.execute(
                delete(Track).where(Track.itunes_track_id.notin_(valid_track_ids))
            )

        # Also drop artists removed from the CSV (e.g. after a rename). A game
        # referencing one makes Postgres raise a clear FK error instead of
        # silently losing history.
        valid_names = {str(values["normalized_name"]) for values in plan.values()}
        if valid_names:
            orphan_ids = select(Artist.id).where(
                Artist.normalized_name.notin_(valid_names)
            )
            await session.execute(
                delete(ArtistGenre).where(ArtistGenre.artist_id.in_(orphan_ids))
            )
            await session.execute(delete(Artist).where(Artist.id.in_(orphan_ids)))
        await session.commit()

    print(f"gêneros: {len(genre_ids)}")
    print(f"artistas: {len(artist_ids)}")
    print(f"faixas importadas: {imported_tracks}")


if __name__ == "__main__":
    asyncio.run(main())
