from datetime import UTC, datetime

from app.domain.daily import game_date, valid_category


def test_day_flips_at_midnight_in_sao_paulo() -> None:
    # 02:00 UTC is still 23:00 of the previous day in São Paulo (UTC-3).
    assert (
        game_date(datetime(2026, 11, 19, 2, 0, tzinfo=UTC)).isoformat() == "2026-11-18"
    )
    assert (
        game_date(datetime(2026, 11, 19, 3, 0, tzinfo=UTC)).isoformat() == "2026-11-19"
    )


def test_naive_datetime_is_treated_as_utc() -> None:
    assert game_date(datetime(2026, 11, 19, 2, 0)).isoformat() == "2026-11-18"


def test_categories() -> None:
    assert valid_category("geral")
    assert valid_category("brasil")
    assert not valid_category("jazz")
    assert not valid_category("")
