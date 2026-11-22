"""Regression tests for the curated CSV identity keys (no database needed)."""

import sys
from pathlib import Path

import pytest

REPO_ROOT = Path(__file__).resolve().parents[3]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from scripts.catalog.import_catalog import (
    build_artist_plan,
    validate_track_keys,
)


def artist_row(name: str, country: str, key: str) -> dict[str, str]:
    return {
        "name": name,
        "artist_key": key,
        "country": country,
        "continent": "América do Norte",
        "formation": "solo",
        "debut_year": "2011",
        "genres": "pop",
    }


def test_homonyms_keep_distinct_identities_and_tracks() -> None:
    plan = build_artist_plan(
        [
            artist_row("The Weeknd", "EUA", "the-weeknd-us"),
            artist_row("The Weeknd", "Canadá", "the-weeknd-ca"),
        ]
    )
    assert len(plan) == 2
    assert plan["the-weeknd-us"]["name"] == "The Weeknd (EUA)"
    assert plan["the-weeknd-ca"]["name"] == "The Weeknd (Canadá)"
    assert (
        plan["the-weeknd-us"]["normalized_name"]
        != plan["the-weeknd-ca"]["normalized_name"]
    )

    tracks = [
        {"artist_key": "the-weeknd-us", "requested_track": "Blinding Lights"},
        {"artist_key": "the-weeknd-ca", "requested_track": "After Hours"},
    ]
    validate_track_keys(tracks, plan)
    assert len({row["artist_key"] for row in tracks}) == 2


def test_duplicate_artist_key_is_rejected() -> None:
    with pytest.raises(ValueError, match="artist_key duplicado"):
        build_artist_plan(
            [artist_row("A", "EUA", "a-us"), artist_row("B", "EUA", "a-us")]
        )


def test_unknown_artist_key_is_rejected() -> None:
    plan = build_artist_plan([artist_row("A", "EUA", "a-us")])
    with pytest.raises(ValueError, match="artist_key desconhecido"):
        validate_track_keys([{"artist_key": "b-us", "requested_track": "Song"}], plan)


def test_invalid_artist_key_is_rejected() -> None:
    with pytest.raises(ValueError, match="artist_key inválido"):
        build_artist_plan([artist_row("A", "EUA", "")])
