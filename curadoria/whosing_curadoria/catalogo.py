"""Leitura do catálogo revisado: um YAML por artista em catalogo/<modo>/<id>.yaml."""

from __future__ import annotations

import re
import unicodedata
from dataclasses import dataclass
from pathlib import Path

import yaml

MODOS = ("nacional", "internacional")
FAIXAS_POR_DESAFIO = 8


@dataclass(frozen=True)
class Faixa:
    titulo: str
    preview: str
    capa: str


@dataclass(frozen=True)
class Artista:
    id: str
    modo: str
    nome: str
    estreia: int
    origem: str
    formacao: str
    genero: str
    fas: int  # fãs no Deezer: base da pista de Popularidade
    parecidos: tuple[str, ...]
    # Da mais ouvida para a menos ouvida (ordem do top do Deezer).
    faixas: tuple[Faixa, ...]
    provisorio: bool = False
    cor: str | None = None

    @property
    def sorteavel(self) -> bool:
        return len(self.faixas) >= FAIXAS_POR_DESAFIO


def slug(nome: str) -> str:
    """ID estável a partir do nome: sem acentos, minúsculo, palavras separadas por hífen."""
    sem_acento = unicodedata.normalize("NFKD", nome).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", sem_acento.lower()).strip("-")


def ler_yaml(raiz: Path) -> list[tuple[str, str, object]]:
    """Lê todos os YAML do catálogo: (modo, id tirado do nome do arquivo, conteúdo bruto)."""
    entradas = []
    for modo in MODOS:
        for arquivo in sorted((raiz / modo).glob("*.yaml")):
            entradas.append((modo, arquivo.stem, yaml.safe_load(arquivo.read_text(encoding="utf-8"))))
    return entradas


def montar(modo: str, id_: str, dados: dict) -> Artista:
    """Monta um Artista a partir de um YAML já validado."""
    return Artista(
        id=id_,
        modo=modo,
        nome=dados["nome"],
        estreia=dados["estreia"],
        origem=dados["origem"],
        formacao=dados["formacao"],
        genero=dados.get("genero") or "",
        fas=dados.get("fas") or 0,
        parecidos=tuple(dados.get("parecidos") or ()),
        faixas=tuple(Faixa(f["titulo"], f["preview"], f["capa"]) for f in dados.get("faixas") or ()),
        provisorio=bool(dados.get("provisorio", False)),
        cor=dados.get("cor"),
    )
