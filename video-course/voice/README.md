# Narration voice

- Piper model: `en_US-joe-medium` (Joe, U.S. English, 22,050 Hz).
- The model is distributed by the npm package `vowel-lab-voices-float@0.1.0` under `CC0-1.0` and is not committed to Git.
- The upstream Piper model card describes the OHF Voice dataset as CC0: https://github.com/rhasspy/piper-samples/blob/master/samples/en/en_US/joe/medium/MODEL_CARD
- Model configuration is vendored here as `joe.onnx.json` from https://github.com/rhasspy/piper-samples/blob/master/configs/en_US-joe-medium.onnx.json.
- The Python `piper-tts` runtime is GPL-3.0-or-later; its separate license does not change the CC0 model or the repository’s CC BY 4.0 content license. No runtime or model binary is bundled in the Git tree.
