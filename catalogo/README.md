# Catálogo

Um YAML por artista, em `nacional/` ou `internacional/`. O nome do arquivo é o ID do artista (o nome sem acentos, em minúsculas, com hífens: `legiao-urbana.yaml`).

```yaml
nome: Legião Urbana
estreia: 1985          # ano do 1º lançamento oficial com esse nome
origem: DF             # UF no Nacional; país em código ISO alfa-2 no Internacional (US, GB…), ver app/shared/geografia.json
formacao: banda        # solo | dupla | banda
parecidos:             # IDs do mesmo Modo; a ligação vale nos dois sentidos
  - capital-inicial
faixas:                # da MAIS ouvida para a menos ouvida; vazio = só palpitável; 8 ou mais = sorteável
  - titulo: Tempo Perdido
    preview: https://…  # preview de 30s da Apple
    capa: https://…
provisorio: true       # só nos dados convertidos do protótipo (serão substituídos na fase 5)
```

Comandos (em `curadoria/`):

```bash
.venv/bin/python -m whosing_curadoria validar            # confere o catálogo
.venv/bin/python -m whosing_curadoria publicar           # catálogo + Rede de semelhança → D1 local
.venv/bin/python -m whosing_curadoria sortear --dias 30  # sorteia os Desafios que faltam → D1 local
```
