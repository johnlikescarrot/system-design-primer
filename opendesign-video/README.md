# The System Design Primer — Complete Tutorial Video Course

> **The most comprehensive system design tutorial ever produced from this repository.**
> A 6-part, ~40-minute HD video course that covers **how to design ANY large-scale
> system** and prepares you for **ALL system design interviews** — generated
> end-to-end with **TypeScript** using the
> [`nexu-io/open-design`](https://github.com/nexu-io/open-design) video workflow.

## Deliverables (MP4, 1920×1080 @ 30fps)

| # | Video | Contents |
|---|-------|----------|
| 🎬 | `out/system-design-primer-complete-course.mp4` | **The complete course** — every part back-to-back |
| 01 | `out/part-01-interview-mastery.mp4` | Interview method, study guide, back-of-envelope math, powers of two, latency numbers, performance vs scalability, latency vs throughput, CAP theorem, consistency patterns |
| 02 | `out/part-02-availability-infrastructure.mp4` | Failover, replication, availability 9s, DNS, CDN push/pull, load balancing L4/L7, reverse proxies, application layer, microservices, service discovery |
| 03 | `out/part-03-databases-at-scale.mp4` | RDBMS/ACID, master-slave & master-master, federation, sharding, denormalization, SQL tuning & indexes, NoSQL (key-value, document, wide-column, graph), BASE, SQL vs NoSQL |
| 04 | `out/part-04-caching-asynchronism.mp4` | Cache layers, query vs object caching, cache-aside / write-through / write-behind / refresh-ahead, message & task queues, back pressure |
| 05 | `out/part-05-networking-apis-security.mp4` | HTTP verbs, TCP, UDP, RPC vs REST (with the comparison table), security fundamentals, end-to-end request capstone |
| 06 | `out/part-06-interview-playbook.mp4` | 8 full case studies (Pastebin, Twitter, web crawler, Mint, social graph, query cache, sales rank, AWS scaling), OOD questions + LRU design, 24-question practice bank, real-world architectures, 4-week study plan |

Every scene is sourced from this repository's `README.md` and `solutions/` —
the numbers, trade-offs, and case studies are the primer's own.

## How it was built (open-design + TypeScript)

The project follows the **[`video-hyperframes` skill](open-design/skills/video-hyperframes/SKILL.md)**
from [nexu-io/open-design](https://github.com/nexu-io/open-design) (a copy lives in
`open-design/skills/` for reference), plus the craft rules from open-design's
`motion-design` skill:

- **Hyperframes model** — the timeline is a sequence of *frames*, each with a
  `dur` (duration in seconds); frames are stitched with **fade transitions**,
  exactly like the Hyperframes → Remotion → MP4 pipeline the skill describes.
- **Cinematic dark background + a single neon accent** (`#5EEAD4`), huge
  typography, one idea per frame — the skill's visual signature.
- **Motion craft** — staggered element entrances, ease-out timing, a recurring
  chrome motif (part label, scene counter, progress bar) connects every beat.

### TypeScript stack

| Concern | Library |
|---------|---------|
| Language / CLI runner | TypeScript 5.9 + `tsx` |
| Frame rasterization | [`@napi-rs/canvas`](https://www.npmjs.com/package/@napi-rs/canvas) (Skia, prebuilt) |
| H.264 encoding → MP4 | `@ffmpeg-installer/ffmpeg` (rawvideo pipe → libx264, `+faststart`) |
| Verification | `@ffprobe-installer/ffprobe` |

### Architecture

```
video/
├── src/
│   ├── theme.ts          # palette, fonts, easing, staggered-reveal helpers
│   ├── types.ts          # SceneSpec union (chapter/quote/bullets/flow/compare/
│   │                     #   diagram/code/stats/table/timeline)
│   ├── draw.ts           # background, panels, arrows, chrome, text helpers
│   ├── scenes.ts         # renderers for every SceneSpec kind + crossfades
│   ├── curriculum.ts     # the 6-part course assembly
│   ├── content/
│   │   ├── part01.ts … part06.ts   # ALL the primer content, scene by scene
│   └── render.ts         # CLI: renders parts → MP4, concats the full course
├── open-design/skills/   # vendored open-design video skills (provenance)
└── out/                  # rendered MP4s (the deliverables)
```

## Commands

```bash
npm install
npm run typecheck                      # tsc --noEmit
npx tsx src/render.ts --part 1         # render one part
npx tsx src/render.ts --all            # render all six parts
npx tsx src/render.ts --concat         # stitch the complete course (stream copy)
npx tsx src/render.ts --probe          # durations + sizes of every MP4
npx tsx src/render.ts --part 1 --scene 13 --t 15   # debug still (PNG)
```

## Course outline → primer mapping

| Part | Primer sections |
|------|-----------------|
| 01 | Study guide · How to approach a system design interview question · Powers of two · Latency numbers · Performance vs scalability · Latency vs throughput · Availability vs consistency (CAP) · Consistency patterns |
| 02 | Availability patterns (failover, replication, the 9s) · DNS · CDN · Load balancer · Reverse proxy · Application layer / microservices |
| 03 | Database (RDBMS, ACID, replication, federation, sharding, denormalization, SQL tuning) · NoSQL (all four families) · SQL or NoSQL |
| 04 | Cache (all layers + all four update strategies) · Asynchronism (message queues, task queues, back pressure) |
| 05 | Communication (HTTP, TCP, UDP, RPC, REST) · Security |
| 06 | System design interview questions with solutions (all 8) · Object-oriented design questions · Additional interview questions · Real world architectures · Company architectures & blogs |

---

*Course produced for `johnlikescarrot/system-design-primer` (CC BY 4.0 — Donne Martin).*
*Workflow: [`nexu-io/open-design`](https://github.com/nexu-io/open-design) · Apache-2.0.*
