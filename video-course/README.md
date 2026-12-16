# Video courses

Two independent video courses built from this repository's content:

1. **[Field Manual](#system-design--field-manual-narrated)** — a narrated, captioned course with Piper TTS and burned-in subtitles.
2. **[Visual course](#the-system-design-primer--video-course-visual)** — ten silent 10-chapter motion-graphics walkthroughs driven by on-screen text and animated diagrams.

---

## System Design / Field Manual

An independent, English-language, 1920×1080 MP4 course based on [The System Design Primer](https://github.com/johnlikescarrot/system-design-primer), authored in TypeScript through the [nexu-io/open-design](https://github.com/nexu-io/open-design) HyperFrames/GSAP workflow. The final deliverable is a narrated H.264/AAC MP4 with burned-in English captions, an optional embedded English subtitle track, and eight chapter markers. It is not a recording of a live interview and does not claim to represent any company’s current architecture.

### Output

| File | Contents |
| --- | --- |
| `output/system-design-field-manual.mp4` | Complete course, 73 scenes across eight modules |
| `output/chapters/*.mp4` | Independently playable chapter MP4s, with English subtitles |
| `output/captions.srt` / `output/captions.vtt` | English subtitles for the full course |
| `output/transcript.md` | Full narration and per-scene source references |
| `output/source-index.md` / `output/source-inventory.json` | Preserved links, headings and file inventory from the primer |
| `output/chapters.txt` / `output/chapters.json` | Human-readable and machine-readable chapter markers |
| `output/scenes.csv` | Per-scene start/end times and module IDs |
| `output/manifest.json` | Exact file sizes, SHA-256 hashes, probe data and descending chapter sizes |

### Curriculum

1. **01 / The field manual & interview method**: orientation, requirements, back-of-envelope estimation, core components and the scaling loop.
2. **02 / Availability & infrastructure**: performance, latency/throughput, CAP, consistency, availability, DNS, CDN, load balancing, reverse proxies and application tiers.
3. **03 / Data, caching & asynchronous work**: SQL/ACID, replication, federation/sharding, SQL tuning, NoSQL, caches and queues.
4. **04 / Protocols, security & reliability**: TCP/UDP, HTTP, RPC/REST, security, observability and data integrity.
5. **05 / Worked systems I**: Pastebin/Bitly, Twitter timelines and search, a web crawler and Mint.
6. **06 / Worked systems II**: social graph shortest paths, a key-value query cache, Amazon sales rank and iterative scaling on AWS.
7. **07 / Object-oriented interview design**: the method plus call center, deck of cards/blackjack, hash map, LRU cache, online chat, parking lot and a circular-array extension.
8. **08 / Interview drills & field references**: communication, modern prompts, distributed patterns, object storage, key-value stores, recommendations, trends, search, social systems, exchanges, company architectures, real-world architectures, historical latency numbers and a study plan.

The source README, worked solutions, notebooks, image diagrams, translations and flash-card metadata were studied. The English source is authoritative; the video is an independent adaptation. It includes all eight worked system-design exercises and all six completed object-oriented notebooks. The circular-array exercise is identified as an extension because the source only provides a contribution stub. The final course is 8,775 narration words across 73 scenes; narration synthesis produced 64.6 minutes (exact timings are in `output/chapters.json`).

### Reproduce locally

Requires Node 22.12+ and Python 3.10+ with `venv`. The tested configuration is Linux x64. Chromium, FFmpeg/FFprobe and the voice model are installed via npm; Piper is installed via pip. The model is not committed to Git.

```bash
cd video-course
npm ci
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
npm run assets
npm run audio
npm run build
npm test
npm run lint
npm run render
npm run package
npm run preview
```

`npm run preview` binds to `0.0.0.0:4173` (override `PORT`). The preview supports MP4 range requests and chapter seeking. `npm run audio` caches completed scenes; `npm run render` caches screenshot frames by composition hash. `FFMPEG_PATH`, `FFPROBE_PATH`, `CHROME_PATH`, `PYTHON`, `PIPER_MODEL` and `AUDIO_WORKERS` can override defaults. `npm run build` writes a standalone HyperFrames project under `.work/`; `npm run render` captures the authored GSAP timelines through Chromium and assembles the output through FFmpeg. Generated compositions, audio, fonts and frames stay in `.work/` and are not committed; the final output is intentionally tracked when it fits GitHub’s normal 100 MB file limit.

### Credits and licensing

- [The System Design Primer](https://github.com/johnlikescarrot/system-design-primer), originally by **Donne Martin**, copyright 2017; [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). This course is an independent adaptation: original diagrams were studied, material was reorganized and expanded into a narrated TypeScript course, and the visual design is original. Source paths/anchors are shown in each scene and the transcript. The repository’s `LICENSE.txt` contains the applicable license.
- [nexu-io/open-design](https://github.com/nexu-io/open-design) and [HyperFrames](https://github.com/heygen-com/hyperframes): Apache-2.0; GSAP: GreenSock standard no-charge license; fonts: SIL Open Font License 1.1.
- Piper Joe medium narration: CC0-1.0, OHF Voice dataset, via `vowel-lab-voices-float`; see `voice/README.md`. Piper Python runtime: GPL-3.0-or-later; it is an external build dependency, not bundled with the MP4.

The video’s MP4 is the deliverable, not a substitute for practicing live; no course can guarantee interview outcomes. Numerical latency examples are historical and are explicitly framed as relative orders of magnitude, not current hardware benchmarks.

---

## The System Design Primer — Video Course

A complete, visual tutorial covering **how to design any large-scale system** and
**how to prepare for every system design interview**, produced from this repository's
content (the open-source System Design Primer).

Every chapter is a standalone **MP4** (1920×1080 · 30 fps · H.264), rendered from a
typed TypeScript scene model through [HyperFrames](https://github.com/heygen-com/hyperframes)
— the HTML + CSS + GSAP video framework integrated with
[OpenDesign](https://github.com/nexu-io/open-design) — using headless Chrome + FFmpeg.

### Chapters

| # | Video | Duration | Covers |
|---|-------|----------|--------|
| 01 | [Orientation](videos/ch01-orientation.mp4) | 1:05 | The interview, the primer's three goals, the 4-step method, study guide |
| 02 | [Core Concepts](videos/ch02-core-concepts.mp4) | 1:35 | Performance vs scalability, latency vs throughput, CAP theorem, consistency patterns, availability in numbers |
| 03 | [Scaling & Load Balancing](videos/ch03-scaling-load-balancing.mp4) | 1:25 | Scale up vs out, load balancers, active-passive/active-active, L4 vs L7, reverse proxies, sessions |
| 04 | [Databases](videos/ch04-databases.mp4) | 1:23 | Replication, federation, sharding, denormalization, NoSQL families, SQL vs NoSQL |
| 05 | [Caching](videos/ch05-caching.mp4) | 1:23 | Cache layers, cache-aside, write-through/behind, refresh-ahead, invalidation, Redis vs Memcached |
| 06 | [Async Messaging](videos/ch06-asynchronous-messaging.mp4) | 1:21 | Message vs task queues, back pressure, microservices, service discovery |
| 07 | [Networking & Web Layer](videos/ch07-networking-web-layer.mp4) | 1:35 | DNS, push/pull CDNs, TCP vs UDP, HTTPS, REST vs RPC, edge stack, security |
| 08 | [Worked Example: URL Shortener](videos/ch08-url-shortener.mp4) | 2:07 | Pastebin/Bit.ly end-to-end: usage math, MD5 + Base62, schema, analytics, the scale step |
| 09 | [Worked Examples: Timeline & Crawler](videos/ch09-timeline-and-crawler.mp4) | 1:41 | Twitter fan-out (celebrity problem), inverted-index search, web crawler frontier loop |
| 10 | [Interview Day Playbook](videos/ch10-interview-playbook.mp4) | 1:20 | Question bank, latency numbers, powers of two, the interview checklist |

Total runtime: **≈ 15 minutes** across 10 chapters.

> The videos are silent by design — all narration is on-screen text and animated
> diagrams, so they can be watched anywhere without audio.

### How it's built

```
video-course/
├── src/
│   ├── types.ts            # Scene type system (title, bullets, cards, diagram, code, …)
│   ├── theme.ts            # Design tokens + global stylesheet
│   ├── render-visual.ts    # Scene → HTML compiler + GSAP timeline generator
│   ├── build-visual.ts     # Chapter module → HyperFrames composition project
│   ├── chapters/           # ch01.ts … ch10.ts — the typed content of every scene
│   ├── build.ts / render.ts / course/   # Field Manual course engine (see above)
├── compositions/           # Generated HyperFrames projects (index.html + assets)
├── videos/                 # Rendered MP4 deliverables
├── vendor/                 # gsap.min.js + Inter / JetBrains Mono woff2 (offline assets)
└── render-all.sh           # Renders every chapter to MP4
```

The pipeline is dependency-free TypeScript (Node ≥ 22 type stripping):

```bash
# 1. compile a chapter into a HyperFrames composition
node --experimental-strip-types src/build-visual.ts ch08

# 2. lint it (static checks) — optional deeper checks: hyperframes check
hyperframes lint compositions/ch08

# 3. render to MP4 (needs Chrome + FFmpeg on PATH / HYPERFRAMES_BROWSER_PATH)
hyperframes render compositions/ch08 -o videos/ch08-url-shortener.mp4 --quality draft

# or render everything
./render-all.sh
```

Each composition is a single HTML file: stacked full-screen scenes, a paused GSAP
timeline (`window.__timelines.main`) with staggered entrances, push/fade/cover
transitions between scenes, ambient background motion, and a chapter HUD with a
progress bar. Renders are deterministic — same input, same frames, same MP4.

### Source

All content is derived from the System Design Primer in this repository —
see the [index of system design topics](../README.md#index-of-system-design-topics),
the [study guide](../README.md#study-guide), the
[4-step interview approach](../README.md#how-to-approach-a-system-design-interview-question),
and the worked solutions under [`solutions/`](../solutions).
