# System Design / Field Manual

An independent, English-language, 1920×1080 MP4 course based on [The System Design Primer](https://github.com/johnlikescarrot/system-design-primer), authored in TypeScript through the [nexu-io/open-design](https://github.com/nexu-io/open-design) HyperFrames/GSAP workflow. The final deliverable is a narrated H.264/AAC MP4 with burned-in English captions, an optional embedded English subtitle track, and eight chapter markers. It is not a recording of a live interview and does not claim to represent any company’s current architecture.

## Output

| File | Contents |
| --- | --- |
| `output/system-design-field-manual.mp4` | Complete course, 73 scenes across eight modules |
| `output/chapters/*.mp4` | Independently playable chapter MP4s, with English subtitles |
| `output/captions.srt` / `output/captions.vtt` | English subtitles for the full course |
| `output/transcript.md` | Full narration and per-scene source references |
| `output/source-index.md` / `output/source-inventory.json` | Preserved links, headings and file inventory from the primer |
| `output/chapters.txt` / `output/chapters.json` | Human-readable and machine-readable chapter markers |
| `output/scenes.csv` | Per-scene start/end times and module IDs |
| `output/manifest.json` | Exact file sizes, SHA-256 hashes, probe data and descending chapter sizes |

## Curriculum

1. **01 / The field manual & interview method**: orientation, requirements, back-of-envelope estimation, core components and the scaling loop.
2. **02 / Availability & infrastructure**: performance, latency/throughput, CAP, consistency, availability, DNS, CDN, load balancing, reverse proxies and application tiers.
3. **03 / Data, caching & asynchronous work**: SQL/ACID, replication, federation/sharding, SQL tuning, NoSQL, caches and queues.
4. **04 / Protocols, security & reliability**: TCP/UDP, HTTP, RPC/REST, security, observability and data integrity.
5. **05 / Worked systems I**: Pastebin/Bitly, Twitter timelines and search, a web crawler and Mint.
6. **06 / Worked systems II**: social graph shortest paths, a key-value query cache, Amazon sales rank and iterative scaling on AWS.
7. **07 / Object-oriented interview design**: the method plus call center, deck of cards/blackjack, hash map, LRU cache, online chat, parking lot and a circular-array extension.
8. **08 / Interview drills & field references**: communication, modern prompts, distributed patterns, object storage, key-value stores, recommendations, trends, search, social systems, exchanges, company architectures, real-world architectures, historical latency numbers and a study plan.

The source README, worked solutions, notebooks, image diagrams, translations and flash-card metadata were studied. The English source is authoritative; the video is an independent adaptation. It includes all eight worked system-design exercises and all six completed object-oriented notebooks. The circular-array exercise is identified as an extension because the source only provides a contribution stub. The final course is 8,775 narration words across 73 scenes; narration synthesis produced 64.6 minutes (exact timings are in `output/chapters.json`).

## Reproduce locally

Requires Node 22.12+ and Python 3.10+ with `venv`. The tested configuration is Linux x64. Chromium, FFmpeg/FFprobe and the voice model are installed via npm; Piper is installed via pip. The model is not committed to Git.

```bash
cd video-course
npm ci
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
npm run assets
npm run audio
npm run build
npm test
npm run lint
npm run render
npm run package
npm run preview
```

`npm run preview` binds to `0.0.0.0:4173` (override `PORT`). The preview supports MP4 range requests and chapter seeking. `npm run audio` caches completed scenes; `npm run render` caches screenshot frames by composition hash. `FFMPEG_PATH`, `FFPROBE_PATH`, `CHROME_PATH`, `PYTHON`, `PIPER_MODEL` and `AUDIO_WORKERS` can override defaults. `npm run build` writes a standalone HyperFrames project under `.work/`; `npm run render` captures the authored GSAP timelines through Chromium and assembles the output through FFmpeg. Generated compositions, audio, fonts and frames stay in `.work/` and are not committed; the final output is intentionally tracked when it fits GitHub’s normal 100 MB file limit.

## Credits and licensing

- [The System Design Primer](https://github.com/johnlikescarrot/system-design-primer), originally by **Donne Martin**, copyright 2017; [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). This course is an independent adaptation: original diagrams were studied, material was reorganized and expanded into a narrated TypeScript course, and the visual design is original. Source paths/anchors are shown in each scene and the transcript. The repository’s `LICENSE.txt` contains the applicable license.
- [nexu-io/open-design](https://github.com/nexu-io/open-design) and [HyperFrames](https://github.com/heygen-com/hyperframes): Apache-2.0; GSAP: GreenSock standard no-charge license; fonts: SIL Open Font License 1.1.
- Piper Joe medium narration: CC0-1.0, OHF Voice dataset, via `vowel-lab-voices-float`; see `voice/README.md`. Piper Python runtime: GPL-3.0-or-later; it is an external build dependency, not bundled with the MP4.

The video’s MP4 is the deliverable, not a substitute for practicing live; no course can guarantee interview outcomes. Numerical latency examples are historical and are explicitly framed as relative orders of magnitude, not current hardware benchmarks.
