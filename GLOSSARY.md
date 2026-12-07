# WhoSing

Jogo diário em PT-BR em que o jogador descobre um artista a partir de trechos progressivos de uma música e de pistas comparativas.

## Linguagem

### Sorteio e dia

**Modo**:
Nacional (artistas brasileiros, pela origem) ou Internacional (os demais); o jogador escolhe antes de jogar, e cada Modo tem seus próprios Desafios, catálogo e Rede de semelhança.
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
O 1,5 segundo do preview de uma das faixas do Desafio, a partir do segundo 1; cada tentativa libera um Trecho de uma faixa diferente.
_Evitar_: Clipe, sample, amostra

**Rede de semelhança**:
As ligações de "artista similar" entre artistas do catálogo, sem direção, congeladas na curadoria.
_Evitar_: Grafo, artistas relacionados

**Parecidos**:
A Pista que diz a quantos passos, na Rede de semelhança, o Palpite está do Artista secreto: Quente (1), Morno (2) ou Frio (3 ou mais).
_Evitar_: Similaridade, temperatura (como nome da coluna)

**Pista**:
O resultado de um campo ao comparar o Palpite com o Artista secreto (Estreia, Origem, Formação, Gênero e Parecidos): exato, próximo ou incorreto (mais seta quando houver), ou Quente, Morno ou Frio na coluna Parecidos. Formação e Gênero são só exato ou incorreto.
_Evitar_: Dica, enigma
