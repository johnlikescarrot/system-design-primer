# Preserved visual-only tutorials

Moved from the shared `video/` package while reconciling PR #10. The original generated MP4s, transcripts, and `readalong/` implementation remain at their published paths. Rebuild this preserved package from `video/legacy-visual/`; its root and executable paths were adjusted for that move.

This folder holds two TypeScript-authored, text-led tutorials and their reproducible render sources. The comprehensive masterclass is a longer companion to the repository's existing concise videos; none claims to replace the full Primer, detailed solution write-ups, or interview practice.

## Comprehensive masterclass

`../../system-design-primer-masterclass.mp4` is a 27:59 English visual tutorial with 112 original paced lesson cards, 1280×720 H.264 video at 30 fps, AAC ambient instrumental audio, and no spoken narration. The on-screen teaching text is also in [`masterclass-transcript.md`](../masterclass-transcript.md).

It covers the interview framework; requirements and back-of-the-envelope sizing; performance, latency, throughput, availability, CAP and consistency; DNS, CDNs, load balancing, application boundaries, APIs and transports; relational and NoSQL modeling, SQL tuning, replication, federation, sharding, caching and queues; security, operations, failure recovery; the Primer's worked design families; its object-oriented interview exercises; and selected appendix material, including powers-of-two, latency references, and architecture-study guidance. The video teaches a reusable method and highlights how requirements change an answer; it does not promise success in every interview.

### Rebuild the comprehensive masterclass

Requirements: Node.js 22+ on Linux x64 and npm. From this directory:

```sh
npm ci
npm run typecheck
npm run build
```

`src/scenes.ts` is the source of truth. The build renders original SVG lesson cards, emits a HyperFrames-compatible HTML timeline and metadata in ignored `.hyperframes-cache/masterclass/`, synthesizes a restrained original ambient score, and encodes the MP4 with the bundled local FFmpeg binary. It also regenerates `masterclass-transcript.md` and writes the final MP4 to the repository root. Use `npm run build -- --preview` for a four-scene render smoke test.

The authoring source follows the OpenDesign HyperFrames composition conventions (HTML/CSS visuals, timing attributes, and a paused GSAP timeline registered as `window.__timelines.main`). OpenDesign's desktop daemon is not present in this execution environment, so final MP4 encoding is performed locally with FFmpeg rather than dispatched through that daemon. The project can be inspected or further refined in OpenDesign/HyperFrames.

## Existing concise field guide

`../output/system-design-field-guide.mp4` is the earlier, approximately 4:39, 30-slide 1280×720 guide with no narration or soundtrack. Its source is [`src/render.ts`](src/render.ts); run `npm run render` to regenerate it. It uses `imageio-ffmpeg`; see its script and earlier build notes for the optional Python helper setup.

## Source coverage

The comprehensive lesson plan draws on the English README's interview method, topic index, core topic families, and selected appendix material; all English system-design solution READMEs (Pastebin, Twitter/feed, web crawler, Mint, social graph, query cache, sales ranking, and cloud scaling); the key-value/search design material; and all six object-oriented solution exercises. The non-English README translations repeat much of the same material; this tutorial teaches in English rather than duplicating the lesson in four languages. Consult the repository's `README.md`, `solutions/`, and `TRANSLATIONS.md` for the complete source and references.
