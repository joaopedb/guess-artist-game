"""Acesso ao D1 pelo Wrangler (rodado dentro de app/). Por enquanto só o banco local."""

from __future__ import annotations

import json
import subprocess
import tempfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
APP = RAIZ / "app"
BANCO = "whosing"


def _wrangler(*args: str) -> str:
    cmd = ["npx", "wrangler", "d1", *args, "--local"]
    r = subprocess.run(cmd, cwd=APP, capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError(f"wrangler falhou ({' '.join(args[:2])}):\n{r.stderr or r.stdout}")
    return r.stdout


def aplicar_migracoes() -> None:
    _wrangler("migrations", "apply", BANCO)


def executar_sql(sql: str) -> None:
    with tempfile.NamedTemporaryFile("w", suffix=".sql", encoding="utf-8", delete=False) as f:
        f.write(sql)
    try:
        _wrangler("execute", BANCO, "--file", f.name)
    finally:
        Path(f.name).unlink()


def consultar(sql: str) -> list[dict]:
    saida = json.loads(_wrangler("execute", BANCO, "--json", "--command", sql))
    return saida[0]["results"]


def texto(valor: object) -> str:
    """Literal SQL seguro para texto/número/nulo."""
    if valor is None:
        return "NULL"
    if isinstance(valor, (int, float)) and not isinstance(valor, bool):
        return str(valor)
    return "'" + str(valor).replace("'", "''") + "'"
