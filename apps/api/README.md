# API — Jogo de Adivinhação Musical

FastAPI + SQLAlchemy assíncrono + Alembic, conectado ao Postgres do Supabase.

## Ambiente

O arquivo `.env` fica na **raiz do repositório** e é ignorado pelo Git.
Instale as dependências a partir da raiz:

```bash
python3 -m venv --without-pip .venv
.venv/bin/python /tmp/opencode/get-pip.py   # apenas nesta máquina, sem pip do sistema
.venv/bin/pip install -r apps/api/requirements.txt
```

## Comandos

Rodar de `apps/api`:

```bash
../../.venv/bin/python -m pytest
../../.venv/bin/alembic revision --autogenerate -m "descrição"
../../.venv/bin/alembic upgrade head
../../.venv/bin/uvicorn app.main:app --reload
```

Health check: `GET /health`.

> O pooler de transações do Supabase (porta 6543) exige `NullPool` e
> `statement_cache_size=0` — já configurados em `app/infra/db.py`.
