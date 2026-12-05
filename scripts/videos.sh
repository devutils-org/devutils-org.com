#!/usr/bin/env bash
# Web copies of the explainer videos (../devutils-videos/out) for the site:
# 720x1280 H.264 with the moov atom up front, WebVTT captions from the .srt,
# and a poster frame. Writes public/video/<tool id>/. Not committed: rerun it.
set -euo pipefail
src=${1:-$HOME/dev/devutils-videos/out}
out=$(dirname "$0")/../public/video
declare -A ids=([omniscient]=omn [atfq]=atfq [distroproof]=distroproof [xpac]=xpac [vmanyware]=vmanyware [aegis]=aegis [archibench]=archi-bench)
for name in "${!ids[@]}"; do
  id=${ids[$name]}; in="$src/$name/$name-explainer-1080p.mp4"
  [ -f "$in" ] || { echo "skip $name (no render)"; continue; }
  mkdir -p "$out/$id"
  nice -n 19 ffmpeg -loglevel error -y -i "$in" -vf scale=720:-2 -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p \
    -c:a aac -b:a 96k -movflags +faststart "$out/$id/explainer.mp4"
  nice -n 19 ffmpeg -loglevel error -y -ss 4 -i "$in" -frames:v 1 -vf scale=540:-2 -q:v 80 "$out/$id/poster.webp"
  { echo WEBVTT; echo; sed 's/\r$//; s/\([0-9]\),\([0-9]\{3\}\)/\1.\2/g' "$src/$name/$name-explainer.srt"; } > "$out/$id/captions.vtt"
  echo "$id $(du -h "$out/$id/explainer.mp4" | cut -f1)"
done
