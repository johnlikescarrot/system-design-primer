# System Design Field Guide video

This folder contains the TypeScript source of truth for the 16:9 HyperFrames composition and a local, offline raster-to-MP4 fallback renderer. The generated composition lives in the hidden `.hyperframes-cache/tutorial/` working directory (not committed); the final deliverable is `../system-design-field-guide.mp4`.

## Build

```sh
npx tsx video-src/tutorial.ts
python3 video-src/render_slides.py
```

The TypeScript generator authors 46 HyperFrames-timed chapters (about 6m 42s), a chapter map, the source scene JSON, and the full HTML/GSAP composition. The fallback renderer exports the same scene content as 1920×1080 H.264 at 24 fps. It is fully local once Python Pillow and FFmpeg are available.

The sandbox's Chrome binary could not launch because system NSS/NSPR shared libraries are absent and system package installation is not permitted. Thus the delivered MP4 is the offline-rendered, text-led edition rather than a Chrome-captured animation. The HTML/GSAP composition remains available for a full HyperFrames render on a host with a working Chrome installation. This edition is intentionally silent: all instruction is rendered as on-screen teaching copy; there is no synthesized narration or music.

The course covers the Primer's interview framework and core scalability, availability/consistency, networking, database, caching, asynchronous-work, security, operations, and back-of-envelope concepts; all eight system-design solutions and all six OO-design exercises are represented in the chapter map and film.
