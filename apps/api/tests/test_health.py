from datetime import timedelta

import pytest
from fastapi.testclient import TestClient

from app.domain.daily import game_date
from app.infra.config import get_settings
from app.main import app

client = TestClient(app)


def test_health_returns_ok() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_openapi_exposes_public_and_internal_routes() -> None:
    paths = client.get("/openapi.json").json()["paths"]
    assert "/api/search/catalog" in paths
    assert "/api/game/bootstrap" in paths
    assert "/api/internal/daily/prepare" in paths


def test_prepare_token_rejects_non_ascii_without_500(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(get_settings(), "daily_prepare_token", "segredo-local")
    response = client.post(
        "/api/internal/daily/prepare", headers={"X-Daily-Token": b"\xe1b"}
    )
    assert response.status_code == 401


def test_prepare_day_is_limited_to_a_short_window(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(get_settings(), "daily_prepare_token", "segredo-local")
    headers = {"X-Daily-Token": "segredo-local"}
    far = (game_date() + timedelta(days=30)).isoformat()

    response = client.post(
        "/api/internal/daily/prepare", params={"day": far}, headers=headers
    )
    assert response.status_code == 400
    assert response.json()["detail"] == "data fora da janela permitida"
