# Third-party notices

The film and its sources are released under **CC BY 4.0**, matching
[The System Design Primer](https://github.com/donnemartin/system-design-primer)
by Donne Martin. Original text, diagrams, score and code in this directory are the
adapter's work.

## Source material

- **The System Design Primer**, Donne Martin, 2017 — CC BY 4.0.
  https://github.com/donnemartin/system-design-primer
  Adapted, reorganised, rewritten and extended; scene-level provenance is shown on
  screen and listed in the transcript.

## Tooling and workflow

- **OpenDesign** (nexu-io) — Apache-2.0. The scene grammar, motion vocabulary and
  offline-export workflow follow `opendesign-video/open-design/skills`.
  https://github.com/nexu-io/open-design
- **HyperFrames** (heygen-com) — Apache-2.0. Composition conventions inherited from the
  repository's earlier HyperFrames editions.
- **GSAP** — GreenSock standard "no charge" licence; the web preview of this project's
  motion vocabulary uses the vendored copy in `../opendesign-video`.

## Runtime dependencies

- **@napi-rs/canvas** — MIT. Skia bindings used as the deterministic offline rasteriser.
- **@ffmpeg-installer/ffmpeg**, **@ffprobe-installer/ffprobe** — LGPL/GPL builds of
  FFmpeg (John Van Sickle static build), invoked as an external process. FFmpeg is not
  linked into the film; H.264 encoding uses libx264 (GPL) under FFmpeg's GPL build.
- **tsx**, **TypeScript** — MIT / Apache-2.0.
- **wawoff2** — MIT. Used only at build time to convert fonts.

## Fonts

Converted from the `@fontsource` distributions (SIL Open Font License 1.1):

- **Inter** — Rasmus Andersson, OFL 1.1.
- **JetBrains Mono** — JetBrains, OFL 1.1.
- **Space Grotesk** — Florian Karsten, OFL 1.1.

The converted TTFs in `assets/fonts/` are redistributed under the same OFL 1.1 terms.
The OFL permits bundling with a document or video; the fonts are not sold separately.

## Music

The score is original and procedurally synthesised by `src/music.ts` in this repository.
No samples, loops or third-party recordings are used.
