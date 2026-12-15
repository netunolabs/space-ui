#!/usr/bin/env bash
set -euo pipefail

url=$1
fps=30
kbps=1700
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

pids=()
for range in "0 320" "320 640" "640"; do
  # shellcheck disable=SC2086
  node docs/film/record.mjs "$url" "$work/frames" "$fps" $range &
  pids+=($!)
done
for pid in "${pids[@]}"; do wait "$pid"; done

swiftc -O docs/film/encode.swift -o "$work/encode"
"$work/encode" "$work/frames" "$work/space-ui.mp4" "$fps" "$kbps"
mv "$work/space-ui.mp4" docs/public/home/space-ui.mp4
sips -Z 1920 -s format jpeg -s formatOptions 80 "$work/frames/00000.jpg" \
  --out docs/public/home/space-ui.jpg >/dev/null
