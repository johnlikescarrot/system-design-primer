# Masterclass redesign — study record & OpenDesign provenance

This directory carries the **study that grounds the redesign** and the
vendored OpenDesign authoring material used across the redesign work. The
redesigned film itself lives in
[`../definitive-masterclass/`](../definitive-masterclass/README.md) — see its
README for build, verification and publishing.

## What is here

| file | what it is |
| --- | --- |
| [`STUDY.md`](STUDY.md) | every one of the 35 MP4s committed in this repository probed and reviewed (duration, size, resolution, frame rate, codecs, audio, producing source), plus the 243.45 MB release target it was measured against, and the design requirements derived from that study |
| `open-design/` | OpenDesign skill documents (`video-hyperframes`, `motion-design`) vendored verbatim from [`nexu-io/open-design`](https://github.com/nexu-io/open-design) with Apache-2.0 license and `PROVENANCE.json` |
| `assets/fonts/` | Space Grotesk + JetBrains Mono (SIL OFL) used across the canvas pipelines |

## The requirements the study produced (and where they are met)

1. **Animation in every second** — CFR 30 fps with persistent ambient layers;
   measured **3934/3934 seconds animated** in
   [`../definitive-masterclass/out/verification.json`](../definitive-masterclass/out/verification.json).
2. **Background soundtrack, start to finish** — original procedural score
   synthesised in TypeScript; **audible in every second** of the finished film
   (the build now fails on silent gaps).
3. **Knowledge for any large-scale system design / any interview** — 15
   chapters · 134 scenes: method, estimation, edge, data, caching, async,
   protocols, the distributed core, storage, reliability, security, 17 worked
   designs, OO design, interview playbook.
4. **Highest quality, largest file** — 1920×1080 H.264 High, CRF 16, tune
   animation, bt709 · **1,726,939,655 bytes (1.727 GB)**, 7.1× the edition it
   replaces, published to the same release URL through checksum-gated Git Data
   API staging.
5. **Repo delivery conventions** — TypeScript source of truth; large binaries
   staged, never committed; PR-merged collaboration (largest MP4 payloads
   merged first).

## Licensing

- OpenDesign skill documents: Apache-2.0 (see `open-design/LICENSE`).
- Primer-derived educational content: Donne Martin and contributors, CC BY 4.0.
- Fonts: SIL OFL (`assets/fonts/OFL-*.txt`). Original production code: MIT.
