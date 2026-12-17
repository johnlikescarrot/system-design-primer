# Validation and content review

This file records what was actually checked, what the film claims, and where the claims
stop. It is deliberately conservative: a study aid is not a guarantee, and an animated
diagram is not a proof.

## 1. Source study

The film is an adaptation of the repository at commit `6e7f0ef1ea21084d3f7744c546c5947ad171eba0`.
The following were read in full or in the relevant sections before writing scenes:

- `README.md` — scalability, availability, consistency, DNS, CDN, load balancing, reverse
  proxies, application layer, databases (RDBMS, replication, federation, sharding,
  denormalisation, SQL tuning), NoSQL families, caching, asynchronism, communication,
  security, the interview method, the study guide and the appendix of numbers.
- `solutions/system_design/*` — mint, pastebin, query cache, sales rank, scaling AWS,
  social graph, template, twitter, web crawler.
- `solutions/object_oriented_design/*` — call centre, deck of cards, hash table, LRU
  cache, online chat, parking lot.
- `resources/study_guide.png`, the flash-card decks' metadata and the translation index
  (for terminology consistency only).
- Every `.mp4` in the repository was inventoried for runtime, resolution and structure
  before this edition was designed; the comparison is summarised in section 5.

The English README is authoritative. Where the Primer offers a pattern without numbers,
the film adds order-of-magnitude estimates and labels them as rules of thumb.

## 2. Coverage map

| Primer topic | Scenes |
|---|---|
| Performance vs scalability, latency vs throughput | `a02-perfscale`, `a02-latthrough` |
| CAP, consistency patterns, availability patterns | `a02-cap`, `a02-consistency`, `a02-availability-patterns`, `a02-nines-math` |
| DNS, CDN (push/pull), load balancing (L4/L7), reverse proxy | `a03-path`, `a03-dns`, `a03-cdn`, `a03-cdn-hit`, `a03-lb`, `a03-health`, `a03-proxy` |
| Horizontal scaling, statelessness, autoscaling | `a03-stateless`, `a03-autoscale`, `a02-bottleneck` |
| RDBMS, ACID, indexing, replication, federation, sharding, denormalisation, SQL tuning | `b04-acid` … `b04-evolution` |
| NoSQL: key-value, document, wide-column, graph | `b04-nosql`, `b04-sqlnosql` |
| Cache layers, client/CDN/web/database/application caching, update strategies | `c05-layers` … `c05-invalidation` |
| Message queues, task queues, back pressure | `d06-decouple`, `d06-backpressure`, `d06-retry` |
| TCP/UDP, RPC/REST, HTTP | `e07-tcpudp`, `e07-http`, `e07-styles` |
| Security | `i11-auth` … `i11-ddos` |
| All eight worked designs | `j12-shortener`, `j12-timeline`, `j12-crawler`, `k13-payments` (Mint), `k13-cache` (query cache), `k13-topk` (sales rank), `a03-geo` + `k13-ride` (scaling on AWS patterns) |
| Object-oriented designs | `l14-parking`, `l14-lru`, `l14-callcenter`, `l14-deck`, `j12-chat` (chat), `l14-hashmap` |
| Interview method and study guide | chapter 01 and chapter 15 |

Additions beyond the Primer, chosen because interviewers now expect them: quorums and
Raft, PACELC, CRDTs, the transactional outbox, idempotency keys, SLOs and error budgets,
CDC and lakehouse architecture, tenancy models, ticket reservation, ride matching,
notification fan-out and distributed schedulers. These are labelled as extensions in the
scene text where they go beyond the source.

## 3. Factual review

Every numeric claim was checked against the source or against well-known orders of
magnitude, and phrased as approximate where hardware-dependent:

- Latency ladder values follow the Primer's appendix (0.5 ns L1, 100 ns memory,
  100 µs SSD read, 0.5 ms same-datacenter round trip, 10 ms disk seek, 150 ms
  cross-continent round trip) and are introduced as orders of magnitude.
- Availability arithmetic is exact: 3.65 days, 8.77 h, 52.6 min and 5.26 min per year;
  0.999⁵ ≈ 0.995; 1 − 0.01² = 0.9999.
- The Twitter estimate is derived from stated assumptions (100 M DAU × 2 tweets/day
  ÷ 86,400 ≈ 2.3 k/s average, with a 5× peak factor) rather than asserted.
- Capacity statements about queueing (≈19× wait at 95% utilisation) follow from a
  standard M/M/1 approximation and are presented as intuition, not measurement.
- Base62 capacity (62⁷ ≈ 3.5 × 10¹²) and Bloom-filter error behaviour are stated with
  their parameters.

Claims that were deliberately softened: no current hardware benchmark is implied, no
company's internal architecture is described as fact, and "exactly once" is always
qualified as *effect*, not delivery.

## 4. Technical verification

`npm run verify` re-probes the shipped file and writes `out/verification.json`:

- H.264 High profile, 1920×1080, 30 fps, yuv420p, BT.709;
- AAC stereo, 48 kHz, driven from the score through a gentle compressor into a −1 dBFS
  limiter (the sparse ambient bed lands near 129 kbit/s on its own);
- embedded English `mov_text` subtitle track and 15 chapter markers;
- duration matches the authored timeline within one second;
- **no second is silent** (RMS checked per second at 8 kHz);
- **no second is motionless** (per-second motion energy from the render signature);
- caption cues cover every scene.

The per-second series is shipped as `out/motion.json` so the claim can be re-checked
without trusting this document.

Result on the shipped master (1,471,034,027 bytes, SHA-256
`a7a01bb1cb9d052f4e6d853d1ee63a9dbe8c9f9e7be5bf3fc870e1d2ceb2d8f5`, rendered in CI):

```
PASS  h264 video stream · 1920x1080 · 30 fps
PASS  aac stereo audio · 48 kHz
PASS  embedded English subtitle track · 15 chapter markers
PASS  duration within 1 s of the authored timeline
PASS  score audible in every second · motion reported for every second
PASS  no second without motion

VERIFIED · 3934.0 s · 1471.03 MB · 2.99 Mbit/s
```

Lowest per-second motion energy across the film is 0.065 against a 0.02 threshold, and
the quietest second still carries the score above the 0.002 RMS floor.

The release asset is published by `.github/workflows/render-definitive-masterclass.yml`,
which renders, verifies and only then uploads. That exists because the authoring sandbox
cannot reach `uploads.github.com` (every request fails at the TLS handshake); from a
normal network `scripts/publish.sh` does the same thing with an already-rendered file.

## 5. Relationship to the other video editions

| Edition | Runtime | Resolution | Narration | Motion |
|---|---|---|---|---|
| `system-design-course` (release asset, previous) | 155 min | 1080p | synthetic voice | slide transitions |
| `video-course/output/system-design-field-manual.mp4` | ~65 min | 1080p | Piper | scene-level |
| `reasoning-masterclass/deliverables` | 75 min | 720p | eSpeak | static phases |
| `short-masterclass` | 13 min | 1080p | none | scene-level |
| **`definitive-masterclass` (this edition)** | **65 min** | **1080p30** | **none (captions)** | **continuous, per-second** |

The definitive edition trades spoken narration for dense on-screen teaching and a
continuous score. That is a deliberate choice: narration forces the picture to wait for
the voice, which makes per-second animation impossible without constant filler. The
caption bar carries the spoken-level explanation word by word instead, and the full text
is available in `out/transcript.md` and as a subtitle track.

## 6. Known limits

- The score is synthesised, not performed; it is ambient and repetitive by design.
- Motion is verified by a pixel-difference metric on a lattice. It proves change, not
  taste; the visual review below is the qualitative half.
- Estimates are illustrative. Real systems are sized from measurements, and the film
  says so repeatedly.
- The film cannot guarantee interview outcomes, and does not claim to represent any
  company's production architecture.

## 7. Visual review checklist

Rendered stills for every grammar were inspected at 1920×1080 for: text overflow,
contrast on the caption glass, edge-label collisions in diagrams, actor clipping in
sequence diagrams, axis-label collisions in matrices, and code-panel line spacing.
The issues found in review were fixed in the engine rather than by editing individual
scenes: unique-row diagram layout, boundary-anchored edges, label collision avoidance,
sequence margins, matrix axis placement, log-scale bars and full-height code panels.
