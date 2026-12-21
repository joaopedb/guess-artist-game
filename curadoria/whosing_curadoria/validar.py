"""Confere o catálogo revisado antes de publicar. Devolve a lista de erros (vazia = válido)."""

from __future__ import annotations

import re

from .catalogo import slug

FORMACOES = ("solo", "dupla", "banda")


def validar(entradas: list[tuple[str, str, object]], geografia: dict, generos: dict | None = None) -> list[str]:
    """`generos` (shared/generos.json): quando dado, todo artista precisa de um gênero da lista do Modo."""
    ids_por_modo: dict[str, set[str]] = {}
    for modo, id_, _ in entradas:
        ids_por_modo.setdefault(modo, set()).add(id_)

    erros: list[str] = []
    for modo, id_, dados in entradas:
        erro = lambda msg: erros.append(f"{modo}/{id_}: {msg}")  # noqa: E731
        if not isinstance(dados, dict):
            erro("o arquivo não é um mapa YAML")
            continue

        nome = dados.get("nome")
        if not isinstance(nome, str) or not nome.strip():
            erro("nome obrigatório")
        elif slug(nome) != id_:
            erro(f"o arquivo deveria se chamar '{slug(nome)}.yaml'")

        estreia = dados.get("estreia")
        if not isinstance(estreia, int) or isinstance(estreia, bool):
            erro("estreia deve ser um ano inteiro")
        elif not 1900 <= estreia <= 2100:
            erro(f"estreia {estreia} fora do intervalo plausível")

        origem = dados.get("origem")
        if modo == "nacional" and origem not in geografia["regiaoDaUf"]:
            erro(f"origem '{origem}' não é uma UF conhecida")
        if modo == "internacional" and origem not in geografia["paises"]:
            erro(f"origem '{origem}' não é um país conhecido (geografia.json)")

        fas = dados.get("fas")
        if not isinstance(fas, int) or isinstance(fas, bool) or fas < 0:
            erro("fas deve ser um inteiro >= 0 (rode `preencher-fas`)")
        if generos is not None and dados.get("genero") not in generos[modo]:
            erro(f"genero '{dados.get('genero')}' não está na lista do Modo (generos.json)")

        if dados.get("revisado") is False:
            erro("ainda não revisado (revisado: false)")

        cor = dados.get("cor")
        if cor is not None and not (isinstance(cor, str) and re.fullmatch(r"#[0-9a-fA-F]{6}", cor)):
            erro("cor deve ser hex #rrggbb")

        if dados.get("formacao") not in FORMACOES:
            erro("formacao deve ser solo, dupla ou banda")

        for parecido in dados.get("parecidos") or []:
            if parecido == id_:
                erro("não pode ser parecido de si mesmo")
            elif parecido not in ids_por_modo[modo]:
                erro(f"parecido '{parecido}' não existe no Modo {modo}")

        for i, faixa in enumerate(dados.get("faixas") or [], start=1):
            if not isinstance(faixa, dict):
                erro(f"faixa {i} não é um mapa")
                continue
            if not str(faixa.get("titulo") or "").strip():
                erro(f"faixa {i} sem título")
            for campo in ("preview", "capa"):
                if not str(faixa.get(campo) or "").startswith("https://"):
                    erro(f"faixa {i} com {campo} que não é https")
    return erros
