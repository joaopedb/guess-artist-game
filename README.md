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
.venv/bin/python -m whosing_curadoria candidatos internacional       # nomes fora do catálogo, dos relacionados do Deezer
.venv/bin/python -m whosing_curadoria buscar internacional --so-palpite --arquivo ../catalogo/candidatos/so-palpite-internacional.txt  # só para a busca, nunca sorteado
.venv/bin/python -m whosing_curadoria atualizar-parecidos             # refaz os parecidos (usados pelo `candidatos`) após cada lote
.venv/bin/python -m whosing_curadoria preencher-fas [--todos]          # fãs no Deezer (pista de Popularidade); --todos atualiza quem já tem
.venv/bin/python -m whosing_curadoria validar     # confere o catálogo
.venv/bin/python -m whosing_curadoria publicar    # catálogo → D1 local (recusa tirar artista com Desafio futuro; --forcar)
                                                  # trava: recusa gravar mais de 20 mil linhas (limite do D1 grátis é 100 mil/dia; --sem-limite)
.venv/bin/python -m whosing_curadoria sortear     # Desafios dos próximos 30 dias → D1 local (só artistas já publicados)
.venv/bin/python -m whosing_curadoria limpar      # apaga partidas com mais de 90 dias (resumos ficam)
.venv/bin/python -m whosing_curadoria verificar-previews  # testa as faixas dos próximos 7 dias e troca as quebradas
```

Formato do catálogo em [`catalogo/README.md`](catalogo/README.md).

Por padrão tudo roda local: o D1 de desenvolvimento fica em `app/.wrangler/`.

## Produção

- Site: https://whosing.com.br (também em https://whosing.pages.dev; Cloudflare Pages, deploy automático a cada push na `main`, raiz `app/`).
- Banco: D1 `whosing`, ID no `app/wrangler.toml`. Migrações: `cd app && npx wrangler d1 migrations apply whosing --remote`.
- Comandos da curadoria contra produção: prefixe com `WHOSING_D1=remoto` (exige `npx wrangler login` ou o token no ambiente).
- Depois de `publicar`, faça commit de `app/public/artistas/*.json`: são as listas do autocomplete servidas pelo site.
- Limite de requisições: regra `api-por-ip` no WAF do domínio (60 requisições em 10s por IP em `/api/`).
- Workflows (`.github/workflows/`): sorteio semanal, verificação diária de previews e limpeza mensal. Sem os secrets `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` eles rodam só como ensaio. Os três usam o mesmo grupo de `concurrency`, então nunca escrevem no D1 ao mesmo tempo; previews quebrados viram uma única issue com rótulo `previews`, comentada a cada dia.
