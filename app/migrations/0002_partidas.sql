-- Partidas de cada sessão anônima. O limite de 8 tentativas e as regras ficam no código (shared/).

CREATE TABLE partidas (
  sessao      TEXT    NOT NULL,
  data        TEXT    NOT NULL, -- dia do jogo em que a partida começou (fica presa a ele)
  modo        TEXT    NOT NULL,
  numero      INTEGER NOT NULL,
  status      TEXT    NOT NULL CHECK (status IN ('jogando', 'venceu', 'perdeu')),
  tentativas  TEXT    NOT NULL, -- JSON: Tentativa[] de shared/partida.ts
  atualizada  TEXT    NOT NULL, -- ISO 8601, última jogada (a limpeza de 90 dias usa a coluna data)
  PRIMARY KEY (sessao, data, modo, numero)
);
