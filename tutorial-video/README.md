# Designing Systems That Stay Up — a tutorial film

A 1080p, 24 fps, chaptered tutorial film adapted from **The System Design Primer**
(Donne Martin and contributors, CC BY 4.0). It teaches how to design large-scale
systems and prepares you for system design interviews.

The film is produced entirely in **TypeScript**: every frame is drawn with
[`@napi-rs/canvas`](https://github.com/Brooooooklyn/canvas) (Skia) as a pure function of
time, then piped as raw RGBA into FFmpeg (libx264) for encoding. The visual system
follows the [OpenDesign](https://github.com/nexu-io/open-design) HyperFrames house
style: dark "service map" canvas, single warm accent, mono/sans pairing
(Space Grotesk + JetBrains Mono, SIL OFL), persistent animated background,
fade-only scene transitions, captions derived from the script, and title-safe margins.

## Output

| File | What it is |
| --- | --- |
| `dist/tutorial.mp4` | The complete film, 1920×1080, H.264 High, yuv420p, 24 fps, `+faststart` |
| `dist/manifest.json` | Machine-readable chapter list: start, duration, bytes per section |
| `dist/parts/*.mp4` | Per-section render parts (concat inputs; git-ignored) |
| `CHAPTERS.md` | Human-readable chapter guide with mm:ss timestamps |
| `TRANSCRIPT.md` | Full on-screen narration with mm:ss timestamps (generated from caption data) |
| `dist/tutorial.srt` | Matching subtitle track (262 cues) |

The film is silent with rich on-screen narration (captions) so it can be paused and
read at any pace — the same convention the Primer's written guide uses. Every number
in the worked designs is an explicit, stated assumption, not a universal law.

## Contents — 8 sections, 102 scenes, ~37 minutes

1. **Opening** — title, what the film covers, how to use it, trade-offs, the four-step
   interview method (scope → sketch → deepen → scale), back-of-the-envelope estimation,
   the latency ladder, roadmap.
2. **Principles** — performance vs scalability, latency vs throughput, the CAP theorem,
   consistency patterns (weak / eventual / strong), fail-over (active-passive,
   active-active), availability in numbers (nines, sequence vs parallel).
3. **Networking** — DNS, CDNs (push vs pull), load balancers, layer 4 vs layer 7,
   horizontal scaling, reverse proxies, the application layer, microservices,
   service discovery.
4. **Data** — RDBMS and ACID, master-slave and master-master replication, federation,
   sharding, denormalization and SQL tuning, the four NoSQL families, SQL vs NoSQL.
5. **Caching** — where caches live, query-level vs object-level caching, cache-aside,
   write-through, write-behind, refresh-ahead, eviction, invalidation.
6. **Async & comms** — message and task queues, back pressure, HTTP verbs and
   idempotency, TCP vs UDP, RPC, REST.
7. **Playbook & close** — security basics, a repeatable estimation method, the
   45-minute interview clock, the 10-step design playbook, the exercise bank, the
   study guide, credits.
8. **Worked designs** — eight complete designs, each in six scenes (cover, scope and
   estimates, high-level design, two core-component deep dives, scaling table,
   trade-offs and a practice prompt): Pastebin, Twitter timeline and search, web
   crawler, Mint.com, social graph, key-value query cache, Amazon sales rank,
   and scaling to millions of users on AWS.

## Rebuild from source

Requirements: Node 22+, ~2 GB free disk, FFmpeg with libx264 (bundled through
`@ffmpeg-installer/linux-x64`, or set `FFMPEG=/path/to/ffmpeg`).

```bash
cd tutorial-video
npm ci
npm run list            # sections, durations, scene counts
npm run stills          # PNG stills for visual QA (tutorial-video/.stills)
npm run render          # render all sections to dist/parts/ (resumable, ~1x realtime on 2 cores)
npm run concat          # stitch parts into dist/tutorial.mp4 + manifest + CHAPTERS.md
npm run transcript      # regenerate TRANSCRIPT.md from the caption data
npm run srt             # regenerate dist/tutorial.srt
npm run validate        # structural, pacing, coverage and MP4/SRT checks
npm run build           # render + concat + transcript + srt + validate, end to end
```

Useful flags (pass after `--`):

```bash
npx tsx src/render.ts --only sec-01,sec-07      # render selected sections only
npx tsx src/render.ts --force --only sec-03     # re-render a section
npx tsx src/render.ts --all --crf 26            # smaller file, lower quality
npx tsx src/render.ts --all --budget 900        # stop cleanly after ~900s wall clock
npx tsx src/stills.ts --scene sec-02/cdn --at 6,16   # stills of one scene at local times
```

Rendering is deterministic: no `Math.random()`, no wall-clock time inside a scene, no
network access. A scene is a function `draw(ctx, t, duration)`; the renderer adds the
shared chrome (background, header, clock, captions, progress bar) and cross-fades
between scenes.

## Project layout

```
tutorial-video/
├── package.json
├── tsconfig.json
├── assets/fonts/         Space Grotesk + JetBrains Mono (OFL) and their licenses
├── src/
│   ├── lib.ts            palette, fonts, easing, canvas primitives, text helpers
│   ├── chrome.ts         shared frame chrome: background, header, clock, captions, progress
│   ├── kit.ts            scene components: cards, steps, columns, bars, flowRow, callout, table, …
│   ├── types.ts          SceneModel contract + caption helpers
│   ├── caseKit.ts        the six-scene builder reused by every worked design
│   ├── cases.ts          the eight worked-design configurations (all facts from solutions/)
│   ├── sections.ts       section registry
│   ├── sections/         sec00 … sec06 — hand-built scenes per chapter
│   ├── schedule.ts       caption pacing engine: readable hold times and derived scene durations
│   ├── render.ts         CLI: --all / --only / --concat / --list / --budget
│   ├── stills.ts         CLI: PNG stills for QA
│   ├── transcript.ts     emits TRANSCRIPT.md from the caption data
│   ├── srt.ts            emits dist/tutorial.srt from the paced caption schedule
│   └── validate.ts       checks structure, pacing, 58-topic coverage, SRT and the MP4
├── dist/                 render output (tutorial.mp4, tutorial.srt, manifest.json, parts/)
├── CHAPTERS.md           generated chapter guide
└── TRANSCRIPT.md         generated narration transcript
```

## Attribution and license

Adapted from [Donne Martin's System Design Primer](https://github.com/donnemartin/system-design-primer),
copyright 2017, licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
Worked-design facts (assumptions, usage calculations, scaling patterns, trade-offs)
are taken from `solutions/system_design/*/README.md` in this repository. The film
itself is released under the same CC BY 4.0 license.

Space Grotesk and JetBrains Mono are licensed under the SIL Open Font License 1.1
(see `assets/fonts/OFL-*.txt`). The OpenDesign HyperFrames house-style rules were
used as a design reference; this repository does not ship or depend on the
OpenDesign application.
