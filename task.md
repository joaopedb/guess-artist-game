# Ordem de implementação

> Decidida em 2026-12-02. Regras em `DECISOES.md`, termos em `GLOSSARY.md`, visual em `front.md` (referência: protótipo da branch `prototipo/jogo-diario`).

## Como trabalhamos

- **Fatia vertical, começando pela API do jogo**: primeiro o núcleo jogável de ponta a ponta com um catálogo provisório; a curadoria real vem depois.
- **Tudo local até a v1 estar jogável** (`wrangler pages dev` + D1 local). Conta da Cloudflare, deploy e domínio só na fase 9.
- **TDD nas regras de `shared/`** (Vitest).
- **Direto no `main`**: um commit por tarefa concluída; push ao fim de cada fase, depois da revisão.
- Cada fase só termina quando o **critério de pronto** for verificado.

---

## Fase 0: base do projeto

Objetivo: um projeto vazio que roda, testa e checa tipos.

- [x] `app/` com Vite + React + TypeScript
- [x] Wrangler configurado com D1 local e Pages Functions em `app/functions/api/`
- [x] Pastas `app/shared/` e `app/migrations/`
- [x] Vitest configurado (para `shared/` e Functions)
- [x] `curadoria/` com projeto Python e pytest
- [x] `.env.example` e `README.md` com os comandos para rodar localmente
- [x] CI no GitHub Actions: testes e checagem de tipos a cada push

**Pronto quando**: `npm run dev` abre uma página em localhost, uma Function de teste responde, `npm test` e `pytest` passam, e o CI fica verde no GitHub.

## Fase 1: regras do jogo (`shared/`)

Objetivo: as regras escritas uma vez só, testadas, prontas para o servidor executar.

- [x] Estreia: 🟢 mesmo ano, 🟡 ±5 anos, seta ↑↓
- [x] Origem: Estado/região (Nacional) e País/continente (Internacional)
- [x] Formação: solo / dupla / banda
- [x] Parecidos: Quente (1 passo), Morno (2), Frio (3+ ou sem ligação), a partir das distâncias pré-calculadas
- [x] Partida: 8 tentativas, Pular consome tentativa sem gerar linha, faixa N liberada após a tentativa N−1, revelação libera as 8
- [x] Dia do jogo: virada à meia-noite de `America/Sao_Paulo`
- [x] Tipos compartilhados (artista, desafio, linha de pistas, estado da partida)

**Pronto quando**: todos os casos das regras 5, 6, 7 e 16 do `DECISOES.md` têm teste e passam, por três pontos de entrada: `compararPalpite`, `aplicar` (partida) e `diaDoJogo`.

## Fase 2: catálogo provisório e sorteio

Objetivo: dados no D1 local para a API servir.

- [x] Formato YAML por artista em `catalogo/nacional/` e `catalogo/internacional/` (estreia, origem, formação, parecidos, faixas)
- [x] Converter os dados do protótipo para YAML, marcados como **provisórios**
- [x] Comando `validar` (Python): campos obrigatórios, palpitável × sorteável, parecidos apontando para artistas do Modo
- [x] Cálculo das distâncias da Rede de semelhança (1 ou 2 passos) por Modo
- [x] Comando de sorteio (Python): ciclo de sorteio por Modo (sem repetir até esgotar, depois nova ordem), com testes; 3 desafios por dia por Modo, 8 faixas em ordem crescente de popularidade
- [x] Publicação no D1 local (artistas, faixas, distâncias, desafios)

**Pronto quando**: `validar` passa, e o D1 local tem os desafios dos próximos 30 dias nos dois Modos.

## Fase 3: API do jogo

Objetivo: jogar um desafio inteiro pelo servidor, sem o segredo vazar.

- [x] Esquema do D1 para catálogo e desafios (`0001_catalogo_e_desafios.sql`, feito na fase 2)
- [x] Esquema do D1 para sessões e partidas
- [x] Sessão anônima: ID aleatório em cookie `HttpOnly`/`Secure`/`SameSite`
- [x] Lista de artistas do Modo (nome + ID) como arquivo estático gerado do `catalogo/` (`publicar` → `app/public/artistas/<modo>.json`)
- [x] `GET /api/dia?modo=`: estado dos 3 desafios (linhas, tentativas, URLs das faixas liberadas, revelação se terminou)
- [x] `POST /api/palpite` com `{modo, desafio, artista}` ou `{modo, desafio, pular: true}`
- [x] Revelação: artista, as 8 faixas (30s), capa e cor dominante
- [x] Partida aberta na virada do dia fica presa ao dia em que começou; ao recarregar, o jogo passa para o dia novo
- [x] Testes das Functions com D1 local

**Pronto quando**: um desafio é jogado do início ao fim com `curl` e nenhuma resposta contém o artista secreto, os atributos dele ou faixas ainda não liberadas antes da hora.

## Fase 4: site

Objetivo: o jogo completo no navegador, com o visual do protótipo.

- [x] Tokens CSS e estilos do protótipo em CSS Modules (fontes Bebas Neue + Inter hospedadas no site, ícones Phosphor)
- [x] Cabeçalho, abas de Modo e painel com os Desafios
- [x] Palco: pads (bloqueado, liberado, tocando, carregando, erro), campo de palpite com autocomplete, Chutar, Pular
- [x] Grid de Pistas (cor + ícone + valor), em cartões no celular
- [x] Card de revelação (sem "X% acertaram", que chega na fase 7), card Resumo do dia (com Compartilhar), Como jogar, Estatísticas
- [x] Estatísticas locais por Modo (sequência por Dia perfeito, jogos, % de vitórias, distribuição)
- [x] Resumo compartilhável do dia
- [x] Movimento e reações ao passar o mouse, respeitando `prefers-reduced-motion`

**Pronto quando**: os 6 desafios do dia são jogados em localhost, no computador e no celular, com o mesmo visual do protótipo.

## Fase 5: curadoria real

Objetivo: substituir o catálogo provisório por dados de verdade.

- [x] Comando `buscar`: MusicBrainz (estreia, origem, formação), Deezer (top 20 e parecidos), iTunes (faixas com preview, sem feat./ao vivo/remix/repetidas)
- [x] Cor dominante da capa calculada na curadoria
- [x] Fluxo de revisão humana e commit dos YAML
- [x] Comando `publicar` (catálogo e distâncias para o D1)
- [x] Lista inicial: ranking do Deezer no Brasil (Nacional) e playlist Top Mundial, sem brasileiros (Internacional)

**Pronto quando**: o catálogo provisório é removido e o jogo roda com artistas gerados por `buscar` e revisados.

## Fase 6: conteúdo

Objetivo: catálogo mínimo para lançar. Pode correr em paralelo com as fases 7 e 8.

- [x] Nacional: 90 sorteáveis e 250 palpitáveis (277 palpitáveis, 239 sorteáveis)
- [x] Internacional: 90 sorteáveis e 250 palpitáveis (321 palpitáveis, 319 sorteáveis)
- [x] Pista de Gênero (regra, API, grid e `preencher-generos` na curadoria)
- [x] Gênero revisado em todos os artistas dos dois Modos

**Pronto quando**: `validar` confirma os mínimos nos dois Modos.

## Fase 7: extras do servidor

- [x] "X% acertaram hoje" e média de tentativas na revelação
- [x] Resumo agregado por desafio (jogaram, acertaram, média)
- [x] Rotina mensal que apaga partidas com mais de 90 dias

**Pronto quando**: os números aparecem na revelação e a limpeza roda localmente sem perder os resumos.

## Fase 8: automação

- [x] `validar` no CI
- [x] GitHub Actions: sorteio dos desafios com 30 dias de antecedência
- [x] Verificação diária dos previews dos próximos 7 dias: troca pela próxima faixa válida do top 20 e abre (ou comenta na) issue com rótulo `previews` no GitHub

**Pronto quando**: os workflows rodam com sucesso contra o D1 local ou de teste.

## Fase 9: lançamento

- [x] Conta e projeto no Cloudflare Pages (`whosing`, raiz `app/`), integração com o GitHub (deploy automático e pré-visualização por branch)
- [x] D1 remoto, migrações e publicação do catálogo (desafios sorteados até 2027-01-12)
- [x] Regra de rate limiting por IP na Cloudflare (`api-por-ip`: `/api/*`, 60 requisições em 10s, bloqueio de 10s)
- [x] Domínio `whosing.com.br` (e `www`), DNS na Cloudflare, ligado ao projeto Pages
- [x] Automações da fase 8 apontando para o D1 remoto (secrets `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` cadastrados; os três workflows rodaram contra produção em 2026-12-07)

**Pronto quando**: o site está no ar no domínio, com desafios sorteados para os próximos 30 dias.
