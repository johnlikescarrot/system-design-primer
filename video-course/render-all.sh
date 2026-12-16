#!/bin/bash
# Renders every chapter composition to MP4 (1080p30, draft quality).
# Requires: hyperframes CLI, chrome at $HYPERFRAMES_BROWSER_PATH, ffmpeg, ffprobe.
set -u
export HYPERFRAMES_BROWSER_PATH="${HYPERFRAMES_BROWSER_PATH:-/tmp/chromium}"
export LD_LIBRARY_PATH="${LD_LIBRARY_PATH:-/tmp/al2023/lib}"

ROOT="/home/user/system-design-primer/video-course"
CLI="/home/user/studio/node_modules/.bin/hyperframes"
mkdir -p "$ROOT/videos"

declare -A NAME=(
  [ch01]=ch01-orientation
  [ch02]=ch02-core-concepts
  [ch03]=ch03-scaling-load-balancing
  [ch04]=ch04-databases
  [ch05]=ch05-caching
  [ch06]=ch06-asynchronous-messaging
  [ch07]=ch07-networking-web-layer
  [ch08]=ch08-url-shortener
  [ch09]=ch09-timeline-and-crawler
  [ch10]=ch10-interview-playbook
)

for c in ch01 ch02 ch03 ch04 ch05 ch06 ch07 ch08 ch09 ch10; do
  out="$ROOT/videos/${NAME[$c]}.mp4"
  echo "=== RENDER $c -> $out"
  "$CLI" render "$ROOT/compositions/$c" -o "$out" --workers 2 --quality draft || {
    echo "=== FAILED $c"
    exit 1
  }
  ls -la "$out"
done
echo "=== ALL_DONE"
