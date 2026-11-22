from app.domain.normalization import display_name, normalize_name


def test_normalize_strips_accents_and_case() -> None:
    assert normalize_name("Legião Urbana") == "legiao urbana"


def test_normalize_strips_punctuation_and_extra_spaces() -> None:
    assert normalize_name("  Guns  N' Roses ") == "guns n roses"


def test_duplicate_names_get_country_suffix() -> None:
    assert display_name("The Weeknd", "EUA", True) == "The Weeknd (EUA)"
    assert display_name("Legião Urbana", "Brasil", False) == "Legião Urbana"
