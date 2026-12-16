# System Design Masterclass video source

This directory contains the TypeScript-authored lesson plan and deterministic MP4 build pipeline for `system-design-masterclass.mp4` (repository root).

## Editorial scope

The approximately 28-minute English visual tutorial is a broad study companion to the English System Design Primer in this repository. Its 112 original, paced lesson cards cover the interview framework; requirements and back-of-the-envelope sizing; performance, latency, throughput, availability, CAP and consistency; DNS, CDNs, load balancing, application boundaries, APIs and transports; relational and NoSQL modeling, SQL tuning, replication, federation, sharding, caching and queues; security, operations, failure recovery; the Primer's worked design families; its object-oriented interview exercises; and selected appendix material, including powers-of-two, latency references, and architecture-study guidance. A text transcript is emitted alongside the MP4. The graphics and restrained ambient instrumental are generated locally; all technical copy remains readable on screen. The video is not a promise that any finite course can guarantee success in every interview; it teaches a reusable method and highlights where requirements change the answer.

## Build

From this directory, with Node.js 22+ on Linux x64 and npm:

```sh
npm ci
npm run typecheck
npm run build
```

The build uses `scenes.ts` as the source of truth, renders original 1280×720 SVG lesson cards, emits a HyperFrames-compatible HTML timeline and metadata into the ignored `.hyperframes-cache/masterclass/` directory, synthesizes a quiet original ambient score, and encodes an H.264/AAC MP4 with the bundled Linux FFmpeg binary. It also writes the transcript to `transcript.md` in this directory. The final MP4 is written to the repository root.

The composition follows the OpenDesign HyperFrames contract (HTML/CSS visual source, `data-composition-id`, clip timing metadata, and a paused GSAP timeline registered as `window.__timelines.main`). OpenDesign's desktop daemon is not part of this repository or the execution environment; the build therefore performs the final deterministic render locally with FFmpeg instead of dispatching through the OpenDesign daemon. The authoring format is ready to inspect or refine in OpenDesign/HyperFrames.

## Source coverage

The lesson plan is grounded in the English README's interview method and topic index, all of its core topic sections and appendices, the English system-design solution READMEs (Pastebin, Twitter/feed, web crawler, Mint, social graph, query cache, sales ranking, and cloud scaling), the key-value/search design material, and all six object-oriented solution exercises. The non-English README translations repeat much of the same material; the tutorial teaches in English rather than duplicating the same lesson in four languages. See the repository's `README.md`, `solutions/`, and `TRANSLATIONS.md` for the complete source and references.
