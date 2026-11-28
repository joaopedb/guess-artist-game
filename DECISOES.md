# Decisões para o replanejamento

> Ponto de partida do replanejamento (2026-11-28). A implementação anterior foi
> removida; ela continua acessível no histórico do git (commit `ff1b33e`).
> Termos em `GLOSSARY.md`.

## Produto (mantido da versão anterior)

- Jogo web diário em PT-BR: descobrir o **Artista secreto** por trechos progressivos de uma música e por pistas comparativas.
- Sem login. Um **Desafio** por (data do jogo, **Categoria**).

## Decidido na revisão

1. **Categoria ≠ Etiqueta de gênero.** A Categoria define de onde o secreto é sorteado (por etiqueta, por país ou "todos"). A etiqueta é um atributo musical usado só na pista.
2. **O palpite é sempre um artista**, então toda pista é um atributo do artista e nunca da música. A coluna "Ano da faixa" foi removida.
3. **Estreia** = ano do primeiro lançamento oficial do artista (álbum ou single, o que vier antes).
4. **Ciclo de sorteio por Categoria**: os artistas saem em ordem embaralhada, sem repetir, até esgotar; depois começa um novo ciclo com outra ordem.
   - se o próximo já saiu hoje em outra categoria, ele é pulado e continua no ciclo;
   - artista novo entra no ciclo atual numa posição aleatória;
   - artista trocado por falha de áudio conta como sorteado e fica marcado para revisão;
   - ao voltar num novo ciclo, a faixa alterna entre principal e reserva.
5. **Mínimo de 30 artistas elegíveis** para uma Categoria aparecer. O catálogo precisa chegar a esse número antes do deploy.
6. `product.md` era visão histórica; a nova documentação deve ter **uma fonte de verdade por assunto**, sem regras de precedência cruzadas.

## Em aberto

- Etiquetas: lista fechada de subgêneros em PT? Categoria numa coluna própria do catálogo?
- Intervalo mínimo entre aparições do mesmo artista em categorias diferentes?
- A Estreia conta só lançamentos daquele nome de artista (sem a carreira em grupo anterior)?
- "Nome" deixa de ser coluna de pista e vira o rótulo da linha?
- **Tecnologias**: decidir tudo antes de implementar (front, back, banco, hospedagem, fonte de áudio, pipeline de catálogo).
