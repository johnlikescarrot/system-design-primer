#!/usr/bin/env bash
set -euo pipefail
cd "$RUNNER_TEMP/edition"
name=system-design-masterclass.mp4
candidate=system-design-masterclass-motion-candidate.mp4
backup=system-design-masterclass-original.mp4
base="repos/$GITHUB_REPOSITORY/releases"
release=$(gh api "$base/tags/$TAG")
rid=$(jq -er '.id' <<< "$release")
old=$(jq -er --arg n "$name" '.assets[] | select(.name==$n) | .id' <<< "$release")
original_digest=$(cut -d ' ' -f1 "$GITHUB_WORKSPACE/system-design-course/output/SHA256SUMS")
expected="sha256:$(cut -d ' ' -f1 SHA256SUMS)"
source="$RUNNER_TEMP/master/$name"
[[ -f "$source" ]]
[[ $(sha256sum "$source" | cut -d ' ' -f1) == "$original_digest" ]]
[[ $(jq -er --arg n "$name" '.assets[] | select(.name==$n) | .size' <<< "$release") == "$(stat -c %s "$source")" ]]
! jq -e --arg n "$backup" '.assets[] | select(.name==$n)' <<< "$release" >/dev/null
sha256sum -c SHA256SUMS
mv "$name" "$candidate"
gh release upload "$TAG" "$candidate" --clobber
staged=$(gh api "$base/$rid/assets" | jq -cer --arg n "$candidate" '.[] | select(.name==$n)')
staged_digest=$(jq -r '.digest // ""' <<< "$staged")
[[ -z "$staged_digest" || "$staged_digest" == "$expected" ]]
[[ $(jq -r .size <<< "$staged") == "$(stat -c %s "$candidate")" ]]
new=$(jq -er .id <<< "$staged")
# Keep the original downloadable; restore its canonical name if promotion fails.
gh api --method PATCH "$base/assets/$old" -f name="$backup" >/dev/null
if ! gh api --method PATCH "$base/assets/$new" -f name="$name" >/dev/null; then
  gh api --method PATCH "$base/assets/$old" -f name="$name" >/dev/null
  exit 1
fi
mv SHA256SUMS MOTION-EDITION-SHA256SUMS
gh release upload "$TAG" MOTION-EDITION-SHA256SUMS motion-edition-verification.json --clobber
# Existing captions and chapter files remain valid; older reports describe the archived input.
notes=$(mktemp)
printf '%s\n\n' '### Motion edition' 'The canonical MP4 now has a continuous animated chapter rail and original stereo score. Narration, chapter times and captions are unchanged. Use `MOTION-EDITION-SHA256SUMS` and `motion-edition-verification.json` for this MP4; the original reports and checksum describe `system-design-masterclass-original.mp4`.' > "$notes"
jq -r .body <<< "$release" >> "$notes"
gh release edit "$TAG" --notes-file "$notes"
