# System Design: From First Principles to Production

A narrated, chaptered masterclass derived from the **entire checked-in System Design Primer** at `ae9bbd7b02d90b9866215de185217d33f39ab733`, with original diagrams, TypeScript examples, source coverage, interview drills, and explicitly labeled extensions and corrections.

## Production status

In production. The final duration, MP4 download, validation results, and chapter list will be recorded here after the actual render. No claim of covering every possible system or guaranteeing interview success is made.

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
cd tutorial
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

Large generated media and model weights are excluded from Git. The completed MP4 will be delivered separately and linked from this document and the pull request. For strict reproduction, use this release's source commit in a normal Git clone: the original-file integrity check intentionally compares the supplied 139 files with their pinned input, not unrelated modifications subsequently merged from other PRs.

### Release publication

A release maintainer with an authenticated `gh` CLI can run `npm run release:stage` **after both media and browser verification pass**. The TypeScript stager uploads checksummed binary parts through the Git Data API without putting them in a commit or branch; it writes `output/publish-request.json`. Pushing that request on the current branch starts `.github/workflows/publish-system-design-course.yml`. Its GitHub-hosted runner reconstructs the exact MP4, checks every part and the full SHA-256 against the final reports, and uploads the release assets through GitHub's separate upload service. The binary's durable home is the published release, not temporary unreferenced staging objects. After success, set the request state to `published` so subsequent merges do not re-upload it. No token is embedded in the request or sent to the course viewer.

## Production checkpoint

The 33-chapter / 203-scene script and resumable narrator are complete. The
TypeScript composition, caption, audio-assembly, and browser-capture pipeline is
under active verification; **this checkpoint is not the finished MP4**. Final
media is deliberately excluded from Git and will be published as a release
asset, with checksum and measured verification report. OpenDesign's standalone
scaffold/runtime integration is pinned and attributed under `vendor/open-design`.

`npm test` currently exercises reference algorithms, caption word preservation,
source references, scene counts, diagram coverage, and scaffold path validation.
The renderer additionally audits each lesson's layout and records browser errors.

Latest completed visual QA: all **203 layouts** passed, with **33 pixel-identical deterministic seek round-trips**. This is not yet final-media verification; see `output/layout-verification.json`.
