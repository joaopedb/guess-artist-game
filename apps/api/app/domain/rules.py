"""Single source of truth for the rules written in game.md.

Keep these constants here, never duplicated in routers or in the frontend.
"""

MAX_ATTEMPTS = 6
NEAR_YEAR_MIN = 1
NEAR_YEAR_MAX = 5

# Seconds revealed after N failed guesses. Index 0 is the start of the game.
UNLOCK_AFTER_MISS: dict[int, int] = {
    0: 2,
    1: 4,
    2: 7,
    3: 11,
    4: 15,
    5: 15,
    6: 30,
}

GAME_RULES = {
    "max_attempts": MAX_ATTEMPTS,
    "near_year_min": NEAR_YEAR_MIN,
    "near_year_max": NEAR_YEAR_MAX,
    "unlocked_seconds": UNLOCK_AFTER_MISS,
}


def unlocked_seconds(failed_attempts: int) -> int:
    """Seconds of audio available after ``failed_attempts`` wrong guesses."""
    return UNLOCK_AFTER_MISS[max(0, min(failed_attempts, MAX_ATTEMPTS))]


def is_near_year(difference: int) -> bool:
    """True when two years differ by 1 to 5 years (amber in the grid)."""
    return NEAR_YEAR_MIN <= abs(difference) <= NEAR_YEAR_MAX


def year_direction(secret_year: int, guess_year: int) -> str | None:
    """Arrow for the year row: 'up' when the secret is more recent.

    This follows game.md section 5.2 (the inverse of product.md).
    """
    if secret_year > guess_year:
        return "up"
    if secret_year < guess_year:
        return "down"
    return None
