# Study of every MP4 in this repository

All 35 MP4 files committed in the tree were probed with FFprobe (duration, size,
resolution, frame rate, codecs, audio tracks), read against their producing
sources and README documentation, and compared with the release asset targeted
for redesign. This study grounds the redesign in what exists, what each format
does well, and what the new masterclass must exceed.

## 0. The redesign target (release asset)

| property | value |
| --- | --- |
| URL | `releases/download/system-design-masterclass-v1-8bc64717/system-design-masterclass.mp4` |
| size | **243,451,055 bytes (243.45 MB)** |
| duration | **02:35:44.208 (9,344 s)** |
| video | 1920×1080, H.264, 24 fps sparse/VFR capture, CRF-18-class encode |
| audio | AAC narration (Kokoro neural TTS, 20,328 words) |
| structure | 33 chapters / 203 lessons / 2,514 caption cues |
| producer | `system-design-course/` — TypeScript + OpenDesign HyperFrames runtime + puppeteer capture of `@sparticuz/chromium`, published by the checksum-gated workflow through Git Data API staged blob parts |

Key characteristics to **redesign**: frames were captured *sparsely* (only ~28
frames per lesson plus sentence anchors) and muxed VFR, so motion exists only at
scene boundaries — the film is largely a sequence of held slides. It has no
background soundtrack (narration only). The redesign must deliver motion in
**every second**, a **continuous background soundtrack**, and equal or greater
knowledge density at higher encode quality and larger file size.

## 1. Inventory (all committed MP4s)

### 1.1 Masterclass-lineage files (same name as the target)

| file | duration | size | video | audio | notes |
| --- | --- | --- | --- | --- | --- |
| `system-design-masterclass.mp4` (root) | 03:51 | 2.31 MB | 720p30 h264 | — | early silent card deck |
| `video/readalong/system-design-masterclass.mp4` | 14:05 | 8.70 MB | 720p24 h264 | — | read-along captions, silent |
| `tutorial/system-design-masterclass.mp4` | 01:15 | 0.94 MB | 1080p30 h264 | — | animated card transitions, silent |
| `short-masterclass/system-design-masterclass.mp4` | 13:14 | 21.26 MB | 1080p24 h264 | AAC | caption-led, ambient synthetic bed, 44 scenes, TS SVG→FFmpeg |
| `reasoning-masterclass/deliverables/system-design-masterclass.mp4` | 75:32 | 43.94 MB | 720p **5 fps** h264 | AAC | reasoning-first lessons, offline eSpeak narration |
| `system-design-primer-masterclass.mp4` | 27:58 | 36.29 MB | 720p30 h264 | AAC | narrated primer walkthrough |

### 1.2 Course packages

| file(s) | duration | size | video | audio | notes |
| --- | --- | --- | --- | --- | --- |
| `opendesign-video/out/part-01…06.mp4` | 3:46–6:00 each | 3.5–5.4 MB each | 1080p30 h264 | — | six silent parts built with the OpenDesign TypeScript video workflow |
| `opendesign-video/out/system-design-primer-complete-course.mp4` | 29:14 | 27.51 MB | 1080p30 h264 | — | concatenation of the six parts |
| `video-course/videos/ch01…ch10.mp4` | 1:05–2:07 each | 4.2–6.3 MB each | 1080p30 h264 | — | ten silent motion-graphics chapters |
| `video-course/output/chapters/01…08.mp4` | 6:29–12:49 each | 7.5–15.5 MB each | 1080p24 h264 | AAC | narrated Field Manual chapters with burned-in captions |
| `video-course/output/system-design-field-manual.mp4` | 64:36 | **75.33 MB** | 1080p24 h264 | AAC | largest committed MP4; Piper TTS narration, 73 scenes / 8 modules |
| `course/Designing-for-scale.mp4` | 23:24 | 4.44 MB | 1600×900 1 fps h264 | — | silent self-paced workshop, prompt-per-slide, Swiss template tokens |
| `tutorial/course.mp4` | 163:03 | 34.11 MB | 720p **1 fps** h264 | — | slide-flip lesson plan (frame-per-second export) |
| `video/output/system-design-field-guide.mp4` | 04:39 | 2.06 MB | 720p24 h264 | — | concise visual overview (sharp-based renderer) |
| `system-design-field-guide.mp4` (root) | 06:41 | 5.17 MB | 1080p24 h264 | — | 46 HyperFrames-timed chapters, Pillow fallback renderer |

### 1.3 Totals

- **35 committed MP4s**, ~865 MB combined, spanning 1 fps slides → 30 fps motion
  graphics, 720p → 1080p, silent → AAC-narrated.
- Only 4 have meaningful continuous audio; 10 have no audio track at all.
- Frame rates of 1 fps and 5 fps exist in two long-form films — the anti-pattern
  the redesign explicitly rejects (motion must be present every second).

## 2. What each prior art contributes (and lacks)

| prior work | strengths the redesign keeps | gaps the redesign closes |
| --- | --- | --- |
| `system-design-course/` (release film) | full curriculum coverage, chapter/lesson metadata, verification discipline, Git-Data-API staging + checksum-gated publish workflow | sparse VFR capture, no soundtrack, held slides, narration-only engagement |
| `tutorial-video/` | proven **@napi-rs/canvas → raw RGBA → libx264** pipeline, deterministic timeline (no `Math.random`/`Date.now`), OpenDesign HyperFrames house style (Space Grotesk + JetBrains Mono, deep service-map palette, title-safe margins, fade transitions) | short runtime (6:42), no audio, no HUD/beat sync, limited diagram vocabulary |
| `opendesign-video/` | clean 6-part structure sourced from README + solutions, TypeScript content modules | silent, static camera, 1080p30 but low motion density |
| `video-course/` | narrated Field Manual + separate visual course; chapter files as independent deliverables | narration-dependent pacing, 24 fps held frames between cues |
| `short-masterclass/` | caption-led silent format with ambient bed (proof a music-only bed works), OpenDesign HyperFrames project layout checked in | 13 minutes only |
| `reasoning-masterclass/` | reasoning-first framing, validation reports | 5 fps export (125 ms frame interval), 720p |
| `video/`, `video-src/`, `tutorial/` | HyperFrames motion-source HTML/GSAP compositions as editable source | fallback renderers export slides, not continuous motion |
| `course/` | workshop pacing with pause prompts | 1 fps, 1600×900 |

## 3. Design requirements derived from the study

1. **Motion in every second** — CFR 30 fps; a persistent animated background
   (drifting aurora, parallax grid, particles), HUD progress/ticker, and
   per-scene entrance/diagram animation guarantee non-zero motion in every
   1-second window; a validator samples frame pairs 1 s apart and asserts
   pixel difference above threshold.
2. **Continuous background soundtrack** — a deterministic, synthesized score
   (pads, arpeggios, bass, drums, risers at chapter boundaries) generated by
   TypeScript DSP, muxed at AAC 320 kbps for the entire runtime, with visuals
   pulsing on the shared beat grid.
3. **Knowledge density for *all* system-design interviews** — every core
   building block (load balancing, caching, replication, sharding, consistency,
   CAP/PACELC, queues, CDNs, storage engines, consensus, observability, security,
   networking, microservices, reliability), all classic case studies, OO design,
   estimation math, and a full interview playbook — carried by dense on-screen
   text and animated diagrams so the film works as a silent visual reference.
4. **Highest quality, largest file** — 1920×1080, H.264 High, yuv420p, low-CRF
   encode with animated film grain (anti-banding), AAC 320k; target bitrate far
   above the original's ~210 kbps average so the release asset grows well past
   243.45 MB while remaining visually lossless-ish.
5. **Delivery conventions of this repo** — TypeScript source of truth, OpenDesign
   HyperFrames authoring contract (vendored skills + attribution), MP4
   deliverables committed under a size that Git accepts, and the release asset
   published through Git Data API blob staging + a checksum-gated GitHub Actions
   workflow (the same mechanism that published the original 243.45 MB film).

## 4. Latency/quality reference numbers used by the content

The curriculum reuses the Primer's canonical teaching numbers (orders of
magnitude, labeled as assumptions): memory 100 ns, SSD 100 µs, network within a
region ~0.5–1 ms cross-AZ, cross-continent ~100 ms, and the powers-of-two
estimation drill (86,400 s/day etc.). These are presented as interview
heuristics, not vendor benchmarks — consistent with the honesty policy of the
existing courses.
