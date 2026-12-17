# System Design Masterclass — Definitive Edition (v2)

**Download:** [system-design-masterclass.mp4](https://github.com/johnlikescarrot/system-design-primer/releases/download/system-design-masterclass-v1-8bc64717/system-design-masterclass.mp4) — this asset replaces the earlier canonical film at the same URL (previous canonical SHA-256 `84e556072faad70c92329c235af787cbdca3cb754941f68ce5caa30fe5a13fad`, 243,451,055 bytes).

- **Runtime:** 56m29s (3389.15s) · **Size:** 1,152,837,014 bytes (1099.43 MiB) · **SHA-256:** `dc6bcd9478867e8ba388e61dfa64b8ac31fd74a6d0e56f9d86ee7c6c6890a39a`
- **Picture:** 1920×1080 H.264 High, constant 30 fps, CRF 18 (Part 06 rendered at CRF 20 to stay under Git's file limit; per-part CRF recorded in each manifest; concatenation is a stream copy)
- **Sound:** original synthesized ambient soundtrack (stereo, playing start to finish, sidechain-ducked under the voice) + synthetic eSpeak NG English narration (labelled synthetic), AAC stereo 192 kbps
- **Navigation:** 148 embedded chapters (one per scene), selectable English caption cues (mov_text) + SRT/VTT sidecars

## Measured verification (out/verification.json)

- **Motion every second:** 0/3388 static seconds at 1 fps MAD sampling (static = MAD < 0.5); min MAD 0.546, median 3.854, mean 4.221. Every prior edition sampled in AUDIT.md was 75–95% static seconds.
- **Soundtrack start to finish:** 0/338 silent 10-second windows; quietest window -20.2 dBFS, median -18.8 dBFS.
- All 16 part MP4s individually PASS the same bars (PRs #59/#61/#65/#67). Part 16 was re-rendered with a faster code-highlight sweep + motion boost so the concatenated film also passes at the concatenated sampling phase (documented in src/motion.ts).

## Parts

- 00:00:00 · Part 01 · Interview Mastery & Core Concepts (9 scenes)
- 00:04:00 · Part 02 · Interview Mastery & Core Concepts (continued) (9 scenes)
- 00:08:03 · Part 03 · High Availability & Core Infrastructure (9 scenes)
- 00:12:09 · Part 04 · High Availability & Core Infrastructure (continued) (10 scenes)
- 00:16:23 · Part 05 · Databases at Scale (8 scenes)
- 00:19:24 · Part 06 · Databases at Scale (continued) (9 scenes)
- 00:23:40 · Part 07 · Caching & Asynchronism (8 scenes)
- 00:26:48 · Part 08 · Caching & Asynchronism (continued) (8 scenes)
- 00:29:46 · Part 09 · Networking, APIs & Security (6 scenes)
- 00:32:27 · Part 10 · Networking, APIs & Security (continued) (7 scenes)
- 00:36:00 · Part 11 · Interview Playbook: Case Studies & OOD (9 scenes)
- 00:39:43 · Part 12 · Interview Playbook: Case Studies & OOD (continued) (10 scenes)
- 00:44:13 · Part 13 · Production Depth I: Estimates, Tails, Security & Abuse (13 scenes)
- 00:47:38 · Part 14 · Production Depth II: Evolution, Correctness, Regions & Cost (12 scenes)
- 00:50:52 · Part 15 · Extended Cases I: Chat, Media, Payments & Search (9 scenes)
- 00:53:09 · Part 16 · Extended Cases II & The Interview Lab (12 scenes)

## What is new vs the v1 release film

- Constant-frame-rate animation in **every second** (deterministic motion layer: particles, orbs, sweeping light, breathing vignette, edge packets, circulating highlights) instead of VFR static holds.
- A continuous original soundtrack synthesized in TypeScript (no third-party music), ducked under fresh synthetic narration.
- Parts 13–16 new: estimation/tail drills, security/privacy/abuse, migrations, outbox/idempotency/sagas, consensus/quorums/clocks, multi-region, cost, extended case studies (chat, notifications, media, payments, search, recommendations, collaboration, location/dispatch, ads/experimentation), and a timed mock-interview lab with OO rapid-fire.

## Honest limits

Synthetic narration (eSpeak NG) is labelled as such; captions are scene-timed from the narration text at proportional phrase splits. No finite course guarantees any interview outcome or covers every possible system — this is the most complete single-video preparation this repository currently produces, shipped with transcript, captions, chapters, and a study guide generated from the same scene source (`definitive-masterclass-v2/`).

Adapted from the System Design Primer (Donne Martin and contributors), CC BY 4.0. TypeScript/OpenDesign HyperFrames workflow after nexu-io/open-design (Apache-2.0).
