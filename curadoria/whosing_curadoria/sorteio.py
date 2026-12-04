"""Sorteio dos Desafios de um Modo: 3 por dia, seguindo o Ciclo de sorteio."""

from __future__ import annotations

import random
from dataclasses import dataclass
from datetime import date, timedelta

from .catalogo import FAIXAS_POR_DESAFIO, Faixa

DESAFIOS_POR_DIA = 3


@dataclass(frozen=True)
class Desafio:
    data: str  # AAAA-MM-DD
    numero: int  # 1 a 3
    artista_id: str
    ciclo: int


def sortear(sorteaveis: list[str], historico: list[Desafio], inicio: date, dias: int, rng: random.Random) -> list[Desafio]:
    """Sorteia os dias de `inicio` até `inicio + dias - 1` que ainda não têm Desafios.

    Um artista não se repete até o Ciclo de sorteio esgotar todos os Artistas sorteáveis do Modo;
    depois começa um novo ciclo, em outra ordem. Nunca repete artista no mesmo dia.
    """
    if len(sorteaveis) < DESAFIOS_POR_DIA:
        raise ValueError(f"são necessários pelo menos {DESAFIOS_POR_DIA} artistas sorteáveis")

    ciclo = max((d.ciclo for d in historico), default=1)
    usados = {d.artista_id for d in historico if d.ciclo == ciclo}
    fila = _embaralhar([a for a in sorteaveis if a not in usados], rng)
    ja_sorteados = {d.data for d in historico}

    novos: list[Desafio] = []
    for i in range(dias):
        dia = (inicio + timedelta(days=i)).isoformat()
        if dia in ja_sorteados:
            continue
        do_dia: list[str] = []
        for numero in range(1, DESAFIOS_POR_DIA + 1):
            if not fila:
                ciclo += 1
                # Artistas já sorteados hoje vão para o fim do novo ciclo, para não repetir no mesmo dia.
                nova = _embaralhar(sorteaveis, rng)
                fila = [a for a in nova if a not in do_dia] + [a for a in nova if a in do_dia]
            artista = fila.pop(0)
            do_dia.append(artista)
            novos.append(Desafio(dia, numero, artista, ciclo))
    return novos


def faixas_do_desafio(faixas: tuple[Faixa, ...]) -> list[Faixa]:
    """As 8 mais ouvidas, em ordem crescente de popularidade: a 1ª tentativa toca a menos ouvida."""
    return list(reversed(faixas[:FAIXAS_POR_DESAFIO]))


def _embaralhar(ids: list[str], rng: random.Random) -> list[str]:
    copia = sorted(ids)
    rng.shuffle(copia)
    return copia
