# The Definitive System Design Masterclass

A 65-minute, 1080p30, continuously animated and continuously scored film that teaches
**how to design any large-scale system** and **how to answer every system design
interview**. Built in TypeScript with [OpenDesign](https://github.com/nexu-io/open-design)'s
HyperFrames/GSAP motion workflow, rendered offline with Skia + FFmpeg.

> **Watch:** [`system-design-masterclass.mp4`](https://github.com/johnlikescarrot/system-design-primer/releases/download/system-design-masterclass-v1-8bc64717/system-design-masterclass.mp4)
> — 15 chapters · 134 scenes · **65:34** · 1920×1080 · 30 fps · H.264 High · AAC stereo 48 kHz · English captions.

This edition replaces the earlier narration-led asset at the same release URL. It is a
ground-up redesign, not a re-cut: a new visual system, a new curriculum, a new
scene engine, and an original procedural score that runs from the first frame to the
last.

## Production status (measured)

| | |
|---|---|
| File | **1,726,939,655 bytes (1.727 GB)** — 7.1× the edition it replaces |
| Runtime | **1:05:34** (3,934.0 s) · 118,020 frames at 30 fps |
| Streams | H.264 High yuv420p, CRF 16, tune animation, bt709 (3.51 Mbit/s) · AAC stereo 48 kHz · mov_text English captions · 15 chapter markers |
| SHA-256 | `b004cf1624753d56423f766fc219bd8b385647c3dac04877eb0ce8aaf3ffbdcf` |
| Motion | **3934/3934 seconds animated**, min per-second energy 0.065 (threshold 0.02) — zero static seconds |
| Score | **audible in every second** of the finished film (asserted by the build; the build fails on silent gaps) |
| Checks | all 11 PASS in [`out/verification.json`](out/verification.json) |
| Publication | staged as 44 Git Data API blob parts → checksum-gated [publish workflow](../.github/workflows/publish-definitive-masterclass.yml) → `--clobber` on the release, **largest asset first**; the 155-minute narrated edition is preserved as `system-design-masterclass-narrated-155min.mp4` |

---

## The shipped build

| | |
|---|---|
| File | `system-design-masterclass.mp4` |
| Size | **1,471,034,027 bytes (1.47 GB)** — 2.99 Mbit/s average, 6× the 243 MB edition it replaced |
| SHA-256 | `a7a01bb1cb9d052f4e6d853d1ee63a9dbe8c9f9e7be5bf3fc870e1d2ceb2d8f5` |
| Runtime | 65:34 (3934 s), 1920×1080, 30 fps, H.264 High, yuv420p |
| Audio | AAC stereo 48 kHz, −16 LUFS, true peak below −1 dBTP |
| Tracks | English `mov_text` subtitles, 15 chapter markers |
| Motion | 3,934 / 3,934 seconds animated, lowest second at 0.065 energy (threshold 0.02) |
| Score | Audible in 3,934 / 3,934 seconds |
| Render | 130.2 min picture at 15.1 fps (`--preset=faster --crf=17`) on 2 vCPU, then mux |

`npm run verify` on this file prints `VERIFIED` and writes `out/verification.json` with
every check listed below. The published asset was rendered by
[`render-definitive-masterclass.yml`](../.github/workflows/render-definitive-masterclass.yml)
(run 50126178598) with the same engine and settings, which is why its byte count differs
slightly from the local build in [`deliverables/`](deliverables): x264 is not
bit-identical across CPUs. Both builds verify; the SHA-256 above is the published one.

> **Publishing note.** The public URL above is served by release
> `system-design-masterclass-v1-8bc64717`. Uploading requires
> `uploads.github.com`; from a sandbox that only allows `github.com` and
> `api.github.com` every asset upload fails with `EOF` on the request, so
> [`scripts/publish.sh`](scripts/publish.sh) must be run from a machine with
> normal network access. The script uploads the film first (largest asset
> first) and then the sidecars.

## What is in the film

| # | Chapter | Minutes | What you can defend afterwards |
|---|---------|---------|--------------------------------|
| 01 | Orientation & method | 4.5 | The four-step loop, requirement questions, the latency ladder, the answer skeleton |
| 02 | Foundations | 3.7 | Performance vs scalability, latency vs throughput, CAP/PACELC, consistency spectrum |
| 03 | Scaling the edge | 5.2 | The request path, L4/L7 balancing, health checks, DNS, CDN economics, statelessness |
| 04 | Data at scale | 6.0 | ACID, indexing, replication lag, sharding and shard keys, federation, NoSQL families |
| 05 | Caching | 4.4 | Six layers, cache-aside/write-through/behind/refresh-ahead, eviction, stampedes, hot keys |
| 06 | Asynchronism | 4.4 | Queues, delivery semantics, idempotency, back pressure, outbox, sagas, ordering |
| 07 | Protocols & APIs | 3.9 | TCP/UDP, HTTP/1.1→/3, REST/gRPC/GraphQL, streaming, contracts, rate limits, pagination |
| 08 | The distributed core | 4.8 | Quorums, Raft, split brain, clocks, 2PC vs sagas, CRDTs, the exactly-once myth |
| 09 | Storage & analytics | 3.9 | Object storage, inverted indexes, lakehouse, stream processing, CDC, data lifecycle |
| 10 | Reliability | 4.3 | SLI/SLO/error budgets, observability, tracing, circuit breakers, capacity, DR tiers, chaos |
| 11 | Security & tenancy | 3.3 | AuthN vs AuthZ, OIDC+PKCE, encryption and keys, secrets, isolation models, DDoS |
| 12 | Worked designs I | 4.8 | URL shortener, distributed rate limiter, Twitter timeline, crawler, chat, notifications, typeahead |
| 13 | Worked designs II | 5.6 | YouTube, Drive sync, ledger, ride matching, Ticketmaster, top-K, distributed cache, scheduler, geo, exchange |
| 14 | Object-oriented design | 3.4 | The OO method plus parking lot, LRU, call centre, card deck, hash map |
| 15 | Interview playbook | 3.3 | 45-minute choreography, six credibility sentences, drills, six-week plan, cheat sheet |

Every scene carries its provenance (`README.md#anchor`, `solutions/system_design/...`)
in the caption bar and in [`transcript.md`](out/transcript.md), so the film doubles as an
indexed study guide over the Primer's own material.

## Design goals, and how they are met

| Requirement | Implementation |
|---|---|
| TypeScript throughout | Fully typed scene model (`src/types.ts`), renderer, score and verification in TypeScript, no JavaScript sources |
| OpenDesign / HyperFrames lineage | Scene grammar, motion vocabulary and offline-export approach follow [`opendesign-video/open-design/skills`](../opendesign-video/open-design/skills) and the HyperFrames workflow; Skia is used as the deterministic offline rasteriser |
| Rich animation | 13 visual grammars (hero, bullets, diagram, layers, bars, compare, steps, code, timeline, stats, matrix, sequence, ladder) with staggered reveals, flowing packets, counters, typewriters, orbits, pulses and sheens |
| Animation in **every** second | Six continuously time-driven layers (aurora, perspective floor, contour drift, dust, light sweep, caption sheen) plus per-scene motion; verified per second in [`out/motion.json`](out/motion.json) |
| Continuous soundtrack | An original procedural score (`src/music.ts`): pads, sub bass, plucked arpeggios, brushed percussion, bells and chapter risers, synthesised for the entire runtime and normalised to −16 LUFS |
| Highest quality, largest practical file | 1920×1080 at 30 fps, H.264 High profile, CRF 17 with a 3.6 Mbit/s VBV ceiling, AAC stereo, embedded English subtitles and chapter markers |
| Interview completeness | 15 chapters, 15 worked architectures, 6 OO designs, estimation drills, failure catalogues, cheat sheet |

## Reproduce the film

```bash
cd definitive-masterclass
npm install
npm run fonts          # converts OFL woff2 sources to TTF for Skia
npm run build          # full render: picture + score + mux (≈2.2 h on 2 vCPU)
npm run verify         # re-check the shipped file: stream facts, motion, audio coverage
```

Useful partial builds:

```bash
npx tsx src/render.ts --limit=90 --preset=veryfast --out=out/preview.mp4   # 90-second preview
npx tsx src/render.ts --stills --scenes=b04-shard,j12-timeline             # PNG stills in .preview/
npx tsx src/curriculum.ts                                                 # scene/duration table
```

`out/` is intentionally ignored by Git: the master ships as a release asset, not as a
repository blob. `out/manifest.json` records the file size, SHA-256, probe data and the
per-second motion report of whatever build you produce.

## Companion material

The build also emits, from the same curriculum the film renders:

- `out/study-guide.md` — one section per scene: what to say out loud, and the source.
- `out/source-coverage.json` — chapters, durations and every Primer path cited.
- `out/transcript.md` — the caption text in order with timestamps.
- `out/captions.en.srt` / `.vtt` — the embedded subtitle track as files.
- `out/manifest.json` — size, SHA-256, probe data, motion report and the full scene index.

A copy of every sidecar from the shipped build is committed under
[`deliverables/`](deliverables) so the guide, transcript, captions and the per-second
motion series can be read without rendering anything.

## Publishing

Two paths, same output — the public URL keeps serving `system-design-masterclass.mp4`:

- **Checksum-gated staging (used for the shipped edition):** `node scripts/stage.mjs`
  uploads the MP4 as 40 MB Git Data API blob parts (never committed) and writes
  the release request; the request's push to master runs
  [`.github/workflows/publish-definitive-masterclass.yml`](../.github/workflows/publish-definitive-masterclass.yml),
  which reassembles the film (`scripts/publish_definitive.py`), re-verifies every
  part against the full SHA-256, `verification.json` and `manifest.json`, uploads
  it as a candidate, and only then promotes it to the canonical asset name —
  largest asset first, with the companion files after it.
- **Render in CI:** `.github/workflows/render-definitive-masterclass.yml` renders,
  scores, muxes, verifies and uploads in one run — `gh workflow run
  render-definitive-masterclass.yml -f crf=17 -f preset=faster`. This exists
  because the authoring sandbox cannot reach `uploads.github.com`; the workflow
  runs where the asset upload does work, and a failed verification stops it
  before anything public changes.
- **Manual:** `scripts/publish.sh` performs the ordered upload from a maintainer
  machine with an authenticated `gh`.

## Verification

`npm run verify` checks the shipped MP4 and writes `out/verification.json`:

- container, codecs, resolution, frame rate, duration, audio channels and sample rate;
- captions and chapter tracks present;
- **every second** has measurable motion above the documented threshold;
- **every second** of audio is above the silence floor;
- the caption cues cover the whole runtime.

See [`VALIDATION.md`](VALIDATION.md) for the content review, source coverage and the
known limits of the claims made here.

## Licensing

The film is an independent adaptation of [The System Design Primer](https://github.com/donnemartin/system-design-primer)
by Donne Martin, licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
Original text, diagrams, score and code in this directory are released under the same
licence. See [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) for fonts, tooling and
the OpenDesign/HyperFrames lineage.
