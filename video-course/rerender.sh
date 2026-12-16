#!/bin/bash
# Re-render guard: skips chapters whose MP4 is newer than the composition HTML.
set -u
export HYPERFRAMES_BROWSER_PATH="${HYPERFRAMES_BROWSER_PATH:-/tmp/chromium}"
export LD_LIBRARY_PATH="${LD_LIBRARY_PATH:-/tmp/al2023/lib}"
BASE="/home/user/system-design-primer/video-course"
for c in ch02 ch03 ch04 ch05 ch06 ch07 ch08 ch09; do
  slug=$(grep -o '"name": *"[^"]*"' "$BASE/compositions/$c/meta.json" | cut -d'"' -f4 | sed 's/^system-design-primer-//')
  out="$BASE/videos/$c-$slug.mp4"
  if [ -f "$out" ] && [ "$out" -nt "$BASE/compositions/$c/index.html" ]; then
    echo "=== SKIP $c (up to date)"
    continue
  fi
  echo "=== RENDER $c ($slug)"
  npx hyperframes render "$BASE/compositions/$c" -o "$out" --workers 2 --quality draft 2>&1 | tail -2
done
echo "=== RERENDER_ALL_DONE"
