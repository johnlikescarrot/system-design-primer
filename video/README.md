# System Design Masterclass video source

## Deliverable

`../system-design-masterclass.mp4` is a 1280×720, 30 fps H.264 MP4, approximately 3:51. It is a captioned visual tutorial with no audio track. The transcript is `TRANSCRIPT.md`.

## Rebuild

Requires Node.js 20+ and npm. From this directory:

```sh
npm ci
npm run build
```

The TypeScript source (`src/render.ts`) defines the 33-card teaching sequence, emits vector-based slide art, and encodes the MP4 with the pinned FFmpeg installer package. Generated PNG frames are disposable build output. The transcript is generated alongside them.

## OpenDesign handoff

This source is a deterministic TypeScript renderer, not an OpenDesign desktop project. OpenDesign is a collaborative design-agent workspace; its README documents HyperFrames/MP4 authoring as a supported workflow. For an OpenDesign Studio production pass, use this brief and the transcript as the source of truth:

> Create a polished long-form 16:9 educational motion-graphics video titled “Design systems that survive success.” Preserve the 33-chapter instructional order and all technical claims from `TRANSCRIPT.md`. Keep the dark navy / mint / ice palette, high-contrast typography, readable captions, and restrained motion. Animate diagrams (request path, replication, cache-aside, queue/backpressure, multi-region) with progressive reveals; add a calm, professional English narration synchronized to captions, chapter markers, and a subtle licensed music bed. Keep key terms on screen long enough to read. Render H.264 MP4 at 1920×1080, 30 fps, with AAC audio; run a visual and factual QA pass before replacing the current visual-only edition.

The final MP4 in this repository is the reproducible visual edition; it is not narrated and should not be represented as a voiced course.

## Scope and attribution

The tutorial synthesizes the English `README.md` and the solution directory in the System Design Primer repository. It covers the guide’s interview method and worked examples, but no short video can literally cover every possible architecture or guarantee success in every interview. The linked source guide, diagrams, exercises, flashcards, code, and cited references remain the place to go deeper. Repository source: <https://github.com/johnlikescarrot/system-design-primer>.
