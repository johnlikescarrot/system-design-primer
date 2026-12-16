# The System Design Primer — Comprehensive Tutorial Video

A **10-chapter, 73-scene, 1920×1080 Full HD (24 fps)** narrated tutorial video covering the entire contents of `johnlikescarrot/system-design-primer`, engineered in **TypeScript** using **[OpenDesign](https://github.com/nexu-io/open-design)**'s **HyperFrames + GSAP** video composition engine (`hyperframes`, `gsap`, `@ffmpeg-installer/ffmpeg`).

## OpenDesign Integration

OpenDesign (`nexu-io/open-design`, Apache-2.0) is a local-first AI design workspace whose monorepo is not published directly as an npm library and requires Node ~24 + pnpm 10.33 to run its desktop/daemon suite. Its underlying video authoring and export contract is **HyperFrames** (`apps/daemon/src/media/hyperframes-scaffold.ts`, `hyperframes-runtime.ts`, and `packages/contracts/src/runtime/motion-source-player.ts`).

This TypeScript pipeline compiles every chapter directly into OpenDesign's native editable `motion-source/<chapter-slug>/` format:

- `video/DESIGN.md` — Visual identity contract (`Newsreader` + `IBM Plex Sans` + `IBM Plex Mono`, slate-obsidian `#0B111B`, parchment `#F0EBD8`, architectural brass `#E8A435`, semantic sage/terracotta/slate accents).
- `motion-source/<slug>/hyperframes.json` — OpenDesign HyperFrames project schema.
- `motion-source/<slug>/meta.json` — Chapter metadata.
- `motion-source/<slug>/index.html` — `<meta name="od-motion-output" content="video">`, `data-composition-id="main"`, GSAP single-clock timeline (`timeScale === 1`, `duration === data-duration`, `repeat === 0`, `delay === 0`), layout-before-animation flex regions, vector SVG architecture schematics, and synced narration captions.
- Local offline assets (copied at compile time): `gsap.min.js`, `@fontsource` `.woff2` fonts, and `narration.mp3`.

Any `motion-source/<slug>/` directory can be opened directly in **OpenDesign Studio** or previewed via `npx hyperframes preview motion-source/ch01-foundations`.

## Complete Syllabus (10 Chapters · 73 Scenes)

| Ch | Slug | Scenes | Topics Covered |
|---:|---|---:|---|
| 01 | `ch01-foundations` | 7 | Hero, Study Guide & Anki decks (56 cards), 4-Step Interview Framework, Performance vs Scalability, Latency vs Throughput, CAP Theorem, Consistency Patterns, Availability & Nines |
| 02 | `ch02-networking-edge` | 7 | DNS, Push vs Pull CDN, Load Balancers (L4/L7/HA), Vertical vs Horizontal Scaling, Reverse Proxy, Application Layer, Microservices & Service Discovery |
| 03 | `ch03-databases` | 8 | RDBMS & ACID, Master-Slave & Master-Master Replication, Federation & Sharding, Denormalization & SQL Tuning, NoSQL & BASE, 4 NoSQL Models, SQL vs NoSQL |
| 04 | `ch04-cache-async-proto` | 8 | 5 Cache Tiers, Query vs Object Cache, Cache-Aside / Write-Through / Write-Behind / Refresh-Ahead, Queues & Back Pressure, HTTP / TCP / UDP, RPC vs REST, Security & Bonus (Consistent Hashing, MapReduce, Scatter-Gather) |
| 05 | `ch05-numbers-aws` | 8 | Powers of Two & QPS Shortcuts, All 15 Latency Numbers, AWS Case Study (Stages 0 through `Users+++++`), Iterative Scaling Loop |
| 06 | `ch06-pastebin-twitter` | 7 | Pastebin.com / Bit.ly (math, schema, MD5+Base62, MapReduce, scaled) & Twitter Timeline & Search (fanout, Redis 17B list, MGET, Lucene, celebrity hybrid) |
| 07 | `ch07-crawler-mint` | 7 | Web Crawler (72 PB math, core loop, MapReduce dedup, Jaccard/cosine, scaled) & Mint.com (write-heavy math, SQL, 12 MB categorizer, budget template, scaled) |
| 08 | `ch08-graph-cache-rank` | 7 | Social Graph (5B edges, distributed BFS, 7 optimizations), Query Cache (LRU + 3 cluster topologies), Amazon Sales Rank (2-step MapReduce sort, scaled) |
| 09 | `ch09-ood-solutions` | 7 | All 6 OOD Solutions: Hash Map, LRU Cache, Call Center, Deck of Cards (Blackjack), Parking Lot, Online Chat (+ Circular Array) |
| 10 | `ch10-mastery-blueprint` | 7 | All 23 Additional Interview Questions, 17 Foundational Systems, 23 Company Architectures, 40 Engineering Blogs, Master 8-Point Checklist |

## Outputs

- `video/output/system-design-primer-complete.mp4` — Complete master video with embedded MP4 chapter markers and English `mov_text` subtitle track (`+faststart`).
- `video/output/system-design-primer-complete.srt` — Full SubRip subtitle file.
- `video/output/chapters/ch01-foundations.mp4` … `ch10-mastery-blueprint.mp4` — Individual chapter MP4s (plus `.srt` files).
- `video/output/manifest.json` — Exact durations, chapter offsets, and MP4 sizes sorted largest to smallest.

## Rebuilding Locally

```bash
cd video
npm install
npm run typecheck
npm run check:scripts
npm run compile
npm run lint:compositions
npm run render       # renders all 10 chapters via HyperFrames CLI + headless Chromium + ffmpeg
npm run assemble     # concatenates chapters + chapter markers + subtitles into master MP4
```

## License

Tutorial content is adapted from *The System Design Primer* (Copyright 2017 Donne Martin, **CC BY 4.0**).
