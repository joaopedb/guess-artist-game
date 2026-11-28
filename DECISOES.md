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
3. **Três desafios por dia**, iguais para todos, independentes, jogáveis em qualquer ordem: **Fácil, Médio e Difícil**, conforme a popularidade do artista no Last.fm (terços do catálogo). Sem escolha de gênero ou país pelo jogador.
4. **Ciclo de sorteio por nível**: um artista não se repete até o nível esgotar; depois, nova ordem embaralhada.
5. **8 tentativas; cada uma libera um trecho de uma faixa diferente do artista.**
   - As 8 faixas vêm das até 20 mais ouvidas no **Last.fm** (congeladas na curadoria, só as com preview no iTunes), fixas no Desafio e iguais para todos.
   - Ordem crescente de popularidade: a 1ª tentativa toca a menos ouvida das 8; a 8ª, a mais ouvida.
   - Cada trecho tem **3s fixos**, a partir do **início do preview** de 30s.
   - Todos os trechos já liberados podem ser reouvidos à vontade.
   - Na revelação, as 8 faixas ficam liberadas inteiras (30s).
   - Artista sem 8 faixas com preview não é sorteável.
6. **A cada erro, áudio e grid avançam juntos.** Botão **Pular** consome a tentativa e libera a próxima faixa, sem gerar linha no grid.
7. **Grid com 7 colunas**, todas atributos do artista que o ouvido não revela:

   | Coluna | 🟢 | 🟡 | Seta |
   | :- | :- | :- | :- |
   | Gênero (1–3 subgêneros) | todos iguais | algum em comum | — |
   | Estreia (1º lançamento oficial) | mesmo ano | ±5 anos | ↑↓ |
   | País | mesmo país | mesmo continente | — |
   | Formação (solo / dupla / banda) | igual | — | — |
   | Integrantes (solo = 1) | igual | ±1 | ↑↓ |
   | Status (ativo / encerrado / falecido) | igual | — | — |
   | Discografia (nº de álbuns de estúdio) | igual | ±2 | ↑↓ |

   Popularidade foi descartada como coluna (virou o critério de dificuldade).
8. **Nome é o rótulo da linha**, não uma coluna de pista. O resumo compartilhável mostra 7 quadrados por linha.
9. **Artista palpitável ≠ Artista sorteável.** O autocomplete aceita qualquer artista com as 7 colunas preenchidas; só os que também têm 8 faixas com preview podem ser o secreto.
10. **Cada nome de artista é um artista independente.** Carreira solo e grupo anterior são artistas distintos, cada um com sua Estreia, Integrantes, Discografia e Status (Rita Lee ≠ Os Mutantes; Michael Jackson ≠ Jackson 5).
11. **Estatísticas locais por nível**, só no navegador e sem login: partidas jogadas, % de vitórias, sequência atual e maior sequência, distribuição de acertos.
12. **Resumo compartilhável**: placar dos 3 níveis (uma linha cada) mais o link, sem revelar artistas. O grid detalhado fica no compartilhamento de um nível específico.
13. **Catálogo mínimo para lançar**: 60 sorteáveis por nível (180) e 400 palpitáveis.
14. **Protótipo descartável** antes de escolher tecnologias, para validar a diversão.

## Em aberto

- Histórico de dias anteriores (proposta: fora da v1).
- Tecnologias (depois do protótipo).
