-- Gênero principal do artista (lista fechada por Modo em shared/generos.json). Vazio só até a curadoria preencher.
ALTER TABLE artistas ADD COLUMN genero TEXT NOT NULL DEFAULT '';
