# System design course deliverables and reconciliation

## Current release file — Ultimate Masterclass v2 (17 Dec 2026)

- [Permanent MP4 and companion files](https://github.com/johnlikescarrot/system-design-primer/releases/tag/system-design-masterclass-v1-8bc64717): **system-design-masterclass.mp4, 1,195,143,041 bytes (1.11 GiB), 33:13**, 1920×1080 H.264 @30fps + AAC 320k, 8 acts / 17 reels / 104 scenes. Animation verified in every second; continuous TypeScript-synthesized original score. Assembled losslessly from the in-repo reels by `.github/workflows/ultimate-masterclass-release.yml` (see `SHA256SUMS.ultimate` on the release).
- [TypeScript + open-design source, curriculum, and verification](ultimate-masterclass/README.md).

## Verified narrated masterclass (previous release file, preserved history)

- [Permanent MP4 and companion files](https://github.com/johnlikescarrot/system-design-primer/releases/tag/system-design-masterclass-v1-8bc64717): **243.451055 MB**, **02:35:44.208**, 1920×1080 H.264/AAC, 33 chapters / 203 lessons. Published successfully by the checksum-gated workflow; the release asset size and SHA-256 match the verified local film.
- [TypeScript + OpenDesign source and measured verification](system-design-course/README.md).

## Existing implementations are preserved

The other previously merged films retain their published Git paths. This course is in `system-design-course/`, separate from the prior `tutorial/` packages. The visual-only source package that occupied `video/package.json` and `video/src/build.ts` is preserved as a standalone package in [`video/legacy-visual/`](video/legacy-visual/README.md). Its root/executable paths were adjusted for the nested location; its final root MP4, field-guide MP4, transcripts, and `video/readalong/` are not removed or replaced.

## Remaining source-only pull requests

PR #10 at `37e9306f280c0d0d9c56477a5d55e66e0a094714` (`video/`) and PR #11 at `06d0b8fe07a33e5289a6862653d948c7dab67dfa` (`tutorial-video/`) contained **no final MP4**. Their sources are preserved here while resolving shared-file conflicts; their README output paths describe intended outputs, not evidence that those films exist. They must not be presented as completed video deliverables. Their source-only merges follow the verified 243.451055 MB film; they have no video payload to rank.

Many other task PRs were merged earlier by other sessions. This reconciliation does not claim retroactive control over that historical order.

Source-reconciliation checks: PR #10 TypeScript typecheck and 73-scene script check passed; PR #11 TypeScript typecheck passed; the preserved legacy visual package typecheck passed. These checks do not claim their unfinished films were rendered. Ignore patterns are preserved additively. GitHub's server-side mergeability still reported the shared-EOF conflict after the first source-only merge, so a source-only follow-up normalizes duplicate-rule placement without deleting any effective rule before the final PR is merged.
