# System Design Masterclass HD (v2 package)

A TypeScript, OpenDesign-style scene pipeline that renders a continuous-motion system design reference film.
It supersedes the sparse-capture approach of `system-design-course/` for this package: every frame is drawn,
every panel keeps moving, and one continuous original soundtrack runs from the first sample to the last.

## What the film contains

- 14 chapters, 44 lessons, about 31 minutes at 1920×1080, 30 fps.
- Each lesson: a typed-on heading, bullets that type in sequence, an animated diagram, and a takeaway bar.
- Chapter title cards with orbiting nodes and an outro grid of all chapters.
- Coverage: interview framework, back-of-envelope estimation, DNS/CDN/load balancing, horizontal scaling,
  storage and replication, sharding and consistent hashing, CAP/PACELC and transactions, caching,
  queues/logs/streams, reliability and rate limiting, SLOs and observability and deployments,
  security and cost, six worked designs (URL shortener, news feed, chat, video streaming, ride matching),
  and the interview playbook.

## Motion and sound

- Animation is continuous: the background drifts, the grid scrolls, particles rise, every panel has a scanner light,
  diagram packets and rings move, and a global progress rail advances on every frame.
- The soundtrack is synthesized by `src/audio.ts`: an Am7 – Fmaj7 – C6 – Gadd9 loop with crossfaded pads,
  a 16th-note arpeggio with ping-pong delay, a sub bass, and bell accents. It fades in over 3 s and out over 6 s.

## Build and render

```bash
npm install
npm run typecheck
FFMPEG_PATH=/path/to/ffmpeg npm run render            # full film -> out/system-design-masterclass-hd.mp4
FFMPEG_PATH=/path/to/ffmpeg npm run render:preview    # first 60 seconds
npx tsx src/still.ts 3 40 500                         # PNG stills at given seconds for layout QA
```

Environment: `CRF` (default 8, libx264 `-preset medium -tune animation`), `OUT`, `WORK` (scratch dir for the WAV).

## Files

- `src/draw.ts`: theme, animated background, panels, nodes, text helpers
- `src/diagrams.ts`: nine animated diagram kinds (flow, fanout, ring, cache, queue, replicas, cap, timeline, grid)
- `src/content.ts`: the curriculum (chapters, lessons, bullets, takeaways)
- `src/scenes.ts`: timeline builder and scene composer
- `src/audio.ts`: soundtrack synthesis
- `src/render.ts`: frame pipe to ffmpeg and final encode
- `src/still.ts`: layout QA stills

Rendered MP4s stay out of Git (`out/` is ignored). Publish them as release assets.

## Scope note

This package is a focused, high-density reference, not a replacement for the 2h35m, 203-lesson verified film in
`system-design-course/`. Lessons are distilled from standard system design practice. The narration of the older film
is not reproduced here; on-screen text carries the content.
