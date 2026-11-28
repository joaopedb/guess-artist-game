# Adivinhe o Artista

Jogo diário em PT-BR em que o jogador descobre um artista a partir de trechos progressivos de uma música e de pistas comparativas.

## Linguagem

### Sorteio e dia

**Categoria**:
Uma trilha diária que o jogador escolhe jogar (ex.: Rock, Pop, Indie, Brasil, Geral); define o conjunto de artistas de onde o secreto é sorteado. Pode ser definida por etiquetas de gênero, por país ou por "todos os elegíveis".
_Evitar_: Gênero (para a trilha), trilha, modo

**Etiqueta de gênero**:
Atributo musical de um artista, usado apenas na pista da coluna "Gênero". Não é uma Categoria, mesmo quando tem o mesmo nome.
_Evitar_: Tag, gênero (para a categoria), subgênero solto

**Artista secreto**:
O artista que o jogador precisa descobrir em um Desafio.
_Evitar_: Resposta, artista do dia

**Desafio**:
O par único (data do jogo, Categoria) com seu Artista secreto e a faixa que toca.
_Evitar_: Puzzle, rodada

**Ciclo de sorteio**:
A passagem por todos os artistas elegíveis de uma Categoria, em ordem embaralhada, sem repetir nenhum; ao esgotar, começa um novo ciclo com outra ordem.
_Evitar_: Rotação, fila

**Artista elegível**:
Artista com todos os dados exigidos para entrar no sorteio e no autocomplete.
_Evitar_: Artista válido, artista ativo

### Partida

**Palpite**:
Um artista elegível enviado pelo jogador, que consome uma tentativa e gera uma linha de pistas.
_Evitar_: Chute (na documentação técnica), tentativa (para o artista enviado)

**Estreia**:
Ano do primeiro lançamento oficial do artista, seja álbum ou single, o que vier primeiro.
_Evitar_: Ano de formação, ano do primeiro álbum, ano da faixa

**Pista**:
O resultado colorido (exato, próximo, incorreto, mais seta quando houver) de um campo ao comparar o Palpite com o Artista secreto.
_Evitar_: Dica, enigma
