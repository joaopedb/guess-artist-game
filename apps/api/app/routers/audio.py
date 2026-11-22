"""Public audio endpoint: resolves (and caches) Apple's official preview URL."""

from fastapi import APIRouter, HTTPException
from fastapi.responses import RedirectResponse

from app.infra.db import SessionDep
from app.models import Track
from app.services.itunes import TrackRef, resolve_preview

router = APIRouter(prefix="/api/audio", tags=["audio"])


@router.get("/{track_id}")
async def audio(track_id: int, session: SessionDep) -> RedirectResponse:
    """302 to the 30s preview; cache hit is immediate, miss resolves once."""
    if track_id <= 0:
        raise HTTPException(status_code=400, detail="faixa inválida")
    async with session.begin():
        track = await session.get(Track, track_id)
        if track is None:
            raise HTTPException(status_code=404, detail="faixa não encontrada")
        ref = TrackRef(int(track.id), str(track.itunes_track_id))

    result = await resolve_preview(session, ref)
    if result.preview is None:
        raise HTTPException(status_code=404, detail="áudio indisponível")
    return RedirectResponse(url=result.preview.preview_url, status_code=302)
