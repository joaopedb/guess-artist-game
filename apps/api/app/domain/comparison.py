"""Pure comparison rules for the six-column grid (game.md section 5).

No database and no HTTP here: the whole result of a guess is derived from two
immutable profiles. Keeping it pure makes the most delicate part of the game
fully unit-testable.
"""

from dataclasses import dataclass

from app.domain.rules import is_near_year, year_direction

GENERAL_GENRE = "geral"


@dataclass(frozen=True)
class ArtistProfile:
    """Everything needed to compare a guess with the secret artist."""

    name: str
    normalized_name: str
    genres: frozenset[str]
    debut_year: int
    track_year: int
    country: str
    continent: str
    formation: str


Field = dict[str, object]


def _year_field(guess_year: int, secret_year: int) -> Field:
    """Return the colour, the arrow and the guessed value for a year row."""
    if guess_year == secret_year:
        return {"status": "exact", "value": guess_year, "arrow": None}
    status = "near" if is_near_year(secret_year - guess_year) else "wrong"
    return {
        "status": status,
        "value": guess_year,
        "arrow": year_direction(secret_year, guess_year),
    }


def compare_guess(guess: ArtistProfile, secret: ArtistProfile) -> dict[str, Field]:
    """Build the six coloured fields returned to the frontend.

    The synthetic ``geral`` tag is removed before comparing genres: it is
    attached to every artist and would make every guess look partially correct.
    """
    guess_genres = guess.genres - {GENERAL_GENRE}
    secret_genres = secret.genres - {GENERAL_GENRE}
    shared = guess_genres & secret_genres

    if guess_genres == secret_genres:
        genre_status = "exact"
    elif shared:
        genre_status = "near"
    else:
        genre_status = "wrong"

    if guess.country == secret.country:
        country_status = "exact"
    elif guess.continent == secret.continent:
        country_status = "near"
    else:
        country_status = "wrong"

    return {
        "name": {
            "status": "exact"
            if guess.normalized_name == secret.normalized_name
            else "wrong",
            "label": guess.name,
        },
        "genre": {
            "status": genre_status,
            "labels": sorted(guess_genres),
            "matched": sorted(shared),
        },
        "debut_year": _year_field(guess.debut_year, secret.debut_year),
        "track_year": _year_field(guess.track_year, secret.track_year),
        "country": {
            "status": country_status,
            "label": guess.country,
            "continent": guess.continent,
        },
        "formation": {
            "status": "exact" if guess.formation == secret.formation else "wrong",
            "label": guess.formation,
        },
    }
