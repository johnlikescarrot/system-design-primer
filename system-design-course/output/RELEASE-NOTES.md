# System Design: From First Principles to Production

**Completed 16 December 2026.** A source-audited, narrated system design and interview masterclass authored and rendered in **TypeScript with OpenDesign HyperFrames**. These notes describe the published v1 file only.

> The active working branch now contains an unreleased authoring revision for two-per-second ambient motion and a continuous original score. No replacement MP4 has been rendered or published from that source yet; the download below remains the validated v1 asset and retains its original no-music characteristics.

## Download

- **[system-design-masterclass.mp4](https://github.com/johnlikescarrot/system-design-primer/releases/download/system-design-masterclass-v1-8bc64717/system-design-masterclass.mp4)**
- **Runtime:** 02:35:44.208 (9344.208333 seconds)
- **Size:** 243.451055 MB, decimal (243,451,055 bytes)
- **Picture:** 1920 × 1080 H.264, yuv420p, limited-range BT.709; 24 fps animated entrances and intentional variable-frame-rate static holds; 7,052 encoded frames.
- **Sound:** English synthetic Kokoro narration, AAC mono, 24 kHz, 64 kbps; measured -17.08 LUFS integrated and -1.70 dBTP; no music.
- **Navigation/accessibility:** 33 embedded chapters; 2,514 selectable English caption cues; SRT and VTT sidecars.
- **SHA-256:** `84e556072faad70c92329c235af787cbdca3cb754941f68ce5caa30fe5a13fad`. Download `SHA256SUMS` alongside the MP4 and run `sha256sum -c SHA256SUMS`.

## What is included

**33 chapters, 203 lessons, 20,328 narration words.** Foundations and interview method; estimates and latency budgets; networking, APIs and edge infrastructure; data models, consistency, replication, transactions and sharding; caching, queues and streaming; all eight Primer worked designs; reliability, security, cost, migrations and multi-region trade-offs; object-oriented exercises, tested TypeScript reference algorithms, mock interview and active-recall drills. Extensions and corrections are labeled rather than attributed to the old source.

Companion assets include the full transcript, interview workbook/study guide, measured chapter times, captions, source coverage and reading notes, media/browser/layout/render reports, attribution, and original-code license. Editable source and pinned dependencies are in `system-design-course/` in the release's source archive.

## Evidence and scope

The input is the **entire 139-file repository tree at `ae9bbd7b02d90b9866215de185217d33f39ab733`**, not later generated courses merged by other sessions. All 13,584,837 source bytes were inventoried and their Git blobs rechecked against SHA-256; all 139 files have a completed semantic-review entry and zero remain pending. This includes translated editions/cases, all source images and Graffle labels, Python/notebook differences, and all 56 Anki fronts and backs. External linked articles/videos, linked repositories, Git history, issues and PRs are not claimed consumed in full. Translation review is not independent native-speaker certification.

Validation passed: TypeScript typecheck, **23 TypeScript tests and 8 Python helper tests**, zero known production npm vulnerabilities at audit time, 203 canvas-layout checks, 33 pixel-identical composition seek round-trips, all 33 final composition hashes, frame/timing agreement, all 1,368 measured non-silent sentence files, a full error-free final MP4 decode, and measured final loudness/peak. Actual Chromium H.264/AAC playback, decoded audio activity, all 33 chapter seeks plus an end seek, 2,514 loaded English caption cues and HTTP byte ranges passed with zero page errors.

Fourteen visual contact sheets were manually reviewed. The browser's 1.2-second audio probe verifies signal activity; **it is not a claim of full subjective listening**. Captions are sentence-timed with proportional phrase splits, not word-level forced alignment. Logical diagrams are simplified; educational reference code is not production certification. No finite course guarantees every system-design problem or interview outcome.

## Chapters

- 00:00:00 · 01 · Think in guarantees
- 00:03:34 · 02 · Turn ambiguity into a contract
- 00:08:03 · 03 · Capacity estimates that guide decisions
- 00:12:28 · 04 · Performance, tails, and queues
- 00:16:51 · 05 · Consistency, CAP, and time
- 00:21:26 · 06 · Availability and recovery
- 00:25:53 · 07 · Follow a request from the edge
- 00:30:30 · 08 · APIs, protocols, and service boundaries
- 00:35:18 · 09 · Relational data and transaction design
- 00:39:55 · 10 · Partitioning and choosing storage
- 00:44:32 · 11 · Caching without losing correctness
- 00:48:59 · 12 · Queues, logs, and reliable side effects
- 00:53:32 · 13 · Distributed primitives and data processing
- 00:58:15 · 14 · Security, privacy, and abuse resistance
- 01:03:11 · 15 · Operate, observe, and evolve the system
- 01:07:48 · 16 · Case study · Pastebin and short links
- 01:13:13 · 17 · Case study · Timeline, fanout, and search
- 01:18:30 · 18 · Case study · A responsible web crawler
- 01:24:04 · 19 · Case study · Financial aggregation
- 01:29:34 · 20 · Case study · The social graph
- 01:34:05 · 21 · Case study · A distributed query cache
- 01:38:29 · 22 · Case study · Sales rank and rolling top-k
- 01:43:34 · 23 · Case study · Scale from one user to millions
- 01:49:02 · 24 · Extension · Messaging and notifications
- 01:53:31 · 25 · Extension · File sync, photos, and video
- 01:58:12 · 26 · Extension · Payments, reservations, and exchanges
- 02:03:38 · 27 · Extension · Search, recommendations, and trends
- 02:08:24 · 28 · Extension · Collaborative documents
- 02:13:11 · 29 · Extension · Location, games, and memory reclamation
- 02:17:51 · 30 · Object design · Data structures that survive edge cases
- 02:22:36 · 31 · Object design · Model behavior and lifecycle
- 02:27:18 · 32 · Mock interview · A high-demand ticket sale
- 02:31:47 · 33 · A practice system that keeps improving

## Attribution and reproduction

Adapted from **Donne Martin and System Design Primer contributors**, CC BY 4.0. OpenDesign-derived scaffold/runtime integration is Apache-2.0 and pinned to upstream source; original production glue is MIT. Model/voice notices and detailed modifications are in `docs/ATTRIBUTION.md` and `vendor/`. See the released source's `system-design-course/README.md` for pinned versions and rebuild commands. The MP4 is a release asset, not a large binary committed to the Git tree.
