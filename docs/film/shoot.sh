#!/usr/bin/env bash
set -euo pipefail

url=${1:?usage: shoot.sh <url>}
fps=30
kbps=1700
work=$(mktemp -d)
pids=()
trap 'kill ${pids[@]+"${pids[@]}"} 2>/dev/null || true; rm -rf "$work"' EXIT

mkdir -p docs/public/home
for part in 0 1 2; do
  node docs/film/record.mjs "$url" "$work/frames" "$fps" "$part" 3 &
  pids+=($!)
done
for pid in "${pids[@]}"; do wait "$pid"; done

swiftc -O docs/film/encode.swift -o "$work/encode"
"$work/encode" "$work/frames" "$work/space-ui.mp4" "$fps" "$kbps"
mv "$work/space-ui.mp4" docs/public/home/space-ui.mp4
sips -Z 1920 -s format jpeg -s formatOptions 80 "$work/frames/00012.jpg" \
  --out docs/public/home/space-ui.jpg >/dev/null
