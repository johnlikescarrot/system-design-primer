# System Design Field Guide video

A 4:39, 1280×720, 24 fps H.264/MP4 visual tutorial built from a TypeScript scene source. It condenses the English primer's interview method and major architecture topics into 30 readable slides. The MP4 is `output/system-design-field-guide.mp4`.

## Rebuild

Requirements: Node.js 20+, Python 3 with venv, and internet access to install dependencies. From the repository root:

```sh
python3 -m venv .venv-video
.venv-video/bin/pip install imageio-ffmpeg
cd video
npm ci
npm run render
```

The renderer uses TypeScript (`src/render.ts`), Sharp to rasterize slide SVGs, and FFmpeg from `imageio-ffmpeg` to encode H.264. Generated PNG frames are reproducible intermediates and intentionally not checked in. The source has been written to make it straightforward to add sections and regenerate the MP4.

## Scope and source

The content is based on the repository's `README.md` (interview workflow, capacity estimation, performance/scalability, availability/consistency, DNS/CDN/load balancing, databases, caching, asynchronous work, protocols, and security) and its linked solution examples (URL shortener, Twitter/social feed, crawler, and query caching). It is a concise visual primer, not a complete substitute for the full guide, detailed case-study solutions, or interview practice. It does not claim to cover every possible system or guarantee interview outcomes. The slides are text-led and currently have no narration or soundtrack.

OpenDesign (`nexu-io/open-design`) describes itself as a collaborative design-agent workspace rather than a TypeScript video-rendering SDK. This deliverable uses a standalone TypeScript renderer and does not claim to have run inside OpenDesign. The project can be imported into or iterated on with a design workspace, but no OpenDesign-specific API was available or required for rendering.
