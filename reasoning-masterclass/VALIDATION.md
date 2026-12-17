# Render validation

- Full video/audio decode: passed on the remastered MP4 and again after chapter-track repair.
- Runtime: **1:15:32.21**; canvas: **1280 × 720**; frame rate: **24 fps** (H.264 High / stereo AAC).
- Size: **98.04 MB** (93.49 MiB), kept below GitHub's 100 MB regular Git-file ceiling for PR delivery.
- Chapters: **23 embedded chapters** with boundaries aligned to the companion chapter list (nearest-second boundaries); all 76 narrated scenes and 714 subtitle cues are retained.
- Animation: seamless 12-second network-edge motion loop composited across the full program; signal packets, low-contrast corner routes and border scan stay outside lesson text.
- Soundtrack: original procedural ambient composition continuously looped and mixed beneath narration for the full program; no third-party music assets.
- Source remains synthetic eSpeak NG narration; captions retain approximate word-proportional timing and are not forced aligned.
- TypeScript typecheck and automated tests pass. The candidate was fully decoded before replacing the tracked deliverable.
- OpenDesign/HyperFrames remains the editable motion-source format. FFmpeg performs this offline mastering export; a native OpenDesign daemon render is not claimed.
- Exact duration, size, checksum, frame rate, soundtrack and motion notes are recorded in `deliverables/validation.json`; SHA-256 is mirrored in `deliverables/SHA256SUMS`.

## Publication caveats

This is a slide-led educational adaptation, not a universal system-design encyclopedia or a guarantee of interview performance. Synthetic voice/music and approximate captions should be reviewed before public release. A pull request updates the repository's tracked master; it does not replace an asset already uploaded to a GitHub Release. Refresh that release asset only after the PR is merged and the final artifact is available.
