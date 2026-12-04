"""Rede de semelhança: distâncias pré-calculadas (1 ou 2 passos) entre artistas do mesmo Modo."""

from __future__ import annotations

MAX_PASSOS = 2  # 3 ou mais passos (ou sem ligação) = Frio, e não precisa ser guardado


def distancias(parecidos: dict[str, list[str]]) -> dict[tuple[str, str], int]:
    """`parecidos`: id → ids parecidos (ligação sem direção). Devolve (origem, destino) → passos."""
    vizinhos: dict[str, set[str]] = {id_: set() for id_ in parecidos}
    for a, lista in parecidos.items():
        for b in lista:
            vizinhos.setdefault(a, set()).add(b)
            vizinhos.setdefault(b, set()).add(a)

    resultado: dict[tuple[str, str], int] = {}
    for origem in vizinhos:
        visto = {origem}
        fronteira = [origem]
        for passos in range(1, MAX_PASSOS + 1):
            proxima = []
            for atual in fronteira:
                for v in vizinhos[atual]:
                    if v not in visto:
                        visto.add(v)
                        proxima.append(v)
                        resultado[(origem, v)] = passos
            fronteira = proxima
    return resultado
