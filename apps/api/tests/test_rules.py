from app.domain.rules import GAME_RULES, is_near_year, unlocked_seconds, year_direction


def test_audio_progression_follows_game_md() -> None:
    assert [unlocked_seconds(i) for i in range(7)] == [2, 4, 7, 11, 15, 15, 30]


def test_progression_is_clamped() -> None:
    assert unlocked_seconds(-5) == 2
    assert unlocked_seconds(99) == 30


def test_near_year_threshold() -> None:
    assert [is_near_year(d) for d in (0, 1, 5, 6, -3)] == [
        False,
        True,
        True,
        False,
        True,
    ]


def test_arrows_follow_game_md_direction() -> None:
    assert year_direction(2000, 1990) == "up"
    assert year_direction(1980, 1990) == "down"
    assert year_direction(1990, 1990) is None


def test_game_rules_has_six_attempts() -> None:
    assert GAME_RULES["max_attempts"] == 6
