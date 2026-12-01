# Decisões do replanejamento

> Replanejamento iniciado em 2026-11-28. A implementação anterior foi removida
> e continua acessível no histórico do git (commit `ff1b33e`).
> Termos em `GLOSSARY.md`. Tecnologias só serão decididas depois das regras.

## Conceito

Jogo diário em PT-BR. O jogador ouve um trecho de música e descobre **qual artista está tocando**, com ajuda de um **grid de pistas** que compara cada palpite com o artista secreto (inspirado no modo Enigma do Gamedle e no Spotle, mais o áudio progressivo do Heardle).

Referências estudadas: musicle.app (3 álbuns/dia, áudio da Apple), spotle.io (grid de artista, 10 tentativas, ~1.000 artistas), gamedle.wtf/guess (grid com ✓/≈/✕, seta só em ano, dica única).

## Decidido

1. **O palpite é sempre um artista.** A música é só pista; o título aparece no fim.
2. **Pistas = grid de comparação** (não charadas em texto).
3. **Dois Modos: Nacional e Internacional**, cada um com **3 desafios por dia**, iguais para todos, independentes e jogáveis em qualquer ordem (6 no total). O jogador escolhe o Modo antes de jogar e pode jogar os dois. **Dificuldade única**: não há níveis.
   - Nacional = artistas brasileiros (pela origem, mesmo que cantem em inglês); Internacional = os demais.
   - Autocomplete, sorteio e Rede de semelhança ficam restritos ao catálogo do Modo.
4. **Ciclo de sorteio por Modo**: um artista não se repete até o Modo esgotar; depois, nova ordem embaralhada.
5. **8 tentativas; cada uma libera um trecho de uma faixa diferente do artista.**
   - As 8 faixas vêm das até 20 mais ouvidas no **Last.fm** (congeladas na curadoria, só as com preview no iTunes), fixas no Desafio e iguais para todos.
   - Ordem crescente de popularidade: a 1ª tentativa toca a menos ouvida das 8; a 8ª, a mais ouvida.
   - Cada trecho tem **3s fixos**, a partir do **início do preview** de 30s.
   - Todos os trechos já liberados podem ser reouvidos à vontade.
   - Na revelação, as 8 faixas ficam liberadas inteiras (30s).
   - Artista sem 8 faixas com preview não é sorteável.
6. **A cada erro, áudio e grid avançam juntos.** Botão **Pular** consome a tentativa e libera a próxima faixa, sem gerar linha no grid.
7. **Grid com 6 colunas**, todas atributos do artista que o ouvido não revela:

   | Coluna | 🟢 | 🟡 | Seta |
   | :- | :- | :- | :- |
   | Gênero (1–3 subgêneros) | todos iguais | algum em comum | — |
   | Estreia (1º lançamento oficial) | mesmo ano | ±5 anos | ↑↓ |
   | **Nacional:** Estado | mesmo estado | mesma região | — |
   | **Internacional:** País | mesmo país | mesmo continente | — |
   | Formação (solo / dupla / banda) | igual | — | — |
   | Status (ativo / encerrado / falecido) | igual | — | — |
   | Parecidos (ver abaixo) | — | — | — |

   **Parecidos** mede quantos passos separam o palpite do secreto na **Rede de semelhança**: ligações de "artista similar" do Last.fm, restritas ao catálogo do Modo, nos dois sentidos, congeladas e revisadas na curadoria. 🔥 Quente = 1 passo · 🌡️ Morno = 2 passos · ❄️ Frio = 3 ou mais (ou sem ligação). Usa cores e ícones de temperatura, distintos do verde/amarelo/cinza, porque indica proximidade e não acerto.

   Descartadas: Popularidade, Discografia (difícil de curar, pouco intuitiva) e Integrantes (ambígua, porque formações mudam).
8. **Nome é o rótulo da linha**, não uma coluna de pista. O resumo compartilhável mostra 6 quadrados por linha.
9. **Artista palpitável ≠ Artista sorteável.** O autocomplete aceita qualquer artista com as colunas preenchidas; só os que também têm 8 faixas com preview podem ser o secreto.
10. **Cada nome de artista é um artista independente.** Carreira solo e grupo anterior são artistas distintos, cada um com sua Estreia, Formação e Status (Rita Lee ≠ Os Mutantes; Michael Jackson ≠ Jackson 5).
11. **Estatísticas locais por Modo**, só no navegador e sem login: partidas jogadas, % de vitórias, sequência atual e maior sequência, distribuição de acertos.
12. **Resumo compartilhável**: por Modo, placar dos 3 desafios (uma linha cada) mais o link, sem revelar artistas. O grid detalhado fica no compartilhamento de um desafio específico.
13. **Catálogo mínimo para lançar, por Modo**: 90 sorteáveis (1 mês sem repetir, com 3 por dia) e 250 palpitáveis.
14. **Origem (Estado/País)**: banda ou dupla usa onde se formou; artista solo usa onde nasceu. Fixo na curadoria.
15. **Status**: *Ativo* = lançou algo ou fez shows nos últimos 5 anos (reuniões contam, ex.: Oasis 2025); *Encerrado* = banda ou dupla que acabou; *Falecido* = só para artista solo. Banda cujo vocalista morreu é Encerrado, ou Ativo se continua.
16. **Faixas do desafio sem convidados nem repetições**: ficam fora faixas com feat./"with", ao vivo, remixes e versões repetidas da mesma música; entra a próxima do top 20.
17. **Gênero usa lista fechada por Modo**, 1 a 3 etiquetas por artista:
    - Nacional: Rock Nacional, MPB, Samba, Pagode, Sertanejo, Forró, Axé, Funk, Rap, Pop, Bossa Nova, Tropicália, Reggae, Metal, Brega.
    - Internacional: Rock, Pop, Indie, Hip-Hop, R&B, Metal, Eletrônica, Punk, Folk, Soul, Reggaeton, Country.
18. **Virada do dia** à meia-noite de `America/Sao_Paulo`, a mesma para os dois Modos.
19. **Protótipo descartável** antes de escolher tecnologias, para validar a diversão.

## Tecnologia

| Parte | Tecnologia |
| :-- | :-- |
| Front | React + TypeScript + Vite |
| Hospedagem do front | Cloudflare Pages |
| Lógica do jogo (servidor) | Cloudflare Pages Functions, em TypeScript |
| Banco | Cloudflare D1 (desafios, catálogo, sessões) |
| Curadoria, geração de desafios e verificação diária das faixas | Python, no GitHub Actions, publicando no D1 |

- **O jogador não pode descobrir o artista pelo DevTools**: resposta, atributos do secreto e faixas não liberadas ficam só no servidor ([ADR 0001](docs/adr/0001-segredo-no-servidor-com-cloudflare.md)).
- **Partida em sessão anônima no servidor** (ID em cookie) com limite de requisições por IP; o navegador guarda só uma cópia para exibir e as estatísticas locais.
- **Áudio direto da Apple**, liberando só a URL das faixas já desbloqueadas ([ADR 0002](docs/adr/0002-audio-direto-da-apple-faixa-a-faixa.md)).

## Em aberto

- Fora da v1, por enquanto: histórico de dias anteriores e inicial do nome como dica tardia.
