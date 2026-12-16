# Render validation

- Full H.264 video + AAC audio decode: **passed** (FFmpeg error-on-failure).
- Canvas: **1280 × 720**, 5 fps, legibility-first slides with staged reveals.
- Chapters: **23**. Scenes: **76**. Narration: **9,506 words**.
- Planned duration: **1h 15m 32s** (4532.200 seconds; container/audio padding can differ slightly).
- MP4 size: **43.94 MB** / 41.90 MiB.
- English subtitle track: **714 cues**, extracted and checked against expected cue count and opening/closing text.
- HyperFrames 0.10.46 composition lint: **0 errors, 2 warnings**. This checks format/assets, not a native OpenDesign daemon render.
- Automated tests: **15 passed**, including rasterization of all 228 scene states and eight architecture diagrams.
- TypeScript typecheck: passed.
- Selected scene previews visually inspected; this is not an exhaustive human audiovisual review.
- SHA-256: `7ecaa3af1224fd8edc79fa3a5de78ab9c5244d1f436431c20dfd24a7b593119c`.

## Publication caveats

Narration is synthetic eSpeak NG. Captions have approximate word-proportional timing, not forced alignment. The master is a slide-led educational export, not a live-action/studio-voice production. No claim is made that it is the most comprehensive video ever produced or guarantees every system-design interview. The source coverage boundaries are in [COVERAGE.md](COVERAGE.md).
