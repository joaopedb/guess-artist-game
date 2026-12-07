-- Contadores por Desafio, somados quando uma partida termina. Não são apagados pela limpeza das partidas.
CREATE TABLE resumos (
  data            TEXT    NOT NULL,
  modo            TEXT    NOT NULL,
  numero          INTEGER NOT NULL,
  jogaram         INTEGER NOT NULL DEFAULT 0, -- partidas terminadas
  acertaram       INTEGER NOT NULL DEFAULT 0,
  soma_tentativas INTEGER NOT NULL DEFAULT 0, -- só de quem acertou
  PRIMARY KEY (data, modo, numero)
);
