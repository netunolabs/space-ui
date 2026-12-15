#!/usr/bin/env bash
# Roda todos os passos, mesmo depois de um falhar, para mostrar a dívida inteira.
# `step` mostra a saída só na falha (QUALITY_VERBOSE=1: sempre).

set -uo pipefail

# Todo caminho do portão é relativo à raiz do repositório.
QUALITY_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
export QUALITY_ROOT

_quality_names=()
_quality_codes=()
_quality_secs=()

step() {
  local name="$1"
  shift
  local log started code
  log="$(mktemp)"
  started=$SECONDS
  printf '▸ %s\n' "$name"
  "$@" >"$log" 2>&1
  code=$?
  _quality_names+=("$name")
  _quality_codes+=("$code")
  _quality_secs+=("$((SECONDS - started))")
  if [ "$code" -ne 0 ] || [ "${QUALITY_VERBOSE:-0}" = "1" ]; then
    # O fim basta para agir; a saída inteira está a um comando de distância.
    tail -n "${QUALITY_TAIL:-60}" "$log"
    # Sem linha de "rode de novo": a maioria dos passos é uma função do script
    # do bloco, e o comando não colaria. QUALITY_TAIL=100000 mostra tudo.
    printf '  (saída %s)\n\n' "$code"
  fi
  rm -f "$log"
}

# O nome do passo vai na última coluna: o printf do bash conta bytes, e um nome
# com acento desalinharia as colunas depois dele.
finish() {
  local failed=0 i
  printf '\n%-10s %-9s %s\n' "resultado" "segundos" "passo"
  for i in "${!_quality_names[@]}"; do
    if [ "${_quality_codes[$i]}" -eq 0 ]; then
      printf '%-10s %-9s %s\n' "ok" "${_quality_secs[$i]}" "${_quality_names[$i]}"
    else
      printf '%-10s %-9s %s\n' "FALHOU" "${_quality_secs[$i]}" "${_quality_names[$i]}"
      failed=$((failed + 1))
    fi
  done
  if [ "$failed" -gt 0 ]; then
    printf '\n%s de %s passos de qualidade falharam.\n' "$failed" "${#_quality_names[@]}"
    exit 1
  fi
  printf '\nOs %s passos de qualidade passaram.\n' "${#_quality_names[@]}"
}
