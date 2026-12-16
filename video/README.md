# System Design: A Reasoning-First Masterclass

A chaptered video adaptation of the System Design Primer, with original commentary, architecture diagrams, interview drills, captions and editable TypeScript production sources.

## Scope and honesty

This course teaches a reusable decision process, not a guarantee of passing every interview or designing every possible system. The repository contains historical examples and incomplete code; these are teaching material, not production-ready implementations. Corrections and modern extensions are explicitly identified in the course.

The coverage report inventories the entire checked-in source repository at the base commit. English lessons consolidate translated duplicates. External links are a further-reading bibliography, not a claim that every linked website, book, or video was read. Original diagrams and binary authoring files are inventoried; the course redraws explanatory diagrams rather than claiming exhaustive reproduction of every artifact.

## Production

- TypeScript is the production source of truth.
- OpenDesign integration targets its documented **HyperFrames HTML motion-source format**, derived from the actual OpenDesign scaffold. A locally renderable HTML composition is generated alongside the MP4.
- OpenDesign's desktop/daemon is not installed in this sandbox. The offline exporter renders the same SVG scene assets to H.264/AAC with FFmpeg; it does not claim a daemon export happened.
- Offline eSpeak NG provides clearly synthetic English narration. Replace WAV files with human/studio narration and rerun for a polished voice edition. No external voice service, identity imitation or API credentials are required.
- Generated media and dependencies are excluded from Git. Reproducible sources, scripts, tests, coverage and attribution are tracked.

Build instructions, measured runtime and artifact validation are added with the completed render.

## Attribution

Adapted from Donne Martin, **The System Design Primer**, CC BY 4.0: https://github.com/johnlikescarrot/system-design-primer at `ae9bbd7b02d90b9866215de185217d33f39ab733`. Adaptation includes rewritten explanations, corrections, supplementary material, original diagrams and TypeScript exercises. See `../LICENSE.txt`.

OpenDesign HyperFrames scaffold: https://github.com/nexu-io/open-design, Apache-2.0. See `THIRD_PARTY_NOTICES.md` for exact provenance and changes.
