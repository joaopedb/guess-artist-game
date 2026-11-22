"""Unit tests for the iTunes resolver — no database, no real network."""

import httpx
import pytest

from app.services import itunes
from app.services.itunes import LookupOutcome, Preview, lookup

_original_client = httpx.AsyncClient


def _client(handler: object) -> object:
    """Patch the module's client factory to route through a MockTransport."""

    def factory(*args: object, **kwargs: object) -> httpx.AsyncClient:
        return _original_client(*args, transport=httpx.MockTransport(handler), **kwargs)  # type: ignore[arg-type]

    return factory


def _no_sleep() -> None:
    return None


@pytest.mark.asyncio
async def test_lookup_returns_preview(monkeypatch: pytest.MonkeyPatch) -> None:
    def handler(request: httpx.Request) -> httpx.Response:
        assert request.url.params["id"] == "123"
        assert request.url.params["country"] == "br"
        return httpx.Response(
            200, json={"results": [{"previewUrl": "https://a/1.m4a"}]}
        )

    monkeypatch.setattr(itunes.httpx, "AsyncClient", _client(handler))
    result = await lookup("123")
    assert result.outcome is LookupOutcome.FOUND
    assert result.preview == Preview("https://a/1.m4a")


@pytest.mark.asyncio
async def test_lookup_without_preview_url_is_permanent_miss(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(200, json={"results": [{"trackId": 123}]})

    monkeypatch.setattr(itunes.httpx, "AsyncClient", _client(handler))
    result = await lookup("123")
    assert result.outcome is LookupOutcome.NOT_FOUND
    assert result.preview is None


@pytest.mark.asyncio
async def test_lookup_with_empty_results_is_permanent_miss(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(200, json={"results": []})

    monkeypatch.setattr(itunes.httpx, "AsyncClient", _client(handler))
    result = await lookup("123")
    assert result.outcome is LookupOutcome.NOT_FOUND


@pytest.mark.asyncio
async def test_lookup_does_not_retry_permanent_404(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    calls = 0

    def handler(request: httpx.Request) -> httpx.Response:
        nonlocal calls
        calls += 1
        return httpx.Response(404)

    monkeypatch.setattr(itunes.httpx, "AsyncClient", _client(handler))
    result = await lookup("123")
    assert result.outcome is LookupOutcome.NOT_FOUND
    assert calls == 1


@pytest.mark.asyncio
async def test_lookup_retries_transient_503_then_succeeds(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    calls = 0

    async def no_sleep(seconds: float) -> None:
        _no_sleep()

    def handler(request: httpx.Request) -> httpx.Response:
        nonlocal calls
        calls += 1
        if calls == 1:
            return httpx.Response(503)
        return httpx.Response(
            200, json={"results": [{"previewUrl": "https://a/1.m4a"}]}
        )

    monkeypatch.setattr(itunes.asyncio, "sleep", no_sleep)
    monkeypatch.setattr(itunes.httpx, "AsyncClient", _client(handler))
    result = await lookup("1")
    assert result.outcome is LookupOutcome.FOUND
    assert result.preview is not None
    assert result.preview.preview_url == "https://a/1.m4a"
    assert calls == 2


@pytest.mark.asyncio
async def test_lookup_reports_repeated_503_as_transient_not_permanent_miss(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    calls = 0

    async def no_sleep(seconds: float) -> None:
        _no_sleep()

    def handler(request: httpx.Request) -> httpx.Response:
        nonlocal calls
        calls += 1
        return httpx.Response(503)

    monkeypatch.setattr(itunes.asyncio, "sleep", no_sleep)
    monkeypatch.setattr(itunes.httpx, "AsyncClient", _client(handler))
    result = await lookup("1")
    assert result.outcome is LookupOutcome.TRANSIENT_ERROR
    assert result.preview is None
    assert calls == 3


@pytest.mark.asyncio
async def test_lookup_retries_403_as_throttling(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    calls = 0

    async def no_sleep(seconds: float) -> None:
        _no_sleep()

    def handler(request: httpx.Request) -> httpx.Response:
        nonlocal calls
        calls += 1
        return httpx.Response(403)

    monkeypatch.setattr(itunes.asyncio, "sleep", no_sleep)
    monkeypatch.setattr(itunes.httpx, "AsyncClient", _client(handler))
    result = await lookup("1")
    assert result.outcome is LookupOutcome.TRANSIENT_ERROR
    assert calls == 3


@pytest.mark.asyncio
async def test_lookup_reports_transport_errors_as_transient(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    calls = 0

    async def no_sleep(seconds: float) -> None:
        _no_sleep()

    def handler(request: httpx.Request) -> httpx.Response:
        nonlocal calls
        calls += 1
        raise httpx.ConnectError("rede indisponível")

    monkeypatch.setattr(itunes.asyncio, "sleep", no_sleep)
    monkeypatch.setattr(itunes.httpx, "AsyncClient", _client(handler))
    result = await lookup("1")
    assert result.outcome is LookupOutcome.TRANSIENT_ERROR
    assert calls == 3
