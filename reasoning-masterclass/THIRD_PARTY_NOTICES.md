# Attribution and third-party notices

## System Design Primer

Copyright 2017 Donne Martin. Source: https://github.com/johnlikescarrot/system-design-primer at `ae9bbd7b02d90b9866215de185217d33f39ab733`.

Licensed under Creative Commons Attribution 4.0 International: https://creativecommons.org/licenses/by/4.0/ . The original license notice is retained at `../LICENSE.txt`.

This course is an adaptation, not an official edition or endorsement. Changes include rewritten narration, original SVG diagrams, a TypeScript rendering pipeline, corrections to historical examples, introductory extensions, and new exercises. Its original educational content is also made available under CC BY 4.0. Source-linked third-party works and trademarks retain their respective ownership; no endorsement is implied. Original third-party illustrations are not embedded in the rendered course.

## OpenDesign

Source: https://github.com/nexu-io/open-design at `a23b2a34d55db8ffc1159d877993c630c1f55f5f`.

`vendor/od-blank.html` is the unmodified `BLANK_COMPOSITION_HTML` string extracted from `apps/daemon/src/media/hyperframes-scaffold.ts`, licensed Apache-2.0. The upstream LICENSE is retained as `vendor/OPEN-DESIGN-LICENSE`.

The source scaffold file's SHA-256 was verified against the pinned GitHub contents API response: `5d81065acf94bb272a3eb087e2369f74b986fddbbb1dbe610e7e99419f295607`.

At generation time, `build.ts` changes the canvas dimensions to 1280×720, switches GSAP to a local installed copy, inserts timed image/audio clips, and registers a deterministic paused GSAP timeline. The result follows OpenDesign's HyperFrames motion-source conventions. The OpenDesign desktop app and daemon were not executed; the MP4 is an offline FFmpeg export of the same scene assets. This distinction is intentional and not an assertion that a full OpenDesign-native render was verified.

## Runtime dependencies

Exact versions and integrity hashes are in `package-lock.json`. Dependencies are installed, not copied into the source tree for redistribution.

- `espeak-ng` JavaScript/WASM package: GPL-3.0-or-later; upstream https://github.com/ianmarmour/espeak-ng.js . Used as a separate offline synthesis process. Synthesizer code is not embedded in the MP4 or bundled in a release source archive.
- `@resvg/resvg-js`: MPL-2.0; SVG-to-PNG rendering.
- `gsap`: distributed under its own package license (Standard License in the installed package); required locally for the editable HTML composition, not embedded in the MP4. Consult the exact installed package terms before redistributing runtime bundles.
- TypeScript and `tsx`: their upstream package licenses apply.
- FFmpeg binary supplied by Python `imageio-ffmpeg`: FFmpeg build license and linked codecs apply; no executable is distributed in this project. H.264 is rendered with libx264. Review codec/patent obligations for your distribution context.
- DejaVu Sans fonts: the environment's installed fonts are used for rendering. The MP4 contains rasterized glyphs, not redistributed font files.

Generated speech is explicitly synthetic and does not imitate a named person. The remaster's instrumental ambient bed is generated procedurally by the tracked TypeScript source; it contains no sampled third-party recordings or stock footage.
