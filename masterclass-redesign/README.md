# The System Design Masterclass — Redesigned (v2)

**The definitive visual reference for preparing for *every* system design
interview.** A full-length, chaptered masterclass rebuilt from the ground up in
TypeScript on the [OpenDesign](https://github.com/nexu-io/open-design)
HyperFrames authoring contract, engineered to succeed where the original release
film held slides: **there is animation in every second of this video**, a
**continuous background soundtrack plays from start to finish**, and the screen
carries the complete core knowledge required to design **any** large-scale
system.

- **Pipeline:** TypeScript → `@napi-rs/canvas` (Skia) → raw RGBA → FFmpeg
  (libx264 High, low CRF + animated film grain) / AAC 320k soundtrack.
- **Determinism:** every frame is a pure function of time — no wall clock, no
  unseeded randomness — so renders are reproducible and verifiable.
- **Motion guarantee:** persistent animated background, HUD, beat-synced
  pulses, staggered entrances and animated diagrams; `npm run validate` samples
  frame pairs one second apart and fails if any window is static.
- **Soundtrack:** `src/music.ts` synthesizes the entire score with plain
  TypeScript DSP (pads, arpeggios, bass, drums, chapter risers) on a shared
  beat grid the visuals pulse to.

## Deliverables

| file | description |
| --- | --- |
| `out/system-design-masterclass.mp4` | the redesigned masterclass (release asset, full quality) |
| `out/segments/*.mp4` | independently playable chapter-group segments (committed, largest first) |
| `out/chapters.json`, `CHAPTERS.md` | chapter markers |
| `out/validation.json` | motion-density, audio-coverage and layout verification |

## Content map

33 chapters in five acts — **Foundations** (requirements, estimation, latency
physics) · **Building blocks** (LB, DNS/CDN, proxies, caching, databases,
replication, sharding, consistency/consensus, queues, storage engines) ·
**Production** (reliability, SLOs, observability, security, networking,
microservices, deployments, cost, failure design) · **Case studies** (URL
shortener, news feed, chat, video streaming, ride sharing, crawler, rate
limiter, notifications, web crawler, OO designs) · **Interview playbook**
(45-minute framework, tradeoff drills, mock interview, 30-day plan).

## Build

```sh
npm ci
npm run typecheck
npm run list                 # chapters + durations
npm run render -- --all      # render all chapter groups (resumable, 2 workers)
npm run music                # synthesize the full soundtrack WAV
npm run concat               # concat parts → master video
npm run mux                  # mux soundtrack → final MP4
npm run validate             # motion density + audio coverage + layout audit
npm run stage                # stage release parts via the Git Data API
```

## Provenance & licensing

- OpenDesign skill documents vendored under `open-design/` (Apache-2.0, see
  `open-design/PROVENANCE.json`); house style follows the OpenDesign
  HyperFrames video template.
- Primer-derived educational content: Donne Martin and contributors,
  CC BY 4.0. Fonts: Space Grotesk & JetBrains Mono (SIL OFL, in
  `assets/fonts/`). Original production code: MIT.
- This project does not claim to cover every possible system or guarantee any
  interview outcome; it is a study reference built from the repository's own
  material.
