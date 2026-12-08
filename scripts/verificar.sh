#!/usr/bin/env bash
# Roda as verificações automáticas do projeto e mostra o código de saída de cada uma.
# Uso: bash scripts/verificar.sh [rapido]
#   rapido: só typecheck e testes unitários.
cd "$(dirname "$0")/.." || exit 1
[ -s "$HOME/.nvm/nvm.sh" ] && source "$HOME/.nvm/nvm.sh" >/dev/null

falhas=0
etapa() {
  local nome="$1"
  shift
  local log
  log="$(mktemp)"
  if "$@" >"$log" 2>&1; then
    echo "✓ $nome"
  else
    echo "✗ $nome"
    tail -n 30 "$log"
    falhas=$((falhas + 1))
  fi
  rm -f "$log"
}

etapa typecheck npm run typecheck
etapa test npm test
if [ "$1" != "rapido" ]; then
  etapa test:e2e npm run test:e2e
  etapa build npm run build
  etapa prettier npx prettier --check .
fi

echo "falhas: $falhas"
exit "$falhas"
