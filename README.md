# WhoSing

Jogo diário em PT-BR: ouça trechos de músicas e descubra qual artista está tocando.

- Regras e decisões: [`DECISOES.md`](DECISOES.md) · Termos: [`GLOSSARY.md`](GLOSSARY.md)
- Visual: [`front.md`](front.md) · Ordem de implementação: [`task.md`](task.md)

## Estrutura

| Pasta | O que tem |
| :-- | :-- |
| `app/` | Projeto Cloudflare Pages: `src/` (React), `functions/api/` (servidor), `shared/` (regras e tipos), `migrations/` (schema do D1) |
| `curadoria/` | Python: buscar, validar e publicar o catálogo; sortear os desafios |
| `catalogo/` | Um YAML por artista, separado por Modo |
| `docs/adr/` | Decisões de arquitetura |

## Rodar localmente

Requisitos: Node 22+ e Python 3.12+ (com `python3-venv`).

```bash
cd app
npm install
npm run dev        # site em http://localhost:5173 (e API em :8788, com D1 local)
npm test           # testes (Vitest)
npm run typecheck  # checagem de tipos
```

```bash
cd curadoria
python3 -m venv .venv
.venv/bin/pip install -e ".[dev]"
.venv/bin/pytest
.venv/bin/python -m whosing_curadoria lista-inicial nacional          # nomes do ranking do Deezer
.venv/bin/python -m whosing_curadoria buscar nacional "Legião Urbana" # rascunho em catalogo/ (revisado: false)
.venv/bin/python -m whosing_curadoria atualizar-parecidos             # refaz Parecidos após cada lote
.venv/bin/python -m whosing_curadoria validar     # confere o catálogo
.venv/bin/python -m whosing_curadoria publicar    # catálogo → D1 local
.venv/bin/python -m whosing_curadoria sortear     # Desafios dos próximos 30 dias → D1 local
.venv/bin/python -m whosing_curadoria limpar      # apaga partidas com mais de 90 dias (resumos ficam)
.venv/bin/python -m whosing_curadoria verificar-previews  # testa as faixas dos próximos 7 dias e troca as quebradas
```

Formato do catálogo em [`catalogo/README.md`](catalogo/README.md).

Tudo roda local: o D1 de desenvolvimento fica em `app/.wrangler/`. Nada é publicado na Cloudflare até a fase de lançamento.
