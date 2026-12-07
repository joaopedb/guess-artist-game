"""Regras que mantêm o catálogo (YAML) e o D1 de acordo: sem elas, um Desafio pode apontar para um
artista que não está na tabela `artistas` e some do jogo (o servidor busca os Desafios com JOIN)."""

from __future__ import annotations


def sorteaveis_publicados(sorteaveis: list[str], publicados: set[str]) -> tuple[list[str], list[str]]:
    """Separa os sorteáveis do catálogo em (já publicados no D1, ainda não publicados)."""
    if not publicados:
        raise ValueError("nenhum artista publicado neste Modo: rode `publicar` antes de `sortear`")
    return [a for a in sorteaveis if a in publicados], [a for a in sorteaveis if a not in publicados]


def removidos_em_uso(catalogo: set[tuple[str, str]], em_uso: set[tuple[str, str]]) -> list[tuple[str, str]]:
    """(modo, id) de artistas com Desafio de hoje em diante que sairiam do D1 ao publicar este catálogo."""
    return sorted(em_uso - catalogo)
