"""Clientes HTTP finos de MusicBrainz, Deezer e iTunes (sem chave). Só buscam; as regras ficam em buscar.py."""

from __future__ import annotations

import io
import json
import os
import time
import urllib.parse
import urllib.request

from PIL import Image

from .d1 import RAIZ

_ultima: dict[str, float] = {}
# Intervalo mínimo entre chamadas: MusicBrainz exige 1/s; iTunes tolera ~20/min.
_INTERVALO = {"musicbrainz": 1.1, "deezer": 0.15, "itunes": 3.1, "imagem": 0}


def _env(nome: str, o_que: str) -> str:
    valor = os.environ.get(nome)
    env = RAIZ / ".env"
    if not valor and env.exists():
        for linha in env.read_text(encoding="utf-8").splitlines():
            if linha.startswith(f"{nome}="):
                valor = linha.split("=", 1)[1].strip()
    if not valor:
        raise SystemExit(f"Defina {nome} no .env ({o_que}).")
    return valor


def contato() -> str:
    return _env("CONTATO_CURADORIA", "e-mail ou URL exigido pelo MusicBrainz")


def _get(servico: str, url: str, params: dict | None = None, binario: bool = False):
    espera = _INTERVALO[servico] - (time.monotonic() - _ultima.get(servico, 0))
    if espera > 0:
        time.sleep(espera)
    if params:
        url += "?" + urllib.parse.urlencode(params)
    pedido = urllib.request.Request(url, headers={"User-Agent": f"WhoSingCuradoria/0.1 ( {contato()} )"})
    for tentativa in range(5):
        try:
            with urllib.request.urlopen(pedido, timeout=30) as r:
                _ultima[servico] = time.monotonic()
                corpo = r.read()
                return corpo if binario else json.loads(corpo)
        except urllib.error.HTTPError as e:
            if e.code not in (429, 502, 503) or tentativa == 4:
                raise
            time.sleep(5 * (tentativa + 1))
        except (urllib.error.URLError, TimeoutError):  # rede instável: espera e tenta de novo
            if tentativa == 4:
                raise
            time.sleep(10 * (tentativa + 1))


# MusicBrainz
MB = "https://musicbrainz.org/ws/2"


def mb_procurar(nome: str, pais: str | None) -> list[dict]:
    consulta = f'artist:"{nome}"' + (f" AND country:{pais}" if pais else "")
    return _get("musicbrainz", f"{MB}/artist", {"query": consulta, "fmt": "json", "limit": 5})["artists"]


def mb_artista(mbid: str) -> dict:
    return _get("musicbrainz", f"{MB}/artist/{mbid}", {"inc": "artist-rels", "fmt": "json"})


def mb_cadeia_de_areas(area_id: str, niveis: int = 6) -> list[dict]:
    """A área e as que a contêm ("part of"), da mais específica para a mais ampla."""
    cadeia = []
    while area_id and len(cadeia) < niveis:
        area = _get("musicbrainz", f"{MB}/area/{area_id}", {"inc": "area-rels", "fmt": "json"})
        cadeia.append(area)
        if area.get("iso-3166-1-codes"):
            break
        pais = [r["area"]["id"] for r in area.get("relations", [])
                if r.get("type") == "part of" and r.get("direction") == "backward"]
        area_id = pais[0] if pais else None
    return cadeia


def mb_primeiro_lancamento(mbid: str) -> int | None:
    grupos = _get("musicbrainz", f"{MB}/release-group",
                  {"artist": mbid, "type": "album|single|ep", "fmt": "json", "limit": 100})["release-groups"]
    anos = [int(g["first-release-date"][:4]) for g in grupos if (g.get("first-release-date") or "")[:4].isdigit()
            and not set(g.get("secondary-types") or []) & {"Compilation", "Live", "Remix"}]
    return min(anos) if anos else None


# Deezer
DZ = "https://api.deezer.com"


def dz_procurar(nome: str) -> list[dict]:
    return _get("deezer", f"{DZ}/search/artist", {"q": nome, "limit": 5}).get("data", [])


def dz_top(deezer_id: int) -> list[dict]:
    return _get("deezer", f"{DZ}/artist/{deezer_id}/top", {"limit": 50}).get("data", [])


def dz_generos_albuns(deezer_id: int) -> list[int]:
    return [a.get("genre_id", -1) for a in _get("deezer", f"{DZ}/artist/{deezer_id}/albums", {"limit": 100}).get("data", [])]


def dz_relacionados(deezer_id: int) -> list[str]:
    return [a["name"] for a in _get("deezer", f"{DZ}/artist/{deezer_id}/related", {"limit": 20}).get("data", [])]


def dz_fas(deezer_id: int) -> int:
    return int(_get("deezer", f"{DZ}/artist/{deezer_id}").get("nb_fan") or 0)


def dz_relacionados_com_fas(deezer_id: int) -> list[tuple[str, int]]:
    return [(a["name"], a.get("nb_fan", 0)) for a in _get("deezer", f"{DZ}/artist/{deezer_id}/related", {"limit": 20}).get("data", [])]


def dz_ranking(genero: int, limite: int = 100) -> list[str]:
    return [a["name"] for a in _get("deezer", f"{DZ}/chart/{genero}/artists", {"limit": limite}).get("data", [])]


def dz_playlist_artistas(playlist: int) -> list[str]:
    nomes: list[str] = []
    for t in _get("deezer", f"{DZ}/playlist/{playlist}/tracks", {"limit": 100}).get("data", []):
        if t["artist"]["name"] not in nomes:
            nomes.append(t["artist"]["name"])
    return nomes


# iTunes
def itunes_buscar(artista: str, titulo: str) -> list[dict]:
    return _get("itunes", "https://itunes.apple.com/search",
                {"term": f"{artista} {titulo}", "entity": "song", "country": "BR", "limit": 10}).get("results", [])


def imagem(url: str) -> Image.Image:
    return Image.open(io.BytesIO(_get("imagem", url, binario=True)))


def link_funciona(url: str) -> bool:
    """O preview ainda toca? Pede só o primeiro byte (a CDN da Apple aceita Range)."""
    pedido = urllib.request.Request(url, headers={"Range": "bytes=0-0", "User-Agent": "WhoSingVerificador/0.1"})
    for tentativa in range(3):
        try:
            with urllib.request.urlopen(pedido, timeout=20) as r:
                return r.status in (200, 206) and r.headers.get("Content-Type", "").startswith(("audio", "application/octet"))
        except urllib.error.HTTPError as e:
            if e.code in (403, 404, 410):
                return False
        except (urllib.error.URLError, TimeoutError):
            pass
        time.sleep(3 * (tentativa + 1))
    return True  # rede instável não é prova de link quebrado: não troca à toa
