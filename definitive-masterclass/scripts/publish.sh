#!/usr/bin/env bash
# Publish the rendered master and its sidecars to the release that serves
# https://github.com/johnlikescarrot/system-design-primer/releases/download/system-design-masterclass-v1-8bc64717/system-design-masterclass.mp4
#
# Order matters: the largest asset (the film) goes first so a partial upload
# never leaves the release with sidecars that describe a missing master.
set -euo pipefail

TAG="${TAG:-system-design-masterclass-v1-8bc64717}"
HERE="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$HERE/out"

test -f "$OUT/system-design-masterclass.mp4" || { echo "no rendered master in $OUT" >&2; exit 1; }

# 1. The film. --clobber replaces the previous edition at the same URL.
gh release upload "$TAG" "$OUT/system-design-masterclass.mp4" --clobber

# 2. Sidecars, largest first.
for f in transcript.md manifest.json captions.en.srt captions.en.vtt chapters.json chapters.txt motion.json verification.json; do
  if [ -f "$OUT/$f" ]; then
    cp "$OUT/$f" "$OUT/definitive-$f"
    gh release upload "$TAG" "$OUT/definitive-$f" --clobber
  fi
done

gh release view "$TAG" --json assets -q '.assets[] | "\(.size)\t\(.name)"' | sort -rn | head -12
