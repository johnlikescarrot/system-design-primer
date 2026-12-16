# The System Design Primer — Video Course

A complete, visual tutorial covering **how to design any large-scale system** and
**how to prepare for every system design interview**, produced from this repository's
content (the open-source System Design Primer).

Every chapter is a standalone **MP4** (1920×1080 · 30 fps · H.264), rendered from a
typed TypeScript scene model through [HyperFrames](https://github.com/heygen-com/hyperframes)
— the HTML + CSS + GSAP video framework integrated with
[OpenDesign](https://github.com/nexu-io/open-design) — using headless Chrome + FFmpeg.

## Chapters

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

## How it's built

```
video-course/
├── src/
│   ├── types.ts        # Scene type system (title, bullets, cards, diagram, code, …)
│   ├── theme.ts        # Design tokens + global stylesheet
│   ├── render.ts       # Scene → HTML compiler + GSAP timeline generator
│   ├── build.ts        # Chapter module → HyperFrames composition project
│   └── chapters/       # ch01.ts … ch10.ts — the typed content of every scene
├── compositions/       # Generated HyperFrames projects (index.html + assets)
├── videos/             # Rendered MP4 deliverables
├── vendor/             # gsap.min.js + Inter / JetBrains Mono woff2 (offline assets)
└── render-all.sh       # Renders every chapter to MP4
```

The pipeline is dependency-free TypeScript (Node ≥ 22 type stripping):

```bash
# 1. compile a chapter into a HyperFrames composition
node --experimental-strip-types src/build.ts ch08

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

## Source

All content is derived from the System Design Primer in this repository —
see the [index of system design topics](../README.md#index-of-system-design-topics),
the [study guide](../README.md#study-guide), the
[4-step interview approach](../README.md#how-to-approach-a-system-design-interview-question),
and the worked solutions under [`solutions/`](../solutions).
