# Design notes: the definitive edition

The film is a single deterministic render. Given the same sources, the same pixels come
out; there is no browser capture, no random flicker, and no per-scene hand animation in
an editor. This document explains the system well enough to extend it.

## 1. Why a new engine

The earlier editions in this repository used three different pipelines: SVG stills at
5 fps, HyperFrames compositions captured through Chromium, and narrated slide decks.
Each one had a structural limitation for this brief:

- **SVG stills** cannot animate inside a second, and re-rasterising text per frame is slow.
- **Chromium capture** is accurate but expensive per frame and adds ~40 s of cold start;
  a 65-minute 30 fps film would spend hours just in the compositor.
- **Narration-led decks** make the picture a function of the audio, which makes dense
  motion design impossible to keep in sync.

This edition writes frames directly with Skia (`@napi-rs/canvas`) and streams raw RGBA
into libx264. A frame costs ~25–30 ms including rasterisation, and the whole picture is
a pure function of `(scene, t)`.

## 2. Scene model

`src/types.ts` defines thirteen visual grammars. Content declares *what* to show;
the renderer decides *how* it moves.

```ts
{ kind: 'diagram', nodes: [...], edges: [...], note: '…' }
{ kind: 'sequence', actors: [...], messages: [...] }
{ kind: 'matrix', axisX: [...], axisY: [...], cells: [...] }
```

Chapters supply a tone (`blue`, `cyan`, `violet`, `amber`, `emerald`, `rose`, `slate`),
which drives the aurora, the chrome accents, the node glows and the caption rail. A
chapter therefore reads as a place, not just a title.

## 3. Motion architecture

Every frame is drawn in four passes:

1. **Ambient** (`background`): pre-baked base (gradient, vignette, dot lattice, static
   grain), quarter-resolution aurora upscaled, perspective floor grid, drifting contour
   lines, dust motes, a nine-second light sweep.
2. **Content** (`drawVisual`): entry transitions are staggered by 60–160 ms; persistent
   motion continues inside the scene (packets along edges, pulsing node rails, counters,
   typewriter cursors, orbiting rings, sheen bands).
3. **Chrome** (`chrome`): monogram, chapter capsule, scene rail, caption glass with a
   travelling sheen, word-by-word caption reveal, progress ticks, scene wipe.
4. **Overlay**: end-credit fade in the last three seconds.

Everything that moves is driven by `t` (absolute seconds) or scene-local progress, so no
frame can be static by construction. The caption sheen alone changes ~230 k pixels
continuously; the aurora and contour layers cover the full frame.

### Easing

`easeOutCubic`, `easeOutQuint`, `easeOutExpo`, `easeOutBack` and `easeInOutCubic` are
used deliberately: expo for large entrances, back for cards and medallions, quint for
progress rails, cubic for text. No bounce or elastic curves — they read as playful in a
technical film.

### Layout discipline

- Content lives between `y=118` (heading) and `y=840` (caption bar).
- Diagrams normalise their `row`/`col` keys to a unique grid, then centre vertically;
  edges are anchored to box boundaries so lines never disappear under a node.
- Edge labels are placed after nodes, avoiding box interiors, with a dark pill behind.
- Text is wrapped with measured widths and a `maxLines` guard, so a long sentence cannot
  overflow a card.
- Numbers are tabular where they matter (mono for clocks, counters, latencies).

## 4. Score

`src/music.ts` synthesises the soundtrack offline, bar by bar:

- **Harmony** — four-chord progressions per chapter, each chapter in its own key and
  tempo (74–90 BPM); pads with two detuned voices per chord tone plus a shimmer partial.
- **Bass** — a sub drone that never stops, so the mix is continuous even in breakdowns.
- **Rhythm** — soft kick, brushed hat and a 16th-note plucked arpeggio that appears as
  intensity rises through each chapter.
- **Melody** — FM-ish bells at phrase ends, panned and delayed.
- **Transitions** — a filtered-noise riser in the last three seconds of every chapter.
- **Master** — ping-pong delay send, soft saturation, per-block streaming into AAC.

Arrangement density follows a chapter arc (sparse intro → groove → breakdown → lift), so
the music tracks the teaching rather than looping underneath it. The mux normalises to
−16 LUFS with a −1.5 dBTP ceiling.

## 5. Verification

`src/render.ts` samples a 200 k-point lattice every frame and compares each frame against
the frame 100 ms earlier. Per second it records:

- the maximum mean absolute delta (motion energy),
- the share of samples that changed (coverage),
- whether the second clears the documented threshold.

`src/verify.ts` re-probes the shipped file, decodes the audio, and asserts per-second
coverage of both motion and sound. The report is written to `out/verification.json`, and
the raw per-second series to `out/motion.json`.

## 6. Performance notes

Measured on a 2 vCPU container:

| Pass | Cost |
|---|---|
| Ambient background | ~22 ms/frame (after caching: originally 120 ms) |
| Content + chrome | ~7 ms/frame |
| x264 `faster`, CRF 17, 1080p30 | ~66 ms/frame (15.1 fps end to end) |
| Score synthesis | ~3 min for 65 minutes of audio |
| Picture pass, measured | 130.2 min for 118,020 frames |
| Mux (faststart rewrite of the 1.5 GB master) | ~3 min |
| Full film | 2 h 10 min + mux |

The container averages 3.11 Mbit/s at CRF 17 with a 3.6 Mbit/s VBV ceiling: flat UI
fields, large text and slow gradients are cheap in H.264, so the quality-first encode
still fits comfortably inside a release-sized asset. Raising CRF 17 to 14 increased the
picture pass by roughly a fifth and grew the file by more than half without a visible
difference at 1080p playback; CRF 17 is the point where the encode stops being the
limiting factor.

The single most valuable optimisation was discovering that Skia records drawing commands
and rasterises lazily on readback: the pixel copy looked like the bottleneck, but the
real cost was the full-resolution aurora, grain overlay and per-dot grid. Baking the
static layers, moving the aurora to quarter resolution and dropping the per-frame grain
composite took the frame from 120 ms to 28 ms.

## 7. Extending it

To add a chapter:

1. Create `src/content/partD.ts` with `Scene[]` (id prefix must match the chapter).
2. Add a `ChapterMeta` entry in `src/curriculum.ts` with a tone.
3. Run `npx tsx src/curriculum.ts` — it validates ids, captions, durations and sources.
4. Add `--limit` renders and stills for review, then rebuild.

To add a visual grammar: extend the `Visual` union, add a renderer in `src/visuals.ts`,
and keep every persistent element a function of `t`.
