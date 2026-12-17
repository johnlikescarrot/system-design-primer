# System Design: From First Principles to Production

> **Status note:** the release URL this course published to now serves the
> [redesigned masterclass](../definitive-masterclass/README.md) (65:34,
> 1.727 GB, animation in every second, continuous score). This course remains
> the source and verification record of the **original 155-minute narrated
> edition**, which is preserved on the same release as
> `system-design-masterclass-narrated-155min.mp4`. Everything below documents
> that original edition.

A narrated, chaptered masterclass derived from the **entire checked-in System Design Primer** at `ae9bbd7b02d90b9866215de185217d33f39ab733`, with original diagrams, TypeScript examples, source coverage, interview drills, and explicitly labeled extensions and corrections.

## Production status (original edition)

**Final film rendered and verified:** 02:35:44.208 · **243.45 MB** (243,451,055 bytes) · 1920 × 1080 H.264 / AAC · **33 chapters, 203 lessons, 20,328 narration words**. Includes 2,514 selectable English caption cues, SRT/VTT sidecars, transcript, chapter times, and interview workbook.

[MP4 release download](https://github.com/johnlikescarrot/system-design-primer/releases/download/system-design-masterclass-v1-8bc64717/system-design-masterclass.mp4) · [Release and companion files](https://github.com/johnlikescarrot/system-design-primer/releases/tag/system-design-masterclass-v1-8bc64717) · [Measured verification](output/verification.json). Published by the [checksum-gated workflow](https://github.com/johnlikescarrot/system-design-primer/actions/runs/49848284200). GitHub reports the same 243,451,055-byte size and SHA-256 as the locally verified MP4.

SHA-256: `84e556072faad70c92329c235af787cbdca3cb754941f68ce5caa30fe5a13fad`.

No claim of covering every possible system or guaranteeing interview success is made.

> **Release/source distinction:** The linked v1 film is the already-published artifact and has no music. This branch adds an unreleased TypeScript/OpenDesign motion-and-score revision to the authoring source. Until the revised course is rendered, fully verified, and uploaded, the release URL still serves v1; its existing size, checksum, and validation reports do not describe this source revision.

## Stack

- TypeScript: curriculum, composition generation, narration orchestration, capture, encoding, verification, preview.
- **OpenDesign HyperFrames**: based on OpenDesign's `hyperframes@0.8.1` surface, security-patched to the compatible `0.8.231` runtime, its composition/timeline contract and adapted scaffold; upstream source and Apache-2.0 attribution are in `vendor/open-design/`.
- Local Kokoro neural narration, following OpenDesign's documented local-TTS approach. No paid APIs or credentials required.
- H.264 / AAC MP4, captions, chapters, transcript, source audit, study guide.
- Python helpers for static source-asset decoding, local ONNX inference, and the release runner's checksum gate. The course authoring, narration orchestration, composition, capture, media verification, and artifact staging are TypeScript.

The full OpenDesign desktop/agent workspace is not required to reproduce the course. This uses its open video-authoring surface, not its hosted AI service.

## Scope

All **139 original tracked files** are inventoried, hashed, and content-reviewed. The completed semantic-review ledger is separate from the hash inventory in `content/source-review.json`; hashes alone are not evidence of reading. The review includes all three translated README editions and eight translated cases, all Python and notebook differences, all **56 Anki fronts and backs**, all **59 source images**, all **17 Graffle label sets**, and supporting metadata. [Reading notes and concrete corrections](docs/SOURCE-REVIEW-NOTES.md) document snapshot drift, unit errors, and incomplete skeletons. This is not independent native-speaker translation certification. Linked external articles and videos are references, **not** represented as having been read or watched in full. Historic numbers are assumptions, not current vendor benchmarks.

## Licensing

Primer-derived educational content: Donne Martin and contributors, **CC BY 4.0**, with adaptations/corrections. OpenDesign-derived code: **Apache-2.0**. Original production code: MIT. See `docs/ATTRIBUTION.md` for details and dependency/model licenses.

## Development

```sh
cd system-design-course
npm ci
python3 -m pip install -r scripts/requirements.txt
npm run audit
npm run typecheck
npm test
npm run test:helpers
npm run build
npm run narrate
npm run build -- --final
npm run render
npm run verify -- --layout
npm run verify:browser
npm run preview -- --port 3000
```

Production targets Linux x64 with Node 22+ and Python 3.11+. `imageio-ffmpeg` supplies the modern FFmpeg used by the sparse VFR encoder; set `FFMPEG_PATH` and `FFPROBE_PATH` to compatible local executables to override them.

Large generated media and model weights are excluded from Git. The final MP4 is distributed as a release asset rather than a Git blob in the committed tree. For reproduction, use the release source commit in a normal Git clone: source verification reads all 139 immutable input blobs from the pinned Git commit and checks their SHA-256 hashes. Later working-tree changes from other courses do not silently redefine that input. The separate working-tree match count is informational.

### Release publication

A release maintainer with an authenticated `gh` CLI can run `npm run release:stage` **after both media and browser verification pass**. The TypeScript stager uploads checksummed binary parts through the Git Data API without putting them in a commit or branch; it writes `output/publish-request.json`. Pushing that request on the current branch starts `.github/workflows/publish-system-design-course.yml`. Its GitHub-hosted runner reconstructs the exact MP4, checks every part and the full SHA-256 against the final reports, and uploads the release assets through GitHub's separate upload service. The binary's durable home is the published release, not temporary unreferenced staging objects. After success, set the request state to `published` so subsequent merges do not re-upload it. No token is embedded in the request or sent to the course viewer.

## Experimental continuous-motion and soundtrack render

The linked release asset and its measured reports remain the previous verified edition, without a continuous music bed. For a new render, use
`npm run render -- --continuous-motion --soundtrack` after building and generating narration. The normal capture schedule now samples every 0.5 seconds plus scene and narration beats; `--continuous-motion` raises capture to all 24 fps frames. The OpenDesign compositions include the same original, loop-safe 64-second ambient score used by the final MP4; it is mixed quietly beneath narration. The soundtrack edition uses 96 kbit/s AAC. This is a restrained procedural score, not a professionally performed composition.

The full-rate 2½-hour render entails over 220,000 browser screenshots, substantial runtime, and temporary disk use. This source update has not rebuilt or subjectively reviewed the full release asset. The validator now requires score signal in speech-free opening and closing windows and enforces the motion-capture cadence, in addition to the existing full decode, browser and checksum gates. Run all checks, listen to the complete render, and regenerate its release reports and companions before publishing. Bigger files alone are not higher quality.

## Final validation

- All 139 pinned source blobs verified; semantic review complete, zero pending files.
- 23 TypeScript tests, 8 Python helper tests, and TypeScript typecheck passed; production npm audit reported zero known vulnerabilities.
- All 203 layouts fit the canvas; 33 composition seek round-trips are pixel-identical. Fourteen contact sheets were visually reviewed.
- All 33 rendered composition hashes and all 7,052 encoded frames match the deterministic sparse capture schedule. Entrances use 24 fps; static explanations intentionally use VFR holds.
- Complete final MP4 decoded without error; video/audio/container durations agree within 90 ms.
- Final AAC narration measured **−17.08 LUFS integrated / −1.70 dBTP**. Every one of the 1,368 measured sentence files contains non-silent PCM.
- Actual Chromium H.264/AAC playback, decoded audio activity, all 33 chapter seeks, final seek, English caption loading, and byte-range requests passed with zero page errors. See [browser verification](output/browser-verification.json).

The audio probe is an automated signal check, **not a claim of full subjective listening**. Captions use measured sentence timings with proportional phrase splits, not word-level forced alignment. Simplified diagrams and synthetic Kokoro narration are intentional. OpenDesign's standalone scaffold/runtime integration is pinned and attributed under `vendor/open-design/`.

This course is namespaced separately to preserve the other tutorial implementations already merged into the repository.

### Experimental post-production treatment (not the published film)

`npm run enhance -- INPUT.mp4 NEW-OUTPUT.mp4` is a separate TypeScript/FFmpeg
experiment for an **already rendered** film such as the OpenDesign-based master.
It transcodes to 24 fps H.264 CRF 18, retains chapters, global metadata and
compatible embedded subtitles, mixes a quiet original four-oscillator ambient
bed under the first audio stream, and moves a small turquoise beacon along the
bottom edge. It refuses to overwrite an existing file. Supply a recent FFmpeg
(e.g. imageio-ffmpeg 0.8.2) via `FFMPEG_PATH` and a compatible FFprobe via
`FFPROBE_PATH`; the bundled older FFmpeg may not support the required filters.
Use a fresh output path on a filesystem with sufficient free space.

This is **not** a full animation redesign: the beacon does not animate the
underlying diagrams, the simple synthesized tone is not a professionally mixed
score, and no new educational content is added. Re-encoding cannot recover
quality already lost in the source, and a larger file is not inherently better.
The three-second synthetic smoke test checks changing frames, non-silent audio,
stream presence, and overwrite protection; it does not establish uninterrupted
motion or music across the full course, subtitle/chapter fidelity, perceptual
quality, loudness, or speech intelligibility. These require full-file decode,
measurement and human review. The unchanged release and its historical reports
still describe the original film; do not publish an experimental output in their
place without re-verifying and updating all dependent release artifacts.
### Motion edition of the release master

The finishing pass uses the pinned Open Design HyperFrames master as its input. It preserves all 33 chapters, 203 lessons, narration and embedded captions on the original timebase, rather than regenerating speech. The TypeScript pass adds a color-coded transport rail: mint marks progress within each chapter; blue packets keep moving during explanatory holds. Its locally synthesized stereo score follows a gentle four-chord progression with a restrained bell pulse, looped seamlessly and mixed beneath the voice. The 1080p/24 fps encode uses quality-based H.264 with a bitrate ceiling rather than padding the file to reach a size target.

With FFmpeg (including libass), FFprobe, DejaVu Sans and the root npm dependencies installed:

```sh
mkdir -p /tmp/master /tmp/motion-edition
gh release download system-design-masterclass-v1-8bc64717 -p system-design-masterclass.mp4 -D /tmp/master
npx tsx system-design-course/src/motion-edition.ts /tmp/master/system-design-masterclass.mp4 /tmp/motion-edition
```

`--preview` renders the first 12 seconds of any local input that has a narration track; it skips the release input checksum and chapter/subtitle parity checks. The full release job checks the input hash, streams, duration, chapter count, file size, full decode and remote asset digest before promoting the candidate. It retains the original MP4 under a separate name. This is a motion and sound finishing pass, not a replacement curriculum or a new set of diagrams.
## Repository video inventory

Run `npm run inventory:tracked-videos` from this directory to regenerate
[`output/video-inventory.json`](output/video-inventory.json). It probes and
hashes each tracked MP4 in the checkout, ordered by file size. This is a
technical inventory, **not** a content review: it cannot establish what a
video teaches, whether motion occurs every second, or whether music plays
throughout. GitHub release assets are not in the tracked-file inventory; the
published masterclass linked above is a distinct 243,451,055-byte asset.

The released masterclass currently uses sparse variable-frame-rate holds and
narration without a continuous music bed. This inventory does not redesign or
replace it. A new release would require an actual content review, new motion
and appropriately licensed music, a full render, and fresh checks of audio,
visuals, captions, chapters, checksums and browser playback. Increasing file
size alone does not improve visual or audio quality.

The optional `--soundtrack` flag on the source renderer uses a continuous synthesized bed. A short mixer test covers silent narration; full-length subjective and technical verification remains necessary for any new release.
