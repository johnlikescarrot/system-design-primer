# System Design — The Ultimate Masterclass (v2)

> The definitive, most comprehensive system design film ever produced from this
> repository: **8 acts · 17 reels · ~33 minutes · 1920×1080 @ 30fps · H.264 +
> AAC 320k**, with **animation in every second** and a **continuous original
> score** synthesized in TypeScript that plays from the first frame to the last.

Built end-to-end with **TypeScript** following the
[`nexu-io/open-design`](https://github.com/nexu-io/open-design)
`video-hyperframes` workflow (see `../opendesign-video/open-design/skills/`):
one idea per frame, cinematic dark visuals, Hyperframes-style timeline with
crossfade transitions, giant typography, real content only.

## What makes this the definitive version

- **Superset curriculum** — every topic from ALL 36 existing MP4s in this repo
  (see `STUDY.md`, surveyed 2026-12-17: 395 MB / 536 min of prior videos),
  reorganized into 8 acts: Method → Theory → Edge → Relational → NoSQL →
  Caching/Async → Web/APIs/Security/Ops → Cases & Playbook — plus modern
  extensions (Little's law, quorums, consistent hashing, reliability patterns,
  observability, tail latency, YouTube/WhatsApp/rate-limiter drills).
- **Motion in every second** — aurora background, drifting particles, scrolling
  grid, music-synced EQ rails + playhead, film grain, staggered entrances,
  traveling highlights, count-ups, typewriter code, flowing diagram packets,
  rotating badges, crossfade + light-wipe transitions. No static slides.
- **Continuous soundtrack** — a deterministic ambient/electronic score
  (`src/soundtrack.ts`, no samples): detuned pads, sub bass, pluck arps with
  echo, kick/hat/snare following each act's energy, risers into act boundaries.
  The visuals pulse on the SAME musical clock (`levelAt()`).
- **Largest + highest quality** — CRF 20 / 1080p30 / AAC 320k with animated
  grain; the final film is ~1.2 GB, ~5× the previous release asset.

## Layout

```
ultimate-masterclass/
  src/
    content/act01.ts … act08.ts   # the curriculum (104 scenes)
    curriculum.ts                 # act order, pace, film math
    timeline.ts                   # overlapping crossfade timeline
    theme.ts / sprites.ts         # design system + pre-rendered text sprites
    background.ts                 # ambient animated background engine
    scenes.ts                     # 12 scene kinds, kinetic animation
    chrome.ts                     # HUD: progress rails, timecode, EQ, ticks
    soundtrack.ts                 # deterministic score synthesizer
    render.ts                     # canvas → libx264, reels, mux, concat
    captions.ts                   # chapters + SRT/VTT sidecars
    verify.ts                     # release-gate checks
    study.ts                      # repo-wide MP4 survey (STUDY.md source)
  out/
    reels/*.mp4                   # 17 git-tracked reels (<100MB each)
    system-design-masterclass.mp4 # final film (~1.2GB, release asset only)
    chapters.txt / chapters.json / captions.srt / captions.vtt
```

## Commands

```bash
npm install
npx tsx src/render.ts --plan                        # reel plan + durations
npx tsx src/render.ts --still --act 1 --scene 2 --t 6   # debug still
npx tsx src/render.ts --bench --act 1 --sec 10 --crf 20 # speed/size calibration
npx tsx src/render.ts --reels --act 1               # render+score+mux one act
npx tsx src/render.ts --reels                       # all acts (long)
npx tsx src/render.ts --concat                      # assemble final film
npx tsx src/captions.ts                             # chapters + subtitles
npx tsx src/verify.ts                               # release-gate checks
```

Environment: `UM_CRF` (default 20), `UM_PRESET` (default veryfast),
`UM_GRAIN` (default 10), `UM_PACE` (default 1).

## Watch order

Reels concatenate in filename order into `system-design-masterclass.mp4` —
the release asset. Each reel is also watchable standalone (continuous scenes,
score fades only at the very start/end of the film).

## Sources & license

Content adapts `johnlikescarrot/system-design-primer` (README + solutions)
and the 36 videos previously produced in this repository. Code is CC-BY-4.0
matching the repository's video licensing; the synthesized score is original.
