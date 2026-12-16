# System Design Primer — Masterclass Video (TypeScript + OpenDesign → MP4)

Comprehensive tutorial video covering the **entire** [System Design Primer](https://github.com/johnlikescarrot/system-design-primer):
how to design **ANY** large-scale system and prepare for **ALL** system design interviews.

## What this is

- **34 slides, ~19 minutes, 1280×720 H.264 MP4** with burned-in subtitles, diagrams, and takeaways
- Full coverage: foundations (CAP, consistency, availability) → building blocks (DNS, CDN, LB, proxy,
  microservices, RDBMS/NoSQL, cache, async, TCP/UDP/RPC/REST, security) → 8 system designs
  (Pastebin, Twitter, Web Crawler, Mint, Social Graph, Query Cache, Sales Rank, Scaling on AWS)
  → 6 OOD problems → real-world architectures → interview playbook → appendix/resources
- **TypeScript** authoring (`src/script.ts` = single source of truth for slides + narration)
- **OpenDesign** workflow: `video-shortform` + `hyperframes` plugins, `DESIGN.md` visual identity
  (Swiss Pulse / dark-premium), `hyperframes/index.html` HTML composition, MP4 export

## Build

```bash
cd video-tutorial
npm install
# ffmpeg via pypi (allowed host) — provides H.264 encoder binary:
pip install --break-system-packages imageio-ffmpeg
npm run build
# → output/system-design-primer-masterclass.mp4
# → output/transcript.md, output/chapters.md, output/manifest.json
```

- Slides render as SVG → PNG via `sharp` (npm registry), then concat + encode via `ffmpeg`
  (resolved from `$FFMPEG_PATH` → `imageio_ffmpeg` → PATH → `node_modules/.bin/ffmpeg`)
- To add narration: drop `output/audio/voiceover.mp3` and re-run `npm run build` (auto-mixed to AAC)

## Files

| Path | Purpose |
|---|---|
| `DESIGN.md` | OpenDesign visual identity (HyperFrames gate) |
| `src/script.ts` | All 34 slides: bullets, diagrams, durations, narration |
| `src/render.ts` | SVG slide + diagram renderer (sharp) |
| `src/build.ts` | Orchestrator: frames → MP4 + transcript + manifest |
| `hyperframes/` | OpenDesign HyperFrames composition (HTML → MP4 preview) |
| `output/system-design-primer-masterclass.mp4` | **Final deliverable (MP4)** |
| `output/transcript.md` | Full narration transcript with timestamps |
| `output/chapters.md` | Chapter timestamps |
| `output/manifest.json` | Video files ordered largest → smallest (MB) |

## OpenDesign provenance

- Upstream: https://github.com/nexu-io/open-design (Apache-2.0)
- Templates used: `design-templates/video-shortform` (shot planning), `design-templates/hyperframes`
  (HTML composition + GSAP), `skills/remotion` (programmatic video pattern)
- This repo implements the same contract in TypeScript so the video builds reproducibly
  without the OpenDesign daemon: SVG is source of truth → PNG frames → ffmpeg MP4.

## Source coverage (Primer README)

Every section of `../README.md` is covered: Motivation, Study Guide, Interview Framework
(4 steps + back-of-envelope), Performance/Scalability, Latency/Throughput, CAP, Consistency,
Availability, DNS, CDN, Load Balancer, Reverse Proxy, Microservices, RDBMS, NoSQL, Cache,
Asynchronism, Communication, Security, Appendix, plus all 8 `solutions/system_design/*`
and all 6 `solutions/object_oriented_design/*`.
