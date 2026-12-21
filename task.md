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

## Fase 10: jogo mais fácil (Dica e pistas novas)

> Decidida em 2026-12-14 e 2026-12-21. Por quê: com os números reais (64% de acerto no Nacional, 29% no Internacional, quem acerta acerta por volta da 3ª tentativa), o jogo premiava reconhecer a música, e as pistas quase não ajudavam. Regras em `DECISOES.md` (itens 5, 6, 7 e a seção do Publicar).

Feito (local, testado, sem commit):

- [x] Trechos começam pela música **mais famosa** (`faixas_do_desafio`); script de inversão dos desafios já sorteados testado no D1 local
- [x] Pistas novas: **Gênero · Origem · Formação · Década · Popularidade**. Década com 🟡 para a década vizinha e seta; Popularidade "Mais/Menos popular" com seta, 🟡 até 1,5× de fãs, 🟢 só no próprio secreto. Saem Estreia e Parecidos
- [x] **Dica** no lugar do Pular: gasta uma tentativa e revela uma coluna que o jogador ainda não tem verde (Gênero, Origem, Formação, Década; a Popularidade fica de fora), numa ordem sorteada igual para todos no Desafio; depois das colunas, a inicial do nome; não vale na última tentativa; sem nada a revelar, vira Pular; não aparece no compartilhar
- [x] Linha "Dicas" no topo do grid; "Começa com X" acima da busca
- [x] Fãs do Deezer em todos os artistas (`preencher-fas`, campo `fas` no YAML, validado)
- [x] Migração `0005` (coluna `fas`); a `0006` (apaga `distancias`) só depois do deploy
- [x] Trava no `publicar`: recusa gravar mais de 20 mil linhas (`--sem-limite`)
- [x] Textos: Como jogar (página e card), FAQ, Sobre, `GLOSSARY.md`, `DECISOES.md`, `front.md`, `README.md`

Correções antes do deploy (decididas em 2026-12-21, a partir da revisão de front-end):

- [x] F6: página em branco para quem tem partida antiga **terminada** (estados Quente/Morno/Frio): o grid monta as células pelas colunas atuais (Estreia e Parecidos somem, as novas ficam vazias), estados antigos viram cinza, e `RedeDeSeguranca` em `main.tsx` troca a tela branca por um aviso. Conferido no navegador com partida antiga semeada no D1 local
- [x] F1: botão "Dica · −1 tentativa" (o custo à vista; o botão não diz o que vai revelar)
- [x] F3: a lista de sugestões não cobre o campo quando aparece o "Começa com"
- [x] F4: aviso visível na última tentativa ("Última tentativa: só palpite"), com `aria-disabled`
- [x] F2/F7: sem "?" na Popularidade e nas colunas que o jogador já tem verdes: célula neutra; as colunas que faltam mostram o nome ("Gênero ?"), que no celular não tem cabeçalho
- [x] F5: a mensagem diz o que a Dica revelou ("Dica: Década anos 90")
- [x] F9: o Como jogar abre de novo, uma vez, para quem já jogava (versão da regra no `localStorage`)
- [x] Inicial pula prefixos: The, Os, As, O, A, MC, DJ ("The Weeknd" → W)
- [x] Textos restantes: modal, `meta description` do `index.html`, "chutar" que sobrou nas páginas

Deploy (depois da meia-noite de Brasília, para os desafios do dia seguinte já começarem no formato novo):

- [x] Revisão de front-end pela sessão de revisão (2026-12-21: aprovada; corrigidos a lista de sugestões atrás do card de Palpites no celular, `role="img"` nas células para leitor de tela, o aviso de última tentativa na mensagem de status e "cada erro, ou Dica" no Como jogar)
- [ ] Migração `0005` em produção e `publicar` (~3 mil linhas)
- [ ] Inverter as faixas dos desafios já sorteados a partir do dia seguinte
- [ ] Commit e push (o Pages publica)
- [ ] Migração `0006` (apaga `distancias`, 111 mil linhas) num commit seguinte

**Pronto quando**: no ar, um desafio é jogado com Dicas até a inicial, nas duas telas, e partidas antigas (em andamento ou terminadas) abrem sem erro.

## Fase 11: redesign "revistinha de cifras de banca"

> Brief confirmado em 2026-12-21; feito pela sessão do Impeccable **depois** do commit da fase 10 (reescreve quase todos os componentes). Detalhes em `.impeccable/critique/HANDOFF-redesign.md` e no surface brief.

- [ ] Gravar o contrato de direção (`/impeccable shape`)
- [ ] Construir: tokens, fontes, wordmark, trechos como diagramas de acorde, palpites como linhas de cifra (o mais novo no topo), índice dos desafios com ✓/✗, espaço de anúncio (300×600 na lateral a partir de 1280px; abaixo do tabuleiro no celular), modais, card de compartilhar, páginas estáticas, os dois temas (escuro grafite como padrão)
- [ ] Na tela, continua "Desafio 1/2/3"; "edição" só como enfeite
- [ ] Revisão final, `DESIGN.md` e `.impeccable/design.json`

**Pronto quando**: a nova identidade está no ar, conferida no PC e no celular, e a crítica do Impeccable sobe da nota atual (23/40).
