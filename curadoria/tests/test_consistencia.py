import pytest

from whosing_curadoria.consistencia import removidos_em_uso, sorteaveis_publicados


def test_sorteia_so_quem_ja_esta_publicado_e_avisa_o_resto():
    lista, faltando = sorteaveis_publicados(["a", "b", "c"], publicados={"a", "c", "z"})
    assert lista == ["a", "c"]
    assert faltando == ["b"]


def test_nada_publicado_no_modo_e_erro():
    with pytest.raises(ValueError, match="publicar"):
        sorteaveis_publicados(["a", "b"], publicados=set())


def test_publicar_nao_pode_sumir_com_artista_de_desafio_futuro():
    em_uso = {("nacional", "skank"), ("nacional", "titas"), ("internacional", "u2")}
    catalogo = {("nacional", "skank"), ("internacional", "u2")}
    assert removidos_em_uso(catalogo, em_uso) == [("nacional", "titas")]


def test_publicar_sem_remocoes_em_uso_passa():
    assert removidos_em_uso({("nacional", "skank")}, {("nacional", "skank")}) == []
