# System Design Masterclass — video project

A timed, silent, 16:9 visual tutorial authored with **TypeScript + HyperFrames**. OpenDesign documents HyperFrames as its agent-native motion-graphics workflow; this project uses the HyperFrames HTML/CSS/GSAP composition format and keeps the TypeScript storyboard and renderer editable. The project includes the rendered MP4, HTML composition, complete storyboard JSON, presenter transcript, and WebVTT chapter markers. The teaching sequence synthesizes the English System Design Primer, its study guide and topic index, worked designs, OOD exercise set, and additional interview-question catalog; see `../../README.md` and `../../solutions/` for the detailed source.

## Rebuild

Requirements: Node.js 22.19+, npm, and the dependencies in the repository root. Rendering uses FFmpeg/FFprobe (the Linux x64 build-time packages are installed as optional dependencies; on another platform, make system `ffmpeg` and `ffprobe` available on `PATH`). The checked-in output is `system-design-masterclass.mp4` (1280×720, 24 fps, H.264). The nested HTML composition and TS generator are the editable source of truth.

```bash
npm ci
npm run build:video
npm run check:video
npm run render:video
```

The TypeScript renderer draws the storyboard with Canvas, creates deterministic dissolve frames, and encodes locally through FFmpeg. It does not need a browser, TTS service, external media, APIs, or network access. For an interactive authoring workflow, the HyperFrames composition can also be opened in HyperFrames Studio or rendered with its CLI on a machine with Chrome and FFmpeg installed.

The generator copies the pinned GSAP runtime into `video/readalong/assets/`; the composition has no CDN dependency.

## Design notes

- 16:9 landscape, dark editorial visual system, legible text, animated chapter cards and lightweight flow diagrams.
- Video is intentionally silent; all teaching points are on screen. `transcript.md` includes the longer presenter notes for each scene.
- `storyboard.json` is the structured source for every scene, timing, teaching point, flow, and presenter note.
- The film is an educational synthesis, not a guarantee of interview success or a substitute for checking current system behavior, standards, and vendor documentation.
- Attribution: based on **The System Design Primer by Donne Martin**, licensed under **Creative Commons Attribution 4.0 International (CC BY 4.0)**; see `../../LICENSE.txt`. This video is an original educational adaptation. HyperFrames is distributed under Apache-2.0; its name is used here to identify the authoring format.
