#!/usr/bin/env python3
"""Offline Piper worker. TypeScript supplies jobs; each sentence gets exact timing."""
import argparse
import json
import sys
import wave
from pathlib import Path

from piper import PiperVoice, SynthesisConfig

parser = argparse.ArgumentParser()
parser.add_argument('--model', required=True)
parser.add_argument('--config', required=True)
parser.add_argument('--jobs', required=True)
parser.add_argument('--output', required=True)
args = parser.parse_args()

jobs = json.loads(Path(args.jobs).read_text(encoding='utf-8'))
output = Path(args.output)
output.mkdir(parents=True, exist_ok=True)
voice = PiperVoice.load(args.model, config_path=args.config)
config = SynthesisConfig(length_scale=1.18, noise_scale=0.5, noise_w_scale=0.333, normalize_audio=True, volume=0.82)
rate = voice.config.sample_rate
lead, gap, tail = 0.45, 0.30, 0.75

def silence(seconds):
    return bytes(round(rate * seconds) * 2)

for job in jobs:
    target = output / f'{job["id"]}.wav'
    timing = output / f'{job["id"]}.json'
    if target.exists() and timing.exists():
        continue
    segments = []
    elapsed = lead
    with wave.open(str(target), 'wb') as wav:
        wav.setframerate(rate)
        wav.setsampwidth(2)
        wav.setnchannels(1)
        wav.writeframes(silence(lead))
        for index, sentence in enumerate(job['sentences']):
            start = elapsed
            chunks = list(voice.synthesize(sentence['speech'], config))
            if not chunks:
                raise RuntimeError(f'No audio for {job["id"]}: {sentence["text"]}')
            for chunk in chunks:
                wav.writeframes(chunk.audio_int16_bytes)
                elapsed += len(chunk.audio_int16_bytes) / (rate * 2)
            segments.append({'text': sentence['text'], 'start': round(start, 4), 'end': round(elapsed, 4)})
            if index != len(job['sentences']) - 1:
                wav.writeframes(silence(gap))
                elapsed += gap
        wav.writeframes(silence(tail))
        elapsed += tail
    timing.write_text(json.dumps({'id': job['id'], 'duration': round(elapsed, 4), 'segments': segments}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'{job["id"]}: {elapsed:.2f}s', flush=True)
