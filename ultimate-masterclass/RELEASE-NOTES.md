# System Design — The Ultimate Masterclass (v2)

The most comprehensive, highest-quality system design film ever produced from
this repository — a ground-up rebuild of `system-design-masterclass.mp4`.

## The film

- **8 acts · 17 reels · 104 scenes · ~33 minutes · 1920×1080 @ 30fps**
- **H.264 (CRF 20) + AAC 320kbps** — ~1.2 GB, ~5× the previous release asset
- **Animation in every second** (verified: `src/motion.ts` proves every
  consecutive second of every reel differs): aurora background, particles,
  scrolling grid, music-synced EQ rails, film grain, staggered entrances,
  traveling highlights, count-ups, typewriter code, flowing diagram packets,
  crossfade + light-wipe transitions
- **Continuous original score** synthesized in TypeScript — pads, sub bass,
  pluck arps, act-energy drums, boundary risers — playing first frame to last;
  visuals pulse on the same musical clock

## Curriculum (superset of all 36 prior videos + modern extensions)

1. **The Method** — interview mastery, 4-step method, estimation anchors,
   powers of two, latency numbers, throughput metrics
2. **Trade-offs & Theory** — performance/scalability, latency/throughput,
   Little's law, CAP, CP vs AP, consistency patterns, the 9s, sequence vs
   parallel reliability math
3. **Edge & Traffic** — request journey, DNS, CDN, L4/L7 load balancing,
   reverse proxies/gateways, vertical vs horizontal, stateless tiers,
   microservices
4. **Data I** — ACID, master-slave/master-master, replication costs,
   federation, sharding + pitfalls, denormalization, SQL tuning, indexes
5. **Data II** — BASE, all 4 NoSQL shapes, SQL-vs-NoSQL matrix, consistent
   hashing, quorums, sync vs async, partitioning strategies
6. **Caching & Asynchronism** — hit-ratio math, cache layers, Redis/Memcached,
   query vs object, cache-aside (+code), write-through/behind, stampedes,
   queues, brokers, backpressure drain math
7. **Web, APIs, Security & Ops** — HTTP verbs, TCP vs UDP, RPC vs REST,
   realtime options, security checklist, reliability patterns, observability,
   tail latency
8. **Cases & Playbook** — interview clock, Pastebin, Twitter, crawler, Mint,
   social graph, query cache, sales rank, YouTube + WhatsApp + rate-limiter
   drills, AWS loop, OOD, LRU in code, question bank, 4-week sprint

## Assets

- `system-design-masterclass.mp4` — the complete film (this release's file)
- `ultimate-chapters.txt` / `ultimate-chapters.json` — act timestamps
- `ultimate-captions.srt` / `ultimate-captions.vtt` — per-scene navigation
- `ultimate-verification.json` — release-gate report (size, A/V, duration)
- Reels also live in-repo at `ultimate-masterclass/out/reels/` (each <100MB)

Built with TypeScript + the `nexu-io/open-design` video-hyperframes workflow.
Content adapts the System Design Primer (README + solutions). Code CC-BY-4.0.
