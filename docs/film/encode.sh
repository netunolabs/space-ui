#!/usr/bin/env bash
# The frames become the video and its poster. encode.sh <frames> <output without extension> <fps>
set -euo pipefail

frames=${1:?}
out=${2:?}
fps=${3:?}
scale="scale=1920:1080:flags=lanczos+accurate_rnd+full_chroma_int+full_chroma_inp"

ffmpeg -loglevel error -y -framerate "$fps" -i "$frames/%05d.jpg" \
  -vf "$scale:in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p" \
  -c:v libx264 -preset slow -crf 22 -maxrate 2600k -bufsize 5200k \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -movflags +faststart -an "$out.mp4"
ffmpeg -loglevel error -y -i "$frames/00012.jpg" -vf "$scale" -q:v 4 "$out.jpg"
