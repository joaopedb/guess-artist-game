from app.domain.comparison import ArtistProfile, compare_guess


def profile(**overrides: object) -> ArtistProfile:
    values: dict[str, object] = {
        "name": "Legião Urbana",
        "normalized_name": "legiao urbana",
        "genres": frozenset({"rock", "brasil", "geral"}),
        "debut_year": 1985,
        "track_year": 1985,
        "country": "Brasil",
        "continent": "América do Sul",
        "formation": "banda",
    }
    values.update(overrides)
    return ArtistProfile(**values)  # type: ignore[arg-type]


def test_all_six_fields_are_returned() -> None:
    assert set(compare_guess(profile(), profile())) == {
        "name",
        "genre",
        "debut_year",
        "track_year",
        "country",
        "formation",
    }


def test_identical_profiles_are_all_exact_without_arrows() -> None:
    fields = compare_guess(profile(), profile())
    assert all(field["status"] == "exact" for field in fields.values())
    assert fields["debut_year"]["arrow"] is None
    assert fields["track_year"]["arrow"] is None


def test_name_uses_normalized_value() -> None:
    fields = compare_guess(
        profile(name="Legião Urbana", normalized_name="legiao urbana"), profile()
    )
    assert fields["name"]["status"] == "exact"
    assert fields["name"]["label"] == "Legião Urbana"


def test_geral_tag_is_ignored_when_comparing_genres() -> None:
    fields = compare_guess(
        profile(genres=frozenset({"geral"})),
        profile(genres=frozenset({"rock", "brasil", "geral"})),
    )
    assert fields["genre"]["status"] == "wrong"
    assert fields["genre"]["labels"] == []
    assert fields["genre"]["matched"] == []


def test_genre_partial_match_lists_shared_tags() -> None:
    fields = compare_guess(
        profile(genres=frozenset({"rock", "indie", "geral"})),
        profile(genres=frozenset({"rock", "brasil", "geral"})),
    )
    assert fields["genre"]["status"] == "near"
    assert fields["genre"]["matched"] == ["rock"]


def test_year_difference_of_five_is_near_with_up_arrow() -> None:
    fields = compare_guess(profile(debut_year=1980), profile(debut_year=1985))
    assert fields["debut_year"]["status"] == "near"
    assert fields["debut_year"]["arrow"] == "up"
    assert fields["debut_year"]["value"] == 1980


def test_year_difference_of_six_is_wrong_with_down_arrow() -> None:
    fields = compare_guess(profile(track_year=1991), profile(track_year=1985))
    assert fields["track_year"]["status"] == "wrong"
    assert fields["track_year"]["arrow"] == "down"


def test_country_same_continent_is_near() -> None:
    fields = compare_guess(
        profile(country="Colômbia", continent="América do Sul"), profile()
    )
    assert fields["country"]["status"] == "near"
    assert fields["country"]["label"] == "Colômbia"


def test_country_another_continent_is_wrong() -> None:
    fields = compare_guess(
        profile(country="EUA", continent="América do Norte"), profile()
    )
    assert fields["country"]["status"] == "wrong"


def test_formation_mismatch_is_wrong() -> None:
    fields = compare_guess(profile(formation="solo"), profile())
    assert fields["formation"]["status"] == "wrong"
    assert fields["formation"]["label"] == "solo"
