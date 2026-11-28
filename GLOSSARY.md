# Adivinhe o Artista

Jogo diário em PT-BR em que o jogador descobre um artista a partir de trechos progressivos de uma música e de pistas comparativas.

## Linguagem

### Sorteio e dia

**Nível**:
A dificuldade de um Desafio (Fácil, Médio ou Difícil), definida pela popularidade do artista no catálogo.
_Evitar_: Categoria, modo, dificuldade (como coluna)

**Gênero**:
Os subgêneros musicais atribuídos a um artista, usados apenas como coluna do grid. O jogador nunca escolhe gênero.
_Evitar_: Categoria, tag

**Artista secreto**:
O artista que o jogador precisa descobrir em um Desafio.
_Evitar_: Resposta, artista do dia

**Desafio**:
Um dos três artistas a descobrir num dia, identificado por (data do jogo, Nível), com seu Artista secreto e a faixa que toca.
_Evitar_: Puzzle, rodada

**Ciclo de sorteio**:
A passagem por todos os Artistas sorteáveis de um Nível, em ordem embaralhada, sem repetir nenhum; ao esgotar, começa um novo ciclo com outra ordem.
_Evitar_: Rotação, fila

**Artista palpitável**:
Artista com todas as colunas do grid preenchidas; pode ser enviado como Palpite.
_Evitar_: Artista elegível, artista válido

**Artista sorteável**:
Artista palpitável que também tem 8 faixas com preview; só ele pode ser o Artista secreto.
_Evitar_: Artista elegível, artista ativo

### Partida

**Palpite**:
Um Artista palpitável enviado pelo jogador, que consome uma tentativa e gera uma linha de pistas.
_Evitar_: Chute (na documentação técnica), tentativa (para o artista enviado)

**Estreia**:
Ano do primeiro lançamento oficial com aquele nome de artista, seja álbum ou single, o que vier primeiro. A carreira em outro grupo não conta: aquele grupo é outro artista.
_Evitar_: Ano de formação, ano do primeiro álbum, ano da faixa

**Trecho**:
Os 3 primeiros segundos do preview de uma das faixas do Desafio; cada tentativa libera um Trecho de uma faixa diferente.
_Evitar_: Clipe, sample, amostra

**Pista**:
O resultado colorido (exato, próximo, incorreto, mais seta quando houver) de um campo ao comparar o Palpite com o Artista secreto.
_Evitar_: Dica, enigma
