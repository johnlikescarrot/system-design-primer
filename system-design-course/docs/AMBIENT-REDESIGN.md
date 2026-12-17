# Motion and soundtrack refresh

This branch updates the TypeScript/OpenDesign source for the next verified masterclass render. **It does not overwrite or claim to have replaced the currently published release until a complete render, media validation, and checksum-gated upload succeed.** The live MP4 remains the 2 h 35 min 44 s version documented in `output/RELEASE-NOTES.md` until that gate is passed.

## Render changes

- Every lesson scene now includes a low-contrast, seek-deterministic orbit/network pulse. The orbit is computed from the composition time, so scrubbing and repeated seeks produce the same image.
- The sparse VFR schedule keeps the original 24 fps lesson entrances and adds four ambient-motion samples per second throughout explanatory holds. The whole course is not blindly converted to 24 fps; that would create hundreds of thousands of redundant frames, greatly inflate processing and storage, and would not improve a static diagram.
- A new original, deterministic stereo pad is synthesized in TypeScript. Its 32-second loop uses phase-quantized notes and a soft chord transition, has no borrowed samples, and is repeated continuously by FFmpeg for the full duration.
- The score is side-chain ducked under speech. The final mix targets 48 kHz stereo AAC at 160 kb/s and −16 LUFS / −3.5 dBTP; the verifier checks the complete mix for decode errors and digital-silence gaps.
- HyperFrames/OpenDesign handoff compositions carry the same loop as an explicit looping audio element, in addition to their narration track.

## Rebuild and acceptance

From `system-design-course/`, install the pinned npm and Python dependencies, then run:

```sh
npm run typecheck
npm test
npm run build
npm run narrate
npm run build -- --final
npm run render
npm run verify -- --layout
npm run verify:browser
```

The completed MP4 and all companion reports must be newly generated and verified before staging it with `npm run release:stage`. Do not publish the pre-refresh SHA-256 as if it described this render. The release uploader reconstructs and checksums the staged media before replacing the existing release asset.

The final design intentionally optimizes visual clarity, audio intelligibility, repeatable rendering, and verified quality—not byte count for its own sake. Four samples per second are for persistent ambient motion; the title/lesson entrance animations remain 24 fps.
