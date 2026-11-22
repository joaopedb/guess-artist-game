# Arquitetura de Software — Jogo de Adivinhação Musical

> Status: rascunho para discussão · Data: 2026-11-18
> Stack: `stack.md` · Regras: `game.md` · Visão original: `product.md`
> As regras detalhadas prevalecem sobre a visão original em caso de conflito.

## 1. Contexto (C4 nível 1)

```
               ┌──────────────────┐
               │  Jogador anônimo │
               └────────┬─────────┘
                        │ HTTPS
                        v
┌───────────────────────────────────────────────────────────────┐
│                   Sistema do Jogo                             │
│  ┌───────────────────┐        ┌─────────────────────────────┐ │
│  │ Site (React/Vite) │  REST  │ API (FastAPI / Render Free) │ │
│  │ Cloudflare Pages  │<──────>│ autenticação anônima,       │ │
│  └───────────────────┘  JSON  │ comparação, desafio diário  │ │
│                               └──────────┬──────────────────┘ │
│                                          │ SQL                │
│                               ┌──────────v──────────┐         │
│                               │ Postgres (Supabase) │         │
│                               └─────────────────────┘         │
└───────────────────────────────────────────────────────────────┘
                        │ (somente no cache miss / pipeline)
                        v
          ┌──────────────────────────────────────────┐
          │ Fontes externas                          │
          │ iTunes Search · MusicBrainz · Spotify   │
          └──────────────────────────────────────────┘
```

**Atores:** jogador anônimo (browser), operador (roda o pipeline de curadoria), CI (testa e faz deploy).

---

## 2. Componentes e responsabilidades

| Componente | Responsabilidade | **Não** faz |
| :--- | :--- | :--- |
| **Site (React/Vite)** | Renderizar o grid de palpites, autocompletar, tocar o áudio progressivo, montar o texto de compartilhamento | Validar palpite, conhecer o artista secreto, calcular o resultado |
| **API (FastAPI)** | Criar desafios do dia, gerenciar sessão anônima, validar e comparar palpites, resolver/cachear URL de áudio | Servir HTML estático, guardar segredo no front, depender de login |
| **Postgres (Supabase)** | Fonte da verdade: catálogo, desafios, sessões, palpites, cache de URLs | Lógica de negócio complexa (evitar stored procedures por enquanto) |
| **Pipeline de curadoria** | Buscar, normalizar e validar metadados; produzir CSV revisável; importar no banco | Rodar em tempo real no request do jogador |
| **Cloudflare** | DNS, CDN, WAF, hospedagem do estático | Executar Python/FastAPI |

### Princípio arquitetural central
> **O segredo nunca cruza a fronteira da API.** O front recebe apenas projeções públicas: artistas do autocomplete, resultados coloridos, duração liberada de áudio e — no fim — a revelação. Toda decisão ("acertou?", "próxima dica") é tomada no servidor.

---

## 3. Modelo de dados

### 3.1 Tabelas

```text
genres
  id            serial PK
  slug          text UNIQUE          -- 'rock', 'brasil', 'geral'
  name_pt       text                 -- 'Rock', 'Brasil'
  active        boolean

artists
  id                serial PK
  name              text
  normalized_name   text UNIQUE INDEX -- minúsculas, sem acentos, para autocomplete
  country           text             -- 'Brasil', 'EUA', 'Reino Unido'
  continent         text             -- 'América do Sul', etc.
  formation         enum             -- 'solo' | 'banda' | 'dupla'
  debut_year        integer          -- 1º álbum oficial (MusicBrainz)
  created_at        timestamptz

artist_genres
  artist_id   FK -> artists
  genre_id    FK -> genres
  is_primary  boolean
  PK (artist_id, genre_id)
  -- um artista pode ter várias etiquetas: ['Rock', 'Indie']

tracks
  id               serial PK
  artist_id        FK -> artists
  title            text
  release_year     integer          -- ano da faixa tocada
  itunes_track_id  text UNIQUE      -- salvo no banco; URL de áudio é volátil
  cover_url        text             -- opcional; pode vir do Storage depois
  is_primary       boolean          -- faixa principal do artista

daily_challenges
  id               serial PK
  challenge_date   date             -- data local (America/Sao_Paulo)
  genre_id         FK -> genres
  track_id         FK -> tracks
  secret_artist_id FK -> artists
  created_at       timestamptz
  UNIQUE (challenge_date, genre_id)

daily_artist_usage                  -- garante: mesmo artista não em 2 gêneros no mesmo dia
  challenge_date   date
  artist_id        FK
  PK (challenge_date, artist_id)

game_sessions
  id               uuid PK
  visitor_id       uuid             -- valor opaco do cookie 'sid'
  challenge_date   date
  genre_id         FK
  status           enum             -- 'playing' | 'won' | 'lost'
  started_at       timestamptz
  updated_at       timestamptz
  UNIQUE (visitor_id, challenge_date, genre_id)

guesses
  id                serial PK
  session_id        FK -> game_sessions
  attempt_number    integer
  guessed_artist_id FK -> artists
  result_json       jsonb            -- resultado colorido calculado no back
  created_at        timestamptz
  UNIQUE (session_id, attempt_number)

external_cache
  cache_key    text PK              -- ex.: 'itunes:track:123456'
  payload      jsonb                -- { "preview_url": "...", "cover": "..." }
  expires_at   timestamptz
```

### 3.2 Exemplo de `result_json` (contrato API → front)

```json
{
  "attempt": 2,
  "guessed": { "id": 42, "name": "Legião Urbana" },
  "fields": {
    "name":       { "status": "wrong", "label": "Legião Urbana" },
    "genre":      { "status": "near", "labels": ["Rock", "Brasil"], "matched": ["Rock"] },
    "debut_year": { "status": "near", "arrow": "down", "value": 1982 },
    "track_year": { "status": "exact", "arrow": null, "value": 1985 },
    "country":    { "status": "exact", "label": "Brasil", "continent": "América do Sul" },
    "formation":  { "status": "exact", "label": "banda" }
  },
  "unlocked_seconds": 7,
  "solved": false,
  "finished": false
}
```

**Semântica das setas (decidida em `game.md`):** `↑` = o ano do artista secreto é **maior** (mais recente) que o do palpite; `↓` = o ano do artista secreto é **menor** (mais antigo). Isso inverte a convenção descrita em `product.md` — `game.md` prevalece. Cada seta vem com texto alternativo para acessibilidade.

---

## 4. Fluxos principais

### 4.1 Geração do desafio diário (cron + fallback preguiçoso)

1. GitHub Actions dispara às 03:00 UTC (00:00 em `America/Sao_Paulo`) e chama
   `POST /api/internal/daily/prepare` com o header `X-Daily-Token`. O Render Free
   não tem scheduler confiável, então o cron fica fora da API.
2. A API calcula a "data do jogo" em `America/Sao_Paulo` (não UTC) e cria, numa
   transação, os desafios `(data, categoria)` ainda faltantes. Um **advisory lock
   por data** é compartilhado por todas as categorias e pelos dois caminhos de
   criação: sem ele, duas transações poderiam escolher o mesmo artista antes de
   comitarem o `daily_artist_usage`. A operação é idempotente: a
   `UniqueConstraint (challenge_date, genre_id)` impede duplicatas se o job rodar
   duas vezes. O parâmetro opcional `?day=` só aceita ontem, hoje ou amanhã
   (recuperação operacional); fora disso, a API responde `400`.
3. Ainda no job, `prepare_previews` faz leituras curtas, chama a Apple fora de
   qualquer transação e grava o `previewUrl` no `external_cache` por 24h; responde
   com `without_audio` quando alguma categoria ficou sem áudio. Erro transitório
   (429/5xx/rede) usa TTL de 10 min e nunca troca o desafio (ver §4.3).
4. Se o job falhar ou atrasar, `GET /api/game/bootstrap` cria o desafio faltante
   pelo mesmo caminho e aquece os previews; `GET /api/game/today` mantém apenas a
   criação preguiçosa (o `/api/audio/{track_id}` resolve sob demanda, sem transação
   aberta durante a chamada externa). O cron é
   uma otimização, não um ponto único de falha.
5. `GET /api/game/bootstrap` devolve em **uma** resposta: `challenge_date`, o
   catálogo elegível e o estado público das cinco categorias. O cookie `sid`
   identifica o visitante, não uma sessão única: existe uma `game_sessions` por
   `(visitante, data, categoria)`, então trocar de aba não exige nova chamada.
6. Resposta pública por categoria: gênero, número de tentativas,
   `unlocked_seconds`, palpites e — **somente se `finished=True`** — a revelação.
   **Nada sobre o segredo antes disso.**

> O front compara o `challenge_date` recebido com a data local em
> `America/Sao_Paulo` e refaz o bootstrap quando a aba volta do segundo plano
> após a virada do dia. Assim quem deixou a página aberta às 23:59 não continua
> vendo o desafio anterior.

### 4.2 Palpite

```
[Front] POST /api/game/guess  { "genre": "rock", "artist_id": 42 }
   │
   v
[API] 1. lê cookie 'sid' opaco (assinatura prevista para F4)
      2. carrega sessão com `SELECT ... FOR UPDATE` + desafio do dia (data local)
      3. se sessão encerrada -> 409
      4. valida que artist_id=42 existe no catálogo e é **elegível** (autocomplete é só UX)
      4b. se o artista já foi tentado nesta sessão -> 409, sem consumir tentativa nem liberar dica
      5. RECUPERA o secret_artist_id do banco
      6. compara os 6 campos (§5) => result_json
      7. grava em 'guesses' com attempt_number sequencial
      8. atualiza status da sessão se acertou / esgotou 6 tentativas
      9. devolve result_json (sem nome do secreto, a menos que tenha terminado)
   │
   v
[Front] atualiza grid, toca próximo trecho, exibe resumo se finished
```

### 4.3 Áudio progressivo

- A cada erro, o back devolve `unlocked_seconds`: `2 → 4 → 7 → 11 → 15`; ao terminar, `30` com a revelação.
- O `AudioPlayer` usa um único `<audio>` apontando para `/api/audio/{track_id}` e pausa/rebobina em `timeupdate` quando `currentTime >= unlocked_seconds`. Replays ilimitados do trecho liberado; espaço alterna play/pause fora de campos de texto.
- **Resolução (`services/itunes.py`):** chave `itunes:track:{itunes_track_id}` em `external_cache`, TTL de 24h configurável por `ITUNES_CACHE_TTL_SECONDS`. Cache hit é imediato; miss chama `itunes.apple.com/lookup?id=...&entity=song&country=br` (timeout de 8s, até 3 tentativas). O resultado é classificado em `found`, `not_found` (4xx permanente ou `results` vazio) ou `transient_error` (403/429/5xx/transporte). Somente `found`/`not_found` usam 24h; transitório usa `ITUNES_TRANSIENT_CACHE_TTL_SECONDS` (10 min) e **nunca** é tratado como faixa sem áudio. A escrita usa `INSERT ... ON CONFLICT DO UPDATE` para duas requisições frias não colidirem na PK. O cache guarda apenas a URL do preview; a capa 600x600 vem do catálogo em `tracks.cover_url`.
- **Endpoint `GET /api/audio/{track_id}`:** `302` ao `previewUrl` oficial da Apple; `404` para faixa desconhecida ou sem preview. A leitura do cache e o upsert acontecem em transações curtas separadas pela chamada externa. O navegador busca a URL da Apple diretamente — a API não faz proxy nem redistribui o áudio.
- **Preparação noturna (`services/preview.py`):** o job e o bootstrap (quando o cron não rodou) aquecem o cache de todas as faixas do dia **fora de qualquer transação**, para não segurar advisory lock durante chamadas externas. Cada decisão é revalidada por PK dentro de uma transação curta. Se a principal falhar **de forma permanente**, tenta a faixa reserva do mesmo artista e atualiza `daily_challenges.track_id` sob o `lock_day`. Se ambas falharem:
  - **até o primeiro palpite:** `swap_challenge` troca o artista do dia sob o `lock_day`, num savepoint — se não houver substituto, o rollback preserva desafio e `daily_artist_usage`. Sessões criadas pelo bootstrap, sem palpites, não bloqueiam;
  - **após o primeiro palpite:** mantém o desafio e devolve o slug em `without_audio` (`DailyPreparationResponse`), e o front mostra “Sem áudio hoje — use as pistas abaixo.” Erros transitórios também seguem sem áudio, sem trocar.
- **Serialização:** `lock_day` é adquirido também por `/guess`, `/today` e pela leitura de categorias do bootstrap, na mesma ordem usada pelo `prepare_previews`. Assim um palpite nunca fica preso entre a leitura do desafio e uma troca concorrente.
- A revelação inclui `preview_url` lido apenas do cache (nunca dispara iTunes) para os 30s completos.
- **Hardening opcional:** se o browser não respeitar o limite por `timeupdate`, trocar por endpoint que faz proxy com `Range` limitado. Isso não impede que alguém reconheça a música — o anti-trapaça do jogo protege o **nome do artista**, não a audição.

### 4.4 Fim de jogo e compartilhamento

- Condição de fim: acerto **ou** 6 tentativas.
- Nesse momento (e somente nele) a API passa a incluir `reveal: { artist, track, cover_url, preview_url }`.
- O front monta o resumo estilo Termo (grid de 🟢🟡⚪ + "3/6" + data + gênero) e copia para a área de transferência. Não precisa de endpoint de compartilhamento. Cores e ícones definidos em `front.md`.

---

## 5. Regras de comparação (especificação das cores)

| Campo | 🟢 Verde | 🟡 Âmbar | ⚪ Cinza |
| :--- | :--- | :--- | :--- |
| Nome | Normalizado idêntico | — | Qualquer outro |
| Gêneros | Conjunto de tags idêntico | Interseção não vazia | Nenhuma tag em comum |
| Ano de estreia | Igual | Diferença de 1–5 anos **+ seta** | Diferença > 5 anos **+ seta** |
| Ano da faixa | Igual | Diferença de 1–5 anos **+ seta** | Diferença > 5 anos **+ seta** |
| País | Mesmo país | Mesmo continente | Outro continente |
| Formação | Mesma categoria | — | Diferente |

> Os limites "1–5 anos" foram **decididos em `game.md`** e devem virar constantes configuráveis (`GAME_RULES`) no back, cobertas por `pytest`. Ajustes futuros dependem de dados reais do catálogo.

---

## 6. Segurança e anti-trapaça

- **Validação 100% server-side.** Ignorar qualquer campo enviado pelo front que represente resultado, duração ou acerto.
- **Cookie assinado** (`itsdangerous`) com `HttpOnly`, `SameSite=Lax`, `Secure` em produção; ID opaco (UUID) sem dados do jogador.
- **`Cache-Control: no-store`** nos endpoints de jogo para evitar respostas com revelação em cache de proxy/browser.
- **Rate limiting:** máximo de 1 palpite a cada 2s por sessão, 6 palpites por sessão/dia, 60 req/min por IP.
- **CORS** restrito ao domínio do Cloudflare Pages.
- **RLS habilitado nas 9 tabelas, sem políticas:** defesa em profundidade. A role `postgres` usada pela API é dona das tabelas e bypassa RLS; as roles `anon`/`authenticated` não veem nenhuma linha mesmo que a chave anon vaze. Aplicado por migração Alembic (`enable row level security`), não pelo dashboard. O jogo **não** usa Auth/PostgREST.
- **Secrets de infra** apenas em variáveis de ambiente do Render (Environment Variables do Web Service) e do pipeline; nada no bundle do front.
- **Logs:** nunca registrar o artista secreto; registrar apenas `session_id`, `genre`, `attempt` e latência.
- **Limitação conhecida e aceita:** DevTools permite inspecionar o DOM e o áudio. Isso é inevitável; o objetivo é impedir acesso direto à resposta no JS/API, não impedir que o jogador reconheça a música.

---

## 7. Requisitos não funcionais

| Item | Meta |
| :--- | :--- |
| Autocomplete | < 100 ms (consulta local com `pg_trgm`, sem chamada externa) |
| Palpite | < 200 ms (1 insert + 1 update no Postgres) |
| Fuso horário | `America/Sao_Paulo` para a virada do dia; armazenar tudo em UTC |
| Disponibilidade | Se o iTunes estiver fora: jogo segue com capa/texto; só o áudio degrada |
| Acessibilidade | Navegação por teclado, `aria-live` nos resultados, cor **+** ícone/texto (nunca só cor) |
| Privacidade | Sem login; cookie anônimo; retenção sugerida de 90 dias para sessões/palpites |
| Observabilidade | Endpoint `/health`, logs estruturados JSON, Sentry opcional depois |

---

## 8. Estrutura de pastas proposta (monorepo)

```text
SpotifyProject/
├─ apps/
│  ├─ web/                      # React + Vite + TypeScript
│  │  ├─ src/
│  │  │  ├─ components/         # GuessGrid, SearchBox, AudioPlayer, ShareCard
│  │  │  ├─ hooks/              # useGame, useAutocomplete
│  │  │  ├─ api/                # cliente HTTP tipado
│  │  │  └─ types/              # contratos compartilhados com a API
│  │  └─ vite.config.ts
│  └─ api/                      # FastAPI + Python 3.12
│     ├─ app/
│     │  ├─ main.py
│     │  ├─ routers/            # game.py, search.py, audio.py
│     │  ├─ domain/             # comparison.py, daily.py (regras puras)
│     │  ├─ models/             # SQLAlchemy
│     │  ├─ schemas/            # Pydantic
│     │  └─ infra/              # db.py, cache.py, security.py
│     ├─ alembic/
│     ├─ tests/
│     └─ Dockerfile
├─ scripts/catalog/              # fetch_*.py, normalize.py, import_catalog.py
├─ data/curated/                 # CSVs versionados
├─ .github/workflows/            # ci.yml, deploy.yml
├─ stack.md
├─ architecture.md
├─ game.md
└─ product.md
```

O código de comparação fica em `domain/comparison.py` como funções puras — é a parte mais testada do sistema.

---

## 9. Roadmap de implementação

| Fase | Entrega | Critério de pronto |
| :--- | :--- | :--- |
| F0 | Fundação: monorepo, Dockerfile, Alembic, CI | `pytest` e `vitest` passando no repo vazio |
| F1 | Catálogo mínimo: 3 gêneros, ~50 artistas via script + CSV | Import funciona; autocomplete responde |
| F2 | Loop do jogo: desafio diário + 6 palpites + grid colorido | Dá para jogar e ganhar localmente |
| F3 | Áudio progressivo + cache de 24h | 2s→4s→7s→11s→15s funcionando |
| F4 | Sessão anônima + anti-trapaça + rate limit | F5 no front não revela o secreto |
| F5 | Deploy: Pages + Render Free + Supabase + domínio | Jogo acessível por HTTPS (cold start aceito) |
| F6 | Compartilhamento, acessibilidade, polish | Resumo copiável; teclado e leitor de tela OK |
| F7 | Escalonar catálogo (200/gênero) e monitorar | Taxa de fallback de áudio conhecida |

---

## 10. Dívidas e decisões em aberto

**Decisões fechadas:** host da API (Render Free), Cloudflare (Pages/DNS/CDN), limiares de ano (1–5), sem ranking, capas via URL da Apple em `tracks.cover_url` (sem Storage), geração lazy do desafio, 6 tentativas, sem histórico jogável, RLS habilitado sem políticas como defesa em profundidade.

**Dívidas restantes (operacionais, não bloqueiam a implementação):**
1. Validar os limiares de 1–5 anos com dados reais do catálogo e ajustar `GAME_RULES` se necessário.
2. Definir a política de retenção de sessões/palpites (sugestão: 90 dias) — hoje os dados apenas se acumulam.
3. Avaliar job noturno de geração (GitHub Actions cron) se a geração lazy causar lentidão na virada do dia.
4. Avaliar ping agendado ou upgrade do Render se o cold start incomodar.
5. Medir a taxa de fallback de áudio após popular o catálogo; trocar faixas problemáticas no CSV.
