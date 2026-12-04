"""Regras puras do `buscar`: transformam respostas de MusicBrainz, Deezer e iTunes no rascunho de um YAML.

A rede fica em `fontes.py`; aqui não há chamada HTTP, para tudo ser testável com respostas gravadas.
"""

from __future__ import annotations

import colorsys
import re
import unicodedata

from PIL import Image

from .catalogo import slug

MAX_FAIXAS = 20
# Versões que não servem como Trecho: ao vivo, remix, participações, acústico.
_EXCLUIR = re.compile(r"\b(ao vivo|live|remix|remixed|feat\.?|ft\.|participa[cç][aã]o|ac[uú]stic[oa]|acoustic)(?!\w)", re.I)
_DUPLA_NO_NOME = re.compile(r"\s(&|e)\s", re.I)


def _normal(texto: str) -> str:
    sem_acento = unicodedata.normalize("NFKD", texto).encode("ascii", "ignore").decode()
    return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9 ]", " ", sem_acento.lower())).strip()


def _base(titulo: str) -> str:
    """Título sem a versão: tira parênteses/colchetes e o que vem depois de ' - '."""
    return _normal(re.sub(r"[\(\[].*?[\)\]]", "", titulo).split(" - ")[0])


def formacao(tipo: str | None, integrantes: int, nome: str) -> tuple[str, str | None]:
    """(solo|dupla|banda, aviso para revisão ou None)."""
    if tipo == "Person":
        return "solo", None
    if tipo == "Group":
        if integrantes == 2 or _DUPLA_NO_NOME.search(nome):
            return "dupla", None
        if integrantes == 0:
            return "banda", "formação: grupo sem integrantes no MusicBrainz, confirmar dupla ou banda"
        return "banda", None
    return "solo", f"formação: tipo '{tipo}' no MusicBrainz, confirmar"


def origem(areas: list[dict], modo: str, geografia: dict) -> tuple[str | None, str | None]:
    """Cadeia de áreas do MusicBrainz (da cidade ao país) → UF (Nacional) ou ISO do país (Internacional)."""
    if modo == "nacional":
        for area in areas:
            for codigo in area.get("iso-3166-2-codes") or []:
                uf = codigo.removeprefix("BR-")
                if codigo.startswith("BR-") and uf in geografia["regiaoDaUf"]:
                    return uf, None
        return None, f"origem: UF não encontrada ({' > '.join(a.get('name', '?') for a in areas) or 'sem área'})"
    for area in areas:
        for pais in area.get("iso-3166-1-codes") or []:
            if pais in geografia["paises"]:
                return pais, None
            return None, f"origem: país {pais} fora do geografia.json"
    return None, f"origem: país não encontrado ({' > '.join(a.get('name', '?') for a in areas) or 'sem área'})"


def filtrar_faixas(faixas: list[dict]) -> list[dict]:
    """Top do Deezer sem versões e sem repetidas, na ordem original, até 20."""
    vistas: set[str] = set()
    resultado = []
    for faixa in faixas:
        if _EXCLUIR.search(faixa["titulo"]):
            continue
        base = _base(faixa["titulo"])
        if base in vistas:
            continue
        vistas.add(base)
        resultado.append(faixa)
    return resultado[:MAX_FAIXAS]


def casar_preview(titulo: str, artista: str, resultados: list[dict]) -> dict | None:
    """Escolhe, na busca do iTunes, a faixa de mesmo título e artista que tem preview."""
    alvo, nome = _base(titulo), _normal(artista)
    for r in resultados:
        if not r.get("previewUrl") or _base(r.get("trackName", "")) != alvo:
            continue
        outro = _normal(r.get("artistName", ""))
        if nome in outro or outro in nome:
            capa = re.sub(r"\d+x\d+bb", "600x600bb", r.get("artworkUrl100", ""))
            return {"titulo": titulo, "preview": r["previewUrl"], "capa": capa}
    return None


def parecidos(relacionados: list[str], catalogo: set[str], proprio: str) -> list[str]:
    """Relacionados do Deezer que já existem no catálogo do Modo (por ID)."""
    ids = []
    for nome in relacionados:
        id_ = slug(nome)
        if id_ in catalogo and id_ != proprio and id_ not in ids:
            ids.append(id_)
    return ids


def cor_dominante(imagem: Image.Image) -> str:
    """A cor mais vibrante e frequente da capa, ignorando quase-preto e quase-branco."""
    pequena = imagem.convert("RGB").resize((64, 64)).quantize(colors=8).convert("RGB")
    contagem = pequena.getcolors(64 * 64) or []
    melhor, nota_melhor = None, -1.0
    for n, (r, g, b) in contagem:
        _, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        if v < 0.15 or (s < 0.12 and v > 0.85):
            continue
        nota = n * (s + 0.05)
        if nota > nota_melhor:
            melhor, nota_melhor = (r, g, b), nota
    if melhor is None:
        melhor = max(contagem)[1]
    return "#{:02x}{:02x}{:02x}".format(*melhor)


def montar_yaml(*, nome, estreia, origem, formacao, parecidos, faixas, cor, avisos, fontes) -> dict:
    """Rascunho na ordem do YAML do catálogo; só vale depois da revisão humana."""
    return {
        "nome": nome,
        "revisado": False,
        "revisar": avisos,
        "estreia": estreia,
        "origem": origem,
        "formacao": formacao,
        "cor": cor,
        "parecidos": parecidos,
        "fontes": fontes,
        "faixas": faixas,
    }
