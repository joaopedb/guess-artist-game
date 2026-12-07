from datetime import date

from whosing_curadoria.limpeza import sql_limpeza


def test_apaga_so_partidas_mais_antigas_que_o_limite():
    assert sql_limpeza(date(2026, 12, 4), 90) == "DELETE FROM partidas WHERE data < '2026-09-05';"


def test_nunca_toca_nos_resumos():
    assert "resumos" not in sql_limpeza(date(2026, 12, 4), 90)


def test_limite_minimo_de_um_dia():
    import pytest
    with pytest.raises(ValueError):
        sql_limpeza(date(2026, 12, 4), 0)
