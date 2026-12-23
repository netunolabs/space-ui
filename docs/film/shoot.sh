#!/usr/bin/env bash
set -euo pipefail

usage="usage: shoot.sh <docs url> [general|app|ai-chat|faces ...]"
url=${1:?$usage}
shift
films=("$@")
[ ${#films[@]} -gt 0 ] || films=(general app ai-chat faces)
for film in "${films[@]}"; do
  [ -f "docs/film/films/$film.ts" ] && [ "$film" != index ] || { echo "$usage" >&2; exit 2; }
done
command -v ffmpeg >/dev/null || { echo "shoot.sh needs ffmpeg" >&2; exit 1; }
fps=30
parts=3
out=docs/public/home
work=$(mktemp -d)
pids=()
trap 'kill ${pids[@]+"${pids[@]}"} 2>/dev/null || true; rm -rf "$work"' EXIT

mkdir -p "$out"
for film in "${films[@]}"; do
  for theme in dark light; do
    shot="$film-$theme"
    pids=()
    for ((part = 0; part < parts; part++)); do
      node docs/film/record.mjs "$url/film/index.html?film=$film&theme=$theme" "$work/$shot" "$fps" "$part" "$parts" &
      pids+=($!)
    done
    for pid in "${pids[@]}"; do wait "$pid"; done
    bash docs/film/encode.sh "$work/$shot" "$out/$shot" "$fps"
    rm -rf "${work:?}/$shot"
  done
done
