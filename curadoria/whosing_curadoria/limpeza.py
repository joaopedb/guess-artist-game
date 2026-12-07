"""Limpeza mensal: apaga partidas antigas. Os resumos por Desafio (tabela `resumos`) ficam."""

from __future__ import annotations

from datetime import date, timedelta


def sql_limpeza(hoje: date, dias: int) -> str:
    """Apaga as partidas com mais de `dias` dias: data anterior a `hoje - dias`."""
    if dias < 1:
        raise ValueError("dias deve ser pelo menos 1")
    limite = hoje - timedelta(days=dias)
    return f"DELETE FROM partidas WHERE data < '{limite.isoformat()}';"
