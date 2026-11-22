# Catálogo curado

Este diretório é o **artefato auditável** do catálogo (`stack.md` §5). Nada entra no banco sem passar por aqui.

## Arquivos

| Arquivo | Papel |
| :--- | :--- |
| `artists.csv` | Revisão humana: `artist_key`, identidade, origem, formação, ano de estreia, etiquetas e faixas candidatas. |
| `tracks.csv` | Gerado por `scripts/catalog/fetch_itunes.py`: cada faixa aponta para um `artist_key`; traz `trackId`, ano e capa reais do iTunes. |
| `REVIEW.md` | Registro auditável das inconsistências encontradas e corrigidas na revisão de curadoria. |

## Chave estável dos artistas

- `artist_key` — slug único e estável em `artists.csv` (ex.: `legiao-urbana-br`, `the-weeknd-us`). É a **única** forma de ligar `tracks.csv` a um artista; nunca troque o valor depois de publicado, pois isso trocaria o artista de todas as suas faixas.
- `tracks.csv` repete `artist_key` como primeira coluna. `artist_name` fica apenas para leitura humana e **não** identifica o artista — é o que permite ter dois homônimos (ex.: `the-weeknd-us` e `the-weeknd-ca`) sem colidir as faixas.
- A importação falha com mensagem clara se houver `artist_key` duplicado/inválido em `artists.csv` ou `artist_key` desconhecido em `tracks.csv`.

## Colunas de `artists.csv`

- `name` — nome de exibição; homônimos recebem `(País)` na importação.
- `country` / `continent` — país e continente de **formação ou nascimento**, fixos na curadoria.
- `formation` — `solo`, `banda` ou `dupla`.
- `debut_year` — ano do **primeiro álbum oficial**, não o ano de formação (`game.md` §5.1).
- `genres` — etiquetas separadas por `|`: `rock`, `pop`, `indie`, `brasil`. A categoria `geral` é adicionada automaticamente na importação.
- `primary_track` / `fallback_track` — faixas a buscar no iTunes. A principal marca `is_primary`; a alternativa serve de fallback de áudio.

> ⚠️ `debut_year` e a escolha das faixas são **sugestões de curadoria**: revise antes de considerar o catálogo definitivo. Artistas sem `trackId` válido ficam de fora do sorteio e do autocomplete (`game.md` §8).

## Como gerar e importar

Da raiz do repositório, com as dependências instaladas no `.venv`:

```bash
.venv/bin/python scripts/catalog/fetch_itunes.py
.venv/bin/python scripts/catalog/import_catalog.py
```

O script de importação é idempotente: pode ser rodado de novo após editar os CSVs.
