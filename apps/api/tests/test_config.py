from app.infra.config import Settings


def make_settings(**overrides: object) -> Settings:
    values: dict[str, object] = {
        "database_url": "postgresql://user:pass@localhost:6543/postgres?pgbouncer=true",
        "session_secret": "s" * 64,
    }
    values.update(overrides)
    return Settings(_env_file=None, **values)  # type: ignore[arg-type]


def test_supabase_scheme_is_converted_to_asyncpg() -> None:
    assert make_settings().database_url.startswith("postgresql+asyncpg://")


def test_asyncpg_scheme_is_not_changed() -> None:
    url = "postgresql+asyncpg://user:pass@localhost:6543/postgres"
    assert make_settings(database_url=url).database_url == url


def test_cors_origins_are_split_and_trimmed() -> None:
    settings = make_settings(allowed_origins="http://a.test, http://b.test")
    assert settings.cors_origins == ["http://a.test", "http://b.test"]


def test_short_session_secret_is_rejected() -> None:
    import pytest

    with pytest.raises(ValueError, match="at least 32"):
        make_settings(session_secret="too-short")
