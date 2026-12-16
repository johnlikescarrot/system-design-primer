# System Design: A Reasoning-First Masterclass

A chaptered video adaptation of the System Design Primer, with original commentary, architecture diagrams, interview drills, captions and editable TypeScript production sources.

## Watch and download

- **[MP4 master — 1:15:32, 720p](deliverables/system-design-masterclass.mp4)**
- [English captions (SRT)](deliverables/captions.en.srt) · [WebVTT](deliverables/captions.en.vtt)
- [Complete transcript](deliverables/transcript.md) · [Chapter timestamps](deliverables/chapters.txt)
- [Checksum](deliverables/SHA256SUMS) · [Measured validation](VALIDATION.md)

GitHub may offer the large MP4 as a download rather than an inline player. Use “View raw” or the download button if needed. The spoken narration is synthetic English.

## Scope and honesty

This course teaches a reusable decision process, not a guarantee of passing every interview or designing every possible system. The repository contains historical examples and incomplete code; these are teaching material, not production-ready implementations. Corrections and modern extensions are explicitly identified in the course.

The coverage report inventories the entire checked-in source repository at the base commit. English lessons consolidate translated duplicates. External links are a further-reading bibliography, not a claim that every linked website, book, or video was read. Original diagrams and binary authoring files are inventoried; the course redraws explanatory diagrams rather than claiming exhaustive reproduction of every artifact.

## Production

- TypeScript is the production source of truth.
- OpenDesign integration targets its documented **HyperFrames HTML motion-source format**, derived from the actual OpenDesign scaffold. A locally renderable HTML composition is generated alongside the MP4.
- OpenDesign's desktop/daemon is not installed in this sandbox. The offline exporter renders the same SVG scene assets to H.264/AAC with FFmpeg; it does not claim a daemon export happened.
- Offline eSpeak NG provides clearly synthetic English narration. Replace WAV files with human/studio narration and rerun for a polished voice edition. No external voice service, identity imitation or API credentials are required.
- Intermediate media and dependencies are excluded from Git. The final MP4 and lightweight companions are versioned in `deliverables/` to satisfy the requested PR synchronization. Reproducible sources, scripts, tests, coverage and attribution are tracked.

## Rebuild locally

Requirements: Node 22 or newer, npm, Python 3 with venv, a supported `imageio-ffmpeg` platform, and DejaVu Sans installed. Other font availability can change text metrics. The lockfile pins JavaScript dependencies. First-time dependency downloads require internet; rendering and narration then work offline.

From the repository root:

```sh
python3 -m venv .venv
.venv/bin/pip install -r reasoning-masterclass/requirements-render.txt
cd reasoning-masterclass
npm ci --ignore-scripts
npm run coverage
npm run typecheck
npm test
npm run build
npm run lint:composition
npm run validate
```

Set `FFMPEG=/absolute/path/to/ffmpeg` to use an existing FFmpeg build with libx264 and AAC. Set `PYTHON` if the helper Python is elsewhere. `LIMIT=1 npm run build` makes a one-lesson smoke test **and replaces the master output with that preview**; rerun the full build before publishing. The full validator intentionally rejects a preview.

Builds are resumable: scene fingerprints include narration, visuals, and a renderer version. Unchanged complete scene clips are reused. Delete a scene's `output/NNN/fingerprint` to force its regeneration. Do not edit generated files as your long-term source of truth.

### Outputs

- `output/system-design-masterclass.mp4`: 720p H.264 video, AAC narration, English soft subtitles, 23 embedded chapters and fast-start metadata.
- `output/captions.en.srt` and `.vtt`: approximate English captions.
- `output/chapters.txt`: timestamps for player/video-description navigation.
- `output/transcript.md`: complete narration with scene timestamps and source paths.
- `output/manifest.json`: measured scene timing, fingerprints and file size.
- `output/validation.json`, `output/hyperframes-lint.json`, `output/SHA256SUMS`: media validation results.
- `.hyperframes-cache/masterclass/`: portable HyperFrames composition with local assets and GSAP runtime.

See [COVERAGE.md](COVERAGE.md), [DESIGN.md](DESIGN.md), and [VALIDATION.md](VALIDATION.md) for boundaries, visual choices and the completed render's measured results.

## OpenDesign handoff

The source format follows OpenDesign's actual HyperFrames scaffold at the pinned revision in the notices. After building, the generated composition folder includes `index.html`, `meta.json`, `hyperframes.json`, local GSAP, and all referenced assets. Copy that folder into an OpenDesign project's `.hyperframes-cache/masterclass` slot, then use that installation's `od media generate --surface video --model hyperframes-html --composition-dir .hyperframes-cache/masterclass` flow with its project and output options. Consult the installed version's help because daemon command contracts can change.

`npm run lint:composition` invokes the real HyperFrames CLI. It validates attributes, references and timeline structure; it does **not** prove a complete native daemon render. No desktop/daemon, paid model, cloud login or voice API was used for the offline MP4. The offline master and editable composition share scene assets and timing, with minor transition/audio-container differences documented in DESIGN.md.

## Studio-voice edition

For a higher-production-value release, replace the synthetic narration with a human-recorded or licensed studio voice. Preserve each scene's text identity, replace `speech.ts` with the desired synthesis/recording importer, increment `RENDER_VERSION`, and rebuild; timing will be recalculated from each PCM WAV. Run forced alignment for publication-grade captions. The provided eSpeak edition is complete but clearly synthetic, not a claim of premium voice production.

## Tests and validation

`npm test` checks all lessons and references, all 228 scene SVG states, eight architecture diagrams, LRU edge cases, rate limiting, base62 precision, exact event-window aggregation, and the crawler deduplication correction. `npm run validate` decodes the entire MP4, checks its chapter count, extracts subtitle cues, validates local composition assets and invokes native HyperFrames lint. It writes a checksum and publication caveats.

The single final master and its lightweight companions are committed as requested deliverables. All scene intermediates, caches, synthesis runtimes and installed dependencies remain ignored. A GitHub release-asset upload was unavailable in this environment, so the final MP4 is distributed through the repository instead; no empty release was left published.

## Attribution

Adapted from Donne Martin, **The System Design Primer**, CC BY 4.0: https://github.com/johnlikescarrot/system-design-primer at `ae9bbd7b02d90b9866215de185217d33f39ab733`. Adaptation includes rewritten explanations, corrections, supplementary material, original diagrams and TypeScript exercises. See `../LICENSE.txt`.

OpenDesign HyperFrames scaffold: https://github.com/nexu-io/open-design, Apache-2.0. See `THIRD_PARTY_NOTICES.md` for exact provenance and changes.
