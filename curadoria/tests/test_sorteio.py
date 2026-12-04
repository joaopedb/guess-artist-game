import random
from datetime import date

import pytest

from whosing_curadoria.catalogo import Faixa
from whosing_curadoria.sorteio import Desafio, faixas_do_desafio, sortear

SEIS = ["a", "b", "c", "d", "e", "f"]


def test_tres_desafios_por_dia_em_dias_seguidos():
    novos = sortear(SEIS, [], date(2026, 12, 3), dias=2, rng=random.Random(1))
    assert [(d.data, d.numero) for d in novos] == [
        ("2026-12-03", 1), ("2026-12-03", 2), ("2026-12-03", 3),
        ("2026-12-04", 1), ("2026-12-04", 2), ("2026-12-04", 3),
    ]


def test_ninguem_se_repete_ate_o_ciclo_esgotar_depois_comeca_outro():
    novos = sortear(SEIS, [], date(2026, 12, 3), dias=4, rng=random.Random(2))
    ciclo1 = [d.artista_id for d in novos[:6]]
    ciclo2 = [d.artista_id for d in novos[6:]]
    assert sorted(ciclo1) == SEIS and all(d.ciclo == 1 for d in novos[:6])
    assert sorted(ciclo2) == SEIS and all(d.ciclo == 2 for d in novos[6:])
    assert ciclo1 != ciclo2  # nova ordem embaralhada (com esta semente)


def test_continua_o_ciclo_do_historico():
    historico = [Desafio("2026-12-02", n, id_, 1) for n, id_ in enumerate(["a", "b", "c"], start=1)]
    novos = sortear(SEIS, historico, date(2026, 12, 3), dias=1, rng=random.Random(3))
    assert sorted(d.artista_id for d in novos) == ["d", "e", "f"]
    assert all(d.ciclo == 1 for d in novos)


def test_dias_ja_sorteados_nao_mudam():
    historico = [Desafio("2026-12-03", n, id_, 1) for n, id_ in enumerate(["a", "b", "c"], start=1)]
    novos = sortear(SEIS, historico, date(2026, 12, 3), dias=2, rng=random.Random(4))
    assert {d.data for d in novos} == {"2026-12-04"}


@pytest.mark.parametrize("semente", range(50))
def test_virada_do_ciclo_nao_repete_artista_no_mesmo_dia(semente):
    novos = sortear(["a", "b", "c", "d"], [], date(2026, 12, 3), dias=4, rng=random.Random(semente))
    for dia in {d.data for d in novos}:
        ids = [d.artista_id for d in novos if d.data == dia]
        assert len(set(ids)) == 3


def test_precisa_de_pelo_menos_tres_sorteaveis():
    with pytest.raises(ValueError):
        sortear(["a", "b"], [], date(2026, 12, 3), dias=1, rng=random.Random(0))


def test_faixas_do_desafio_vao_da_menos_para_a_mais_ouvida_das_8_primeiras():
    faixas = tuple(Faixa(f"t{i}", f"https://p/{i}", f"https://c/{i}") for i in range(1, 11))  # t1 = mais ouvida
    assert [f.titulo for f in faixas_do_desafio(faixas)] == ["t8", "t7", "t6", "t5", "t4", "t3", "t2", "t1"]
