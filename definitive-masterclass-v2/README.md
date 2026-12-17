# System Design Masterclass — Definitive Edition

> **Folder note (2026-12-17):** this line of work (PRs #49, #55, #59, #61) was
> originally built in `definitive-masterclass/`. A parallel session independently
> created a different rewrite under the same folder name and merged it as canonical
> there (PR #57). To preserve both efforts without collisions, this edition now
> lives in `definitive-masterclass-v2/` (restored from commit `5157991`); the other
> rewrite remains untouched in `definitive-masterclass/`, and the rendered
> Parts 01-08 below exist in both places (identical blobs).


> **The redesign of [`system-design-masterclass.mp4`](https://github.com/johnlikescarrot/system-design-primer/releases/download/system-design-masterclass-v1-8bc64717/system-design-masterclass.mp4)**
> (v1: 155 minutes, 33 chapters, 203 lessons, no music, variable-frame-rate static holds).
> This edition is authored end-to-end in **TypeScript** following the
> [`nexu-io/open-design`](https://github.com/nexu-io/open-design) HyperFrames video
> workflow, and fixes the two documented v1 limits plus the gaps found by auditing
> **every MP4 in this repository** ([AUDIT.md](AUDIT.md)):

| Requirement | v1 release | Definitive Edition |
|---|---|---|
| Animation in **every second** | 24 fps entrances, then frozen frames; 75–95 % of sampled seconds static in repo editions | **Constant 30 fps, deterministic continuous motion in every frame** — drifting particle field, packets flowing along every diagram edge, sweeping highlights, pulsing nodes, rotating chapter ring. Verified second-by-second: 0 static seconds allowed. |
| **Background soundtrack, start to finish** | No music at all | **Original ambient score synthesized in TypeScript** (`src/soundtrack.ts`): chord pads + arpeggio pulse + sub bass, looped seamlessly, sidechain-ducked under narration, full level in chapter intros. Verified non-silent in every 10 s window. |
| Highest quality / largest sensible file | 243 MB, VFR, mono 24 kHz 64 kbps narration | **1920×1080, 30 fps CFR, H.264 CRF 18 (`veryfast`, near-transparent for flat-design slides), stereo AAC 192 kbps, embedded chapters + selectable English captions, fast-start.** Motion in every frame naturally raises bitrate; no padding or fake grain is added. |
| Comprehensive interview reference | 33 chapters / 203 lessons (textbook of record) | **16 parts**: the complete OpenDesign course (method, trade-offs, infrastructure, databases, caching/async, networking/APIs/security, 8 case studies + OOD) as Parts 01–12, **plus** Parts 13–16 closing the audited gaps — production depth (security/privacy, observability/SLOs, migrations, consensus/clocks/idempotency, multi-region, cost), extended case studies (chat, media, payments, search/recs, collaboration, location, ads), and a timed mock-interview lab. Ships with transcript, captions, chapter list and study guide generated from the same scene source as the picture. |

## Honest scope

- Narration is **synthetic** (eSpeak NG via npm, the same offline approach as
  `reasoning-masterclass`) and is labelled as such in the file metadata.
- The soundtrack is **original and synthesized** — no third-party music.
- No finite course can guarantee designing *any* system or passing *any* interview.
  This is the most complete single-video preparation this repository can produce,
  explicitly building on the v1 course's 33-chapter coverage, the field manual,
  the reasoning masterclass and the OpenDesign course (all audited in [AUDIT.md](AUDIT.md)).
- Primer-derived content: Donne Martin and contributors, **CC BY 4.0**.
  OpenDesign HyperFrames workflow/skills: Apache-2.0 (see `../opendesign-video/open-design/`).

## Layout

```
definitive-masterclass/
├── AUDIT.md / audit-data.json   every repo MP4 probed + per-second motion sample
├── src/
│   ├── types.ts        scene model (adds `say` narration to the OpenDesign model)
│   ├── theme.ts        1080p30 design tokens (OpenDesign dark + neon accent)
│   ├── draw.ts         panels, arrows, chrome, pre-rendered background
│   ├── motion.ts       CONTINUOUS motion layer: pure functions of time, per frame
│   ├── scenes.ts       scene renderers wired to the motion layer
│   ├── soundtrack.ts   original ambient score synth (WAV, seamless loop)
│   ├── narrate.ts      eSpeak NG scene narration (cached per scene fingerprint)
│   ├── adapt-content.ts  generates Parts 01-12 from ../opendesign-video (narration + halves)
│   ├── curriculum.ts   the 16 parts
│   ├── content/        part01..part16 scene data (on-screen text + `say`)
│   ├── render.ts       canvas frames + narration + ducked soundtrack -> MP4 parts
│   ├── stage-release.ts  stage complete film as Git blobs for the publish workflow
│   ├── guide.ts        transcript / captions / chapters / study guide from manifest
│   └── verify.ts       probe + per-second motion check + audio continuity check
├── tests/              curriculum coverage, motion determinism, soundtrack checks
└── out/                rendered part MP4s (committed per part via PR), manifest
```

## Build

Requires Node 22+, system DejaVu Sans fonts (as in `opendesign-video`), and —
on first run only — npm registry access for the pinned dependencies
(including the FFmpeg/FFprobe binaries and the eSpeak NG wasm runtime):

```sh
cd definitive-masterclass-v2
npm ci            # or npm install
npm run audit     # re-probe every MP4 in the repo (writes audit-data.json)
npm test
npm run typecheck
npm run soundtrack              # writes out/soundtrack.wav (48 s seamless loop, stereo 48 kHz)
npm run narrate                 # synthesizes + caches per-scene narration WAVs
npm run render -- --part 1      # one part  (default CRF 18; parts sized to stay under Git's 100 MB file limit)
npm run render -- --all         # every part, then --concat for the complete film
npm run render -- --trailer     # 45-second proof trailer (motion + soundtrack check)
npm run verify                  # motion-every-second + audio-continuity + probe report
npm run guide                   # transcript.md, captions, chapters, study-guide.md
```

Renders are deterministic: every animated element is a pure function of
`(sceneIndex, t)` with a seeded PRNG, so frame *t* of a scene is identical on
every run and in any HyperFrames/OpenDesign host that seeks the same timeline.

## Publication

Part MP4s are committed through pull requests (largest first) so progress is
never stranded in a sandbox. The complete film is published by replacing the
`system-design-masterclass.mp4` asset of the
`system-design-masterclass-v1-8bc64717` GitHub release (the URL above), after
`npm run verify` passes; `out/verification.json` records the measured size,
hash, motion and audio results for the exact uploaded bytes.
