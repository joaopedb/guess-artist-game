-- Catálogo publicado pela curadoria e Desafios sorteados. Nada disto é lido diretamente pelo navegador.

CREATE TABLE artistas (
  modo      TEXT    NOT NULL CHECK (modo IN ('nacional', 'internacional')),
  id        TEXT    NOT NULL,
  nome      TEXT    NOT NULL,
  estreia   INTEGER NOT NULL,
  origem    TEXT    NOT NULL, -- UF no Nacional; país (ISO alfa-2) no Internacional
  formacao  TEXT    NOT NULL CHECK (formacao IN ('solo', 'dupla', 'banda')),
  PRIMARY KEY (modo, id)
);

-- Rede de semelhança pré-calculada: só 1 ou 2 passos; ausente = Frio. Guardada nos dois sentidos.
CREATE TABLE distancias (
  modo        TEXT    NOT NULL,
  origem_id   TEXT    NOT NULL,
  destino_id  TEXT    NOT NULL,
  passos      INTEGER NOT NULL CHECK (passos IN (1, 2)),
  PRIMARY KEY (modo, origem_id, destino_id)
);

CREATE TABLE desafios (
  data        TEXT    NOT NULL, -- AAAA-MM-DD, dia do jogo em America/Sao_Paulo
  modo        TEXT    NOT NULL CHECK (modo IN ('nacional', 'internacional')),
  numero      INTEGER NOT NULL CHECK (numero BETWEEN 1 AND 3),
  artista_id  TEXT    NOT NULL,
  ciclo       INTEGER NOT NULL,
  -- JSON: as 8 faixas na ordem em que são liberadas, [{titulo, preview, capa}], fixadas no sorteio
  faixas      TEXT    NOT NULL,
  cor         TEXT,             -- cor dominante da capa (curadoria, fase 5)
  PRIMARY KEY (data, modo, numero)
);
