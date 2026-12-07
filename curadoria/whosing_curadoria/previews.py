"""Verificação diária dos previews: troca faixas cujo áudio da Apple deixou de funcionar."""

from __future__ import annotations

from typing import Callable

Faixa = dict  # {"titulo", "preview", "capa"}


def trocar_quebradas(desafio: list[Faixa], catalogo: list[Faixa], funciona: Callable[[str], bool]) -> tuple[list[Faixa], list[dict]]:
    """Troca, na mesma posição, cada faixa quebrada pela próxima do catálogo do artista (ordem do top)
    que ainda não está no desafio e funciona. Sem substituta, mantém a faixa e registra `para: None`."""
    novas = list(desafio)
    trocas: list[dict] = []
    em_uso = {x["preview"] for x in desafio}
    for i, faixa in enumerate(desafio):
        if funciona(faixa["preview"]):
            continue
        substituta = None
        for candidata in catalogo:
            if candidata["preview"] in em_uso:
                continue
            em_uso.add(candidata["preview"])  # testada uma vez só, sirva ou não
            if funciona(candidata["preview"]):
                substituta = candidata
                break
        if substituta:
            novas[i] = substituta
        trocas.append({"posicao": i + 1, "de": faixa["titulo"], "para": substituta["titulo"] if substituta else None})
    return novas, trocas


def relatorio(itens: list[dict]) -> str:
    """Texto da issue do GitHub. Vazio quando nada quebrou (o workflow então não abre issue)."""
    if not itens:
        return ""
    linhas = ["Previews da Apple que pararam de funcionar nos Desafios dos próximos 7 dias.", ""]
    for x in itens:
        onde = f"{x['data']} · {x['modo']} · Desafio {x['numero']} · {x['artista']}: faixa {x['posicao']} \"{x['de']}\""
        linhas.append(f"- {onde} → \"{x['para']}\"" if x["para"] else f"- {onde} → **SEM SUBSTITUTA** (o pad vai mostrar áudio indisponível)")
    linhas += ["", "As trocas já foram feitas no banco. Corrija também o YAML do artista em `catalogo/` "
               "(rode `buscar --substituir` ou tire a faixa quebrada), senão a faixa volta no próximo sorteio."]
    return "\n".join(linhas) + "\n"
