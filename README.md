# Adivinhe o Artista

Jogo diário de adivinhação musical em PT-BR. Sem login, sem ranking e com um
desafio por categoria por dia (fuso `America/Sao_Paulo`).

## Documentação

- Regras do jogo: [`game.md`](game.md)
- Arquitetura e contratos: [`architecture.md`](architecture.md)
- Stack: [`stack.md`](stack.md)
- Design do front: [`front.md`](front.md)

## Estrutura

```
apps/api/   FastAPI + SQLAlchemy + Alembic
apps/web/   React + Vite + TypeScript + Tailwind
scripts/    curadoria e importação do catálogo
data/       CSVs revisáveis do catálogo
```

## Preparação local

1. Python 3.12 e Node 22 (o front também funciona no Node 18 com as versões
   fixadas em `apps/web/package.json`).
2. Crie o virtualenv e instale as dependências da API:

   ```bash
   python3.12 -m venv .venv
   .venv/bin/pip install -r apps/api/requirements.txt
   ```

3. Copie `.env.example` para `.env` e preencha os valores reais. **Nunca
   versionar ou imprimir o `.env`.**
4. Aplique as migrações e importe o catálogo revisado:

   ```bash
   .venv/bin/alembic upgrade head        # em apps/api
   .venv/bin/python -m scripts.catalog.import_catalog
   ```

5. Instale o front:

   ```bash
   npm install   # em apps/web
   ```

## Rodando

Em um terminal, suba a API:

```bash
.venv/bin/python -m uvicorn app.main:app --reload   # em apps/api
```

Em outro, suba o front (o Vite faz proxy de `/api` para a porta 8000):

```bash
npm run dev   # em apps/web
```

Abra `http://localhost:5173`. O player toca o preview oficial da Apple e libera
`2 → 4 → 7 → 11 → 15s` a cada erro, com replays ilimitados do trecho já aberto.

## Preparação automática do dia

Às 03:00 UTC (00:00 em `America/Sao_Paulo`), o workflow
`.github/workflows/daily-prepare.yml` chama `POST /api/internal/daily/prepare`,
cria os desafios faltantes e **aquece o cache dos previews** (24h) para as cinco
categorias. O endpoint é idempotente e exige o header `X-Daily-Token`. Para
recuperação manual, aceita `?day=AAAA-MM-DD` apenas para ontem, hoje ou amanhã.
Configure dois secrets no repositório:

- `DAILY_PREPARE_URL` — URL completa do endpoint no Render;
- `DAILY_PREPARE_TOKEN` — o mesmo valor de `DAILY_PREPARE_TOKEN` da API.

O front faz uma única chamada a `GET /api/game/bootstrap` ao abrir: ela devolve
catálogo, estado das cinco categorias e a sessão do visitante. Se o cron falhar,
a geração preguiçosa e a resolução dos previews continuam como fallback. O áudio
é servido por `GET /api/audio/{track_id}` (`302` para a URL da Apple, `404` sem
preview); falhas permanentes em ambas as faixas do artista trocam o desafio
**até o primeiro palpite** (sessões sem palpite não bloqueiam). Depois disso, ou
em caso de erro transitório da Apple, o dia segue sem áudio.

## Verificação

```bash
# API
ruff check . && ruff format --check .
mypy app ../../scripts
pytest -q
alembic check

# Testes de integração (precisam do banco local)
RUN_DB_TESTS=1 pytest -q tests/test_game_api.py tests/test_audio_api.py

# Front
npm run typecheck
npm test
npm run build
```

## Estado do roadmap

- **F0/F1:** fundação e catálogo revisado (54 artistas elegíveis).
- **F2:** loop jogável — desafio diário, autocomplete, 6 palpites, grid
  colorido, revelação e sessão anônima opaca.
- **F3:** áudio progressivo, resolução de previews com cache de 24h, faixa
  reserva/troca do desafio e revelação com os 30s completos.
- **F4 em diante:** cookie assinado, rate limit, deploy, compartilhamento e
  acessibilidade.
