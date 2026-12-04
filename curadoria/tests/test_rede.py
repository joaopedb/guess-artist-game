from whosing_curadoria.rede import distancias


def test_um_e_dois_passos_nos_dois_sentidos():
    # A—B—C   D (sozinho). A ligação só foi escrita em um dos lados.
    parecidos = {"a": ["b"], "b": ["c"], "c": [], "d": []}
    d = distancias(parecidos)
    assert d[("a", "b")] == 1 and d[("b", "a")] == 1
    assert d[("a", "c")] == 2 and d[("c", "a")] == 2
    assert ("a", "d") not in d  # sem ligação = Frio


def test_tres_passos_ou_mais_nao_sao_guardados():
    parecidos = {"a": ["b"], "b": ["c"], "c": ["d"], "d": []}
    assert ("a", "d") not in distancias(parecidos)


def test_atalho_vence_caminho_longo():
    parecidos = {"a": ["b", "c"], "b": ["c"], "c": []}
    assert distancias(parecidos)[("a", "c")] == 1
