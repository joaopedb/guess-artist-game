# WhoSing

Jogo diário em PT-BR em que o jogador descobre um artista a partir de trechos progressivos de uma música e de pistas comparativas.

## Linguagem

### Sorteio e dia

**Modo**:
Nacional (artistas brasileiros, pela origem) ou Internacional (os demais); o jogador escolhe antes de jogar, e cada Modo tem seus próprios Desafios e catálogo.
_Evitar_: Categoria, nível, dificuldade

**Artista secreto**:
O artista que o jogador precisa descobrir em um Desafio.
_Evitar_: Resposta, artista do dia

**Desafio**:
Um dos três artistas a descobrir por dia em um Modo, identificado por (data do jogo, Modo, número 1–3), com seu Artista secreto e as 8 faixas que tocam.
_Evitar_: Puzzle, rodada

**Ciclo de sorteio**:
A passagem por todos os Artistas sorteáveis de um Modo, em ordem embaralhada, sem repetir nenhum; ao esgotar, começa um novo ciclo com outra ordem.
_Evitar_: Rotação, fila

**Artista palpitável**:
Artista com todas as colunas do grid preenchidas; pode ser enviado como Palpite.
_Evitar_: Artista elegível, artista válido

**Artista sorteável**:
Artista palpitável que também tem 8 faixas com preview; só ele pode ser o Artista secreto.
_Evitar_: Artista elegível, artista ativo

**Dia perfeito**:
Dia em que o jogador acerta os 3 Desafios de um Modo; só ele faz a sequência avançar.
_Evitar_: Dia completo, dia concluído

### Partida

**Palpite**:
Um Artista palpitável enviado pelo jogador, que consome uma tentativa e gera uma linha de pistas.
_Evitar_: Chute (na documentação técnica), tentativa (para o artista enviado)

**Estreia**:
Ano do primeiro lançamento oficial com aquele nome de artista, seja álbum ou single, o que vier primeiro. A carreira em outro grupo não conta: aquele grupo é outro artista.
_Evitar_: Ano de formação, ano do primeiro álbum, ano da faixa

**Trecho**:
Os 2 segundos do preview de uma das faixas do Desafio, a partir do segundo 1; cada tentativa libera um Trecho de uma faixa diferente.
_Evitar_: Clipe, sample, amostra

**Década**:
A Pista que compara a década da Estreia do Palpite com a do Artista secreto; a década vizinha é próxima.
_Evitar_: Época, era

**Popularidade**:
A Pista que diz se o Artista secreto é mais ou menos popular que o Palpite, pelos fãs no Deezer; só é exata no próprio secreto.
_Evitar_: Fama, ranking

**Dica**:
Jogada que consome uma tentativa e revela algo do Artista secreto que o jogador ainda não sabe: uma coluna do grid ou, por último, a inicial do nome.
_Evitar_: Pista (é outra coisa), ajuda

**Desistir**:
Encerrar o Desafio na última tentativa sem dar Palpite; conta como derrota, igual a errar a última.
_Evitar_: Abandonar, render-se

**Pista**:
O resultado de um campo ao comparar o Palpite com o Artista secreto (Gênero, Origem, Formação, Década e Popularidade): exato, próximo ou incorreto, mais seta na Década e na Popularidade. Formação e Gênero são só exato ou incorreto.
_Evitar_: Dica (é outra coisa), enigma
