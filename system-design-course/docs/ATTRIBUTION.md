# Attribution and production licenses

## Educational source and adaptations

**System Design Primer**, copyright 2017 Donne Martin and contributors, is the educational source. The exact input is the 139-file tree at [`ae9bbd7b02d90b9866215de185217d33f39ab733`](https://github.com/johnlikescarrot/system-design-primer/tree/ae9bbd7b02d90b9866215de185217d33f39ab733), a fork of [donnemartin/system-design-primer](https://github.com/donnemartin/system-design-primer).

The upstream material and the adapted curriculum, transcript, captions, study guide, and tutorial film are attributed under **[Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/)**. The unchanged original notice is `../../LICENSE.txt`.

Changes include a new 33-chapter structure, explanatory narration, original logical diagrams, recalculated estimates, interview drills, tested TypeScript examples, and explicitly labeled production extensions and corrections. Historical claims are not presented as current benchmarks. Diagrams are simplified teaching models, not production deployment specifications. This adaptation is not endorsed by the original author or by any company mentioned.

The Japanese, Simplified Chinese, and Traditional Chinese editions and translation credits remain in the original source files. They are parallel study material, not separately narrated translations of this film. Source references and review limitations are in `SOURCE-COVERAGE.md` and `../content/source-review.json`.

## OpenDesign integration

The video is authored in TypeScript using **[nexu-io/open-design](https://github.com/nexu-io/open-design)**'s HyperFrames authoring surface. `../vendor/open-design/provenance.json` pins OpenDesign commit `a23b2a34d55db8ffc1159d877993c630c1f55f5f` and identifies the adapted scaffold and runtime resolver. Its **Apache-2.0** license is retained in `../vendor/open-design/LICENSE`. The pinned HyperFrames runtime is `0.8.231`; the upstream integration used `0.8.1`. The standalone adapter avoids needing the full OpenDesign desktop monorepo.

The original production glue in `src/`, `scripts/`, and `tests/` is MIT licensed under `../LICENSE-CODE.txt`, except attributed upstream-derived portions. This does not relicense the Primer-derived teaching content or the vendored dependencies.

## Synthetic narration

Narration is generated locally, not recorded by a human lecturer. It uses Kokoro-82M, the quantized ONNX model redistributed by `kokoro-q8-shards@1.0.0` from `onnx-community/Kokoro-82M-v1.0-ONNX`, with `kokoro-onnx@0.6.1`. The model package identifies **Apache-2.0** licensing. Model weights are reconstructed in the ignored cache, not committed to this repository.

- Model SHA-256: `fbae9257e1e05ffc727e951ef9b9c98418e6d79f1c9b6b13bd59f5c9028a1478`.
- Voice: Kokoro `af_heart`, originally distributed with `kokoro-js@1.2.1`; its Apache-2.0 notice is retained in `../vendor/kokoro/KOKORO-JS-LICENSE`.
- Voice SHA-256: `d583ccff3cdca2f7fae535cb998ac07e9fcb90f09737b9a41fa2734ec44a8f0b`.
- Speech speed: `0.96`; mono 24 kHz. The existing verified release used narration only. The pending TypeScript remaster synthesizes an original, loop-safe ambient pad in `src/audio.ts`; it uses no sampled music or third-party composition. Its final mix keeps the bed quiet beneath speech. The release is not updated until that full remaster passes the media and browser gates.

## Other production dependencies

Dependencies are installed rather than copied into Git. Consult the locked packages for their complete notices and terms:

| Component | Role | Package notice |
|---|---|---|
| HyperFrames, Puppeteer | Deterministic composition clock and Chromium capture | Apache-2.0 |
| GSAP 3.14.2 | Paused, seekable animation timeline | GSAP Standard License; not MIT/Apache |
| DM Sans, IBM Plex Mono | Locally bundled composition fonts | SIL Open Font License 1.1 |
| Chromium / `@sparticuz/chromium` | Headless browser | Chromium third-party notices / wrapper MIT |
| Kokoro ONNX, ONNX Runtime, NumPy, SoundFile, eSpeak NG | Local inference and phonemization | Respective package and model licenses; eSpeak NG is GPL licensed |
| FFmpeg with libx264 / FFprobe | H.264/AAC encoding, muxing, and media validation | GPL/LGPL and codec-specific terms as configured; binaries are not vendored here |
| Pillow | Static source-asset inspection | HPND/Pillow license |
| TypeScript, tsx, Node.js | Authoring and orchestration | Respective Apache-2.0/MIT notices |

The licenses of production tools do not automatically determine the license of the rendered educational film. This inventory is attribution information, not legal advice or a codec-patent clearance.
