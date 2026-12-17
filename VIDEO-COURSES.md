# System design course deliverables and reconciliation

## The release asset: redesigned masterclass (current)

- [Permanent MP4 and companion files](https://github.com/johnlikescarrot/system-design-primer/releases/tag/system-design-masterclass-v1-8bc64717): the file at that URL is the **redesigned edition** — **1,726,939,655 bytes (1.727 GB)**, **65:34**, 1920×1080 H.264 High / 30 fps CFR / AAC stereo 48 kHz, **15 chapters / 134 scenes**, embedded English captions and 15 chapter markers. Verified: **3934/3934 seconds animated** (no static second) and **score audible in every second** ([`definitive-masterclass/out/verification.json`](definitive-masterclass/out/verification.json)). SHA-256: `b004cf1624753d56423f766fc219bd8b385647c3dac04877eb0ce8aaf3ffbdcf`.
- Published through the checksum-gated workflow [`.github/workflows/publish-definitive-masterclass.yml`](.github/workflows/publish-definitive-masterclass.yml): the MP4 is never committed — it is staged as Git Data API blob parts, reassembled and re-verified on the runner, and the public asset is replaced only after every checksum matches, largest asset first.
- [Source, design notes and build commands](definitive-masterclass/README.md). The earlier narrated edition is preserved on the same release as `system-design-masterclass-narrated-155min.mp4`.

## Earlier editions at the same URL (superseded)

- **Ultimate Masterclass v2 (17 Dec 2026)**: **system-design-masterclass.mp4, 1,195,143,041 bytes (1.11 GiB), 33:13**, 1920×1080 H.264 @30fps + AAC 320k, 8 acts / 17 reels / 104 scenes, animation verified in every second with a continuous TypeScript-synthesized original score, assembled losslessly from the in-repo reels by `.github/workflows/ultimate-masterclass-release.yml` (see `SHA256SUMS.ultimate` on the release). [Source, curriculum and verification](ultimate-masterclass/README.md). Superseded by the definitive masterclass above.

## Original narrated masterclass (superseded at the same URL)

- The previous release asset: **243.451055 MB**, **02:35:44.208**, 1920×1080 H.264/AAC, 33 chapters / 203 lessons, published by the checksum-gated workflow; its size and SHA-256 (`84e556072faad70c92329c235af787cbdca3cb754941f68ce5caa30fe5a13fad`) matched the verified local film. It is preserved as a release asset and documented in [`system-design-course/README.md`](system-design-course/README.md).

## Existing implementations are preserved

The other previously merged films retain their published Git paths. This course is in `system-design-course/`, separate from the prior `tutorial/` packages. The visual-only source package that occupied `video/package.json` and `video/src/build.ts` is preserved as a standalone package in [`video/legacy-visual/`](video/legacy-visual/README.md). Its root/executable paths were adjusted for the nested location; its final root MP4, field-guide MP4, transcripts, and `video/readalong/` are not removed or replaced.

## Remaining source-only pull requests

PR #10 at `37e9306f280c0d0d9c56477a5d55e66e0a094714` (`video/`) and PR #11 at `06d0b8fe07a33e5289a6862653d948c7dab67dfa` (`tutorial-video/`) contained **no final MP4**. Their sources are preserved here while resolving shared-file conflicts; their README output paths describe intended outputs, not evidence that those films exist. They must not be presented as completed video deliverables. Their source-only merges follow the verified 243.451055 MB film; they have no video payload to rank.

Many other task PRs were merged earlier by other sessions. This reconciliation does not claim retroactive control over that historical order.

Source-reconciliation checks: PR #10 TypeScript typecheck and 73-scene script check passed; PR #11 TypeScript typecheck passed; the preserved legacy visual package typecheck passed. These checks do not claim their unfinished films were rendered. Ignore patterns are preserved additively. GitHub's server-side mergeability still reported the shared-EOF conflict after the first source-only merge, so a source-only follow-up normalizes duplicate-rule placement without deleting any effective rule before the final PR is merged.
