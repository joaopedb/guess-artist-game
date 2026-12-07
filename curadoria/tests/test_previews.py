from whosing_curadoria.previews import relatorio, trocar_quebradas


def f(titulo):
    return {"titulo": titulo, "preview": f"https://audio/{titulo}.m4a", "capa": f"https://capa/{titulo}.jpg"}


# Catálogo do artista: da mais ouvida (A) para a menos ouvida. O desafio usa as 8 primeiras, invertidas.
CATALOGO = [f(t) for t in "ABCDEFGHIJK"]
DESAFIO = list(reversed(CATALOGO[:8]))  # H G F E D C B A


def quebradas(*titulos):
    ruins = {f"https://audio/{t}.m4a" for t in titulos}
    return lambda url: url not in ruins


def test_nada_quebrado_nada_muda():
    assert trocar_quebradas(DESAFIO, CATALOGO, quebradas()) == (DESAFIO, [])


def test_troca_na_mesma_posicao_pela_proxima_do_catalogo_fora_do_desafio():
    novas, trocas = trocar_quebradas(DESAFIO, CATALOGO, quebradas("F"))
    assert [x["titulo"] for x in novas] == list("HGIEDCBA")
    assert trocas == [{"posicao": 3, "de": "F", "para": "I"}]


def test_pula_substituta_tambem_quebrada_e_nao_repete():
    novas, trocas = trocar_quebradas(DESAFIO, CATALOGO, quebradas("H", "A", "I"))
    assert [x["titulo"] for x in novas] == list("JGFEDCBK")
    assert trocas == [{"posicao": 1, "de": "H", "para": "J"}, {"posicao": 8, "de": "A", "para": "K"}]


def test_sem_substituta_mantem_e_avisa():
    novas, trocas = trocar_quebradas(DESAFIO, CATALOGO[:8], quebradas("C"))
    assert novas == DESAFIO
    assert trocas == [{"posicao": 6, "de": "C", "para": None}]


def test_relatorio_vazio_quando_nada_quebrou():
    assert relatorio([]) == ""


def test_relatorio_lista_trocas_e_faixas_sem_substituta():
    texto = relatorio([
        {"data": "2026-12-05", "modo": "nacional", "numero": 2, "artista": "Titãs", "posicao": 3, "de": "Epitáfio", "para": "Flores"},
        {"data": "2026-12-06", "modo": "internacional", "numero": 1, "artista": "Queen", "posicao": 8, "de": "Bohemian Rhapsody", "para": None},
    ])
    assert "2026-12-05 · nacional · Desafio 2 · Titãs: faixa 3 \"Epitáfio\" → \"Flores\"" in texto
    assert "SEM SUBSTITUTA" in texto and "Bohemian Rhapsody" in texto
    assert "catalogo/" in texto  # lembra de corrigir o YAML
