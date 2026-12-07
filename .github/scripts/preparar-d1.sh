#!/usr/bin/env bash
# Prepara o D1 para os workflows agendados.
# - Com WHOSING_D1=remoto (secrets da Cloudflare cadastrados): usa o banco de produção, só aplica migrações.
# - Sem eles (modo ensaio, até a fase 9): monta um D1 local temporário com o catálogo e 37 dias sorteados,
#   para o workflow provar que roda de ponta a ponta.
set -euo pipefail
cd curadoria
if [ "${WHOSING_D1:-}" = "remoto" ]; then
  echo "D1 remoto (produção)."
  python -c "from whosing_curadoria import d1; d1.aplicar_migracoes()"
else
  echo "Modo ensaio: D1 local temporário."
  python -m whosing_curadoria publicar
  python -m whosing_curadoria sortear --dias 37
fi
