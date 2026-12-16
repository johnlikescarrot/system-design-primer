# The System Design Primer · Masterclass

A complete, **fully narrated** video course on large-scale system design, built in
TypeScript from [donnemartin/system-design-primer](https://github.com/donnemartin/system-design-primer).

- **14 parts · 119 scenes · ~11,000 words of narration · 79.6 minutes of video**
- 1080p30 MP4 (H.264 High + AAC), one file per part in `output/`
- Narration synthesized **locally in TypeScript** with Kokoro-82M (no API keys, no cloud TTS)
- Frames rendered in TypeScript with `@napi-rs/canvas` + GSAP easings and piped straight
  into FFmpeg — no browser, no headless Chrome, no intermediate image files
- Design and motion principles follow [nexu-io/open-design](https://github.com/nexu-io/open-design)
  (palette-first, one accent hue, 3+ layers of motion, per-element entrances, varied eases)

## Course at a glance

| # | Part | Focus |
|---|------|-------|
| 01 | Foundations & the Interview Method | trade-offs, scale vs performance, 4-step interview script, back-of-the-envelope math |
| 02 | Scalability, Latency & Performance | vertical vs horizontal, statelessness, bottlenecks, tail latency, capacity planning |
| 03 | Availability, Consistency & CAP | CAP, CP vs AP, consistency patterns, fail-over, the nines |
| 04 | DNS, CDNs, Load Balancers & the Edge | DNS routing, push vs pull CDN, L4 vs L7, reverse proxy |
| 05 | Application Layer & Microservices | tier separation, microservices, service discovery, API gateway, observability |
| 06 | Databases: RDBMS, NoSQL & Scaling Data | ACID, replication, federation, sharding, denormalization, SQL tuning, NoSQL families |
| 07 | Caching | client/CDN/web/app/DB caches, query vs object, cache-aside/write-through/write-behind/refresh-ahead, TTL & eviction |
| 08 | Asynchronism | message queues, task queues, back pressure, exponential backoff, streams vs work queues |
| 09 | Communication | HTTP, TCP vs UDP, RPC, REST, RPC vs REST, API evolution |
| 10 | Security | encryption in transit/at rest, XSS, SQL injection, least privilege, abuse & DoS |
| 11 | Appendix: Latency Numbers & Estimation | the latency ladder, powers of two, a worked QPS/storage estimate |
| 12 | Worked Designs I | Pastebin, Twitter, web crawler, Mint — full capacity math per design |
| 13 | Worked Designs II | social graph, query cache, sales rank, scaling a web app on AWS |
| 14 | Object-Oriented Design & Study Guide | OOD method, six classic problems, LRU deep dive, flash-card drill, study plan |

Every part opens with a chapter card and closes with a recap; each lesson scene has a
title, a deck, a visual (cards, compare, arch, flow, table, bars, formula, steps, graph,
split, stats, code) and narrated captions synced to the voiceover.

## Quick start

```bash
cd masterclass
npm install                 # @napi-rs/canvas, onnxruntime-node, phonemizer, gsap, fonts, ffmpeg
npm run setup:assets        # fetch Kokoro-82M q8 model + 28 voice packs into .cache/kokoro (~103 MB)

npm run tts     -- --part 1 # synthesize part 1 narration → output/audio/part01.{wav,json}
npm run render  -- --part 1 # render part 1 → output/part01-foundations-and-interview-method.mp4
npm run docs                # build docs/course-outline.md, transcript.md, study-guide.md
npm run verify              # check content, audio manifests, videos, docs
npm run build               # everything, resumable: assets → tts → render → docs → verify
```

`npm run build` skips stages that are already on disk, so it is safe to re-run after a
crash or a content edit. Pass `--parts 1,2,3` to limit the work.

## How it works

```
src/content/partNN.ts   typed lesson content (narration + visual spec per scene)
        │
        ├── src/tts/synthesize.ts ──► output/audio/partNN.wav  (+ .json timing manifest)
        │        └── src/tts/kokoro.ts: phonemizer (espeak-ng WASM) → Kokoro vocab
        │            → onnxruntime-node → 24 kHz Float32 PCM → WAV
        │
        └── src/render/render.ts  ──► output/partNN-*.mp4
                 └── src/render/scene.ts + visuals.ts + chrome.ts + draw.ts
                     renderSceneAt(ctx, scene, t) is a pure function of time;
                     raw RGBA frames stream into ffmpeg (libx264 + AAC, faststart)
```

### Design system

| Token | Value | Use |
|-------|-------|-----|
| background | `#0E1116` | deep slate, subtle grid + drift highlights |
| panel | `#151A22` / `#1B222D` | cards, tables, diagrams |
| text / muted | `#F3F0EA` / `#A7B1BF` | warm off-white, cool grey |
| accent | amber `#F5A524` | one accent hue for emphasis and rules |
| support | ice `#8FB8FF`, mint `#5EE0B5`, rose `#F47C7C`, violet `#B79CFF` | diagram tones only |

Type: **Fraunces** (display serif), **Space Grotesk** (body), **JetBrains Mono**
(labels, formulas, code) — a serif + sans pairing, never two sans faces.

Motion: every scene animates in on sentence marks (the narration's start times) with
varied GSAP eases (`power3.out`, `expo.out`, `back.out`), crossfades between scenes at
0.45 s, and a persistent chrome layer (brand bar, chapter/part label, progress bar,
sentence captions). Rendering is deterministic: `renderSceneAt(ctx, input, t)` depends
only on `t`, so any frame can be re-rendered in isolation.

### Audio pipeline

- **Engine**: pure TypeScript port of the Kokoro inference contract (`src/tts/kokoro.ts`):
  `phonemizer` (espeak-ng compiled to WASM) → Kokoro base vocabulary → token ids →
  quantized ONNX graph via `onnxruntime-node` → Float32 PCM at 24 kHz.
- **Voice**: `af_heart` (default), speed `0.95`; 16 voices are typed in `kokoro.ts`.
- **Timing**: per-sentence WAVs are cached under `.cache/tts/<sha1>.wav`, then joined with
  0.45 s lead-in, 0.3 s sentence gap and 1.0 s tail hold. The timing manifest drives
  both caption display and the reveal marks for visual elements.
- Measured throughput: **RTF ≈ 0.54** on 2 CPU threads (≈2× faster than real time).

### Video pipeline

- 1920×1080 @ 30 fps, `libx264 -preset veryfast -crf 36 -profile:v high -level 4.1`,
  `-pix_fmt yuv420p -movflags +faststart`, `aac -b:a 160k -ar 24000 -ac 1`.
- Frames are generated on demand and piped as raw RGBA to FFmpeg stdin: no temp PNGs,
  no browser, 55–60 fps render speed on 2 cores (cached backdrop + 3-frame pipeline).
- `npm run render -- --part N --from 0 --to 30 --out output/qa/clip.mp4` renders a QA
  clip of any range.
- `npx tsx src/render/preview.ts --part N [--scene I]` writes static preview PNGs to
  `.cache/preview/` for design review without rendering video.

## Repository layout

```
masterclass/
├── src/
│   ├── content/        # part01.ts … part14.ts + types.ts + index.ts (loader)
│   ├── tts/            # kokoro.ts, kokoro-vocab.ts, wav.ts, synthesize.ts,
│   │                   # fetch-assets.ts, test-engine.ts
│   └── render/         # theme.ts, draw.ts, chrome.ts, visuals.ts, scene.ts,
│                       # preview.ts, render.ts, docs.ts, verify.ts, build-all.ts
├── docs/               # generated: course-outline.md, transcript.md, study-guide.md
├── output/             # generated: partNN-*.mp4, audio/partNN.{wav,json}, BUILD.md
├── design/DESIGN.md    # palette, type scale, motion rules, layout grid
├── package.json        # scripts: setup:assets, typecheck, tts, render, docs, verify, build
└── tsconfig.json
```

`node_modules/`, `.cache/` and `output/` are git-ignored — only content and source are
committed, plus the finished MP4s referenced in the top-level README.

## Output

All 14 narrated parts are committed under **`videos/`** (1080p30 H.264 + AAC,
H.264 High profile, `+faststart`):

| File | Length | Size |
|------|--------|------|
| `videos/part01-foundations-and-interview-method.mp4` | 7:38 | 8.2 MB |
| `videos/part02-scalability-latency-and-performance.mp4` | 6:18 | 6.9 MB |
| `videos/part03-availability-consistency-and-cap.mp4` | 7:22 | 7.8 MB |
| `videos/part04-dns-cdns-load-balancers-and-edge.mp4` | 7:20 | 7.6 MB |
| `videos/part05-application-layer-and-microservices.mp4` | 4:46 | 4.9 MB |
| `videos/part06-databases-rdbms-nosql-and-scaling-data.mp4` | 8:18 | 8.9 MB |
| `videos/part07-caching.mp4` | 6:08 | 6.2 MB |
| `videos/part08-asynchronism.mp4` | 5:34 | 5.6 MB |
| `videos/part09-communication.mp4` | 5:57 | 6.1 MB |
| `videos/part10-security.mp4` | 5:17 | 5.5 MB |
| `videos/part11-appendix-latency-numbers-and-estimation.mp4` | 3:58 | 4.1 MB |
| `videos/part12-worked-designs-i.mp4` | 4:43 | 5.1 MB |
| `videos/part13-worked-designs-ii.mp4` | 5:08 | 5.5 MB |
| `videos/part14-object-oriented-design-and-study-guide.mp4` | 7:05 | 7.4 MB |

**Total: 79.6 minutes, 85.8 MB.** Fresh renders land in `output/` (git-ignored);
`npm run build` regenerates them and `output/BUILD.md` lists sizes and durations.
Default encode: `-preset veryfast -crf 36 -c:a aac -b:a 48k -ar 24000 -ac 1`
(`--crf` / `--preset` override; crf 28 doubles the bitrate for ~10% more text
sharpness).

## Extending the course

1. Add a scene object to the right `src/content/partNN.ts` — `id`, `chapter`, `title`,
   `deck`, `narration[]`, and a `visual` (see `src/content/types.ts` for all 14 visual
   kinds: `hero`, `bullets`, `compare`, `cards`, `flow`, `arch`, `table`, `stats`,
   `code`, `formula`, `bars`, `graph`, `steps`, `split`).
2. `npx tsx src/render/preview.ts --part N --scene I` to check the layout.
3. `npm run tts -- --part N && npm run render -- --part N`.

Visual reveal timing is automatic: bullet *i* appears at the start of narration
sentence *i*, and late marks are clamped so nothing is cut off before the scene ends.

## Provenance & licenses

- Course content adapted from **The System Design Primer** by Donne Martin (CC BY 4.0).
- Narration: **Kokoro-82M** (hexgrad, Apache-2.0) q8 ONNX weights distributed via the
  `kokoro-q8-shards` npm package; voice packs from `kokoro-js` (Apache-2.0).
  Models are downloaded by `npm run setup:assets`, never committed.
- Phonemization: `phonemizer` (espeak-ng, GPL-3.0 WASM build, used as a library at runtime).
- Fonts: Fraunces, Space Grotesk, JetBrains Mono (SIL Open Font License 1.1).
- Design/motion guidance adapted from **nexu-io/open-design** (Apache-2.0).
- Rendering: `@napi-rs/canvas`, `gsap`, `onnxruntime-node`, `@ffmpeg-installer/ffmpeg`.
