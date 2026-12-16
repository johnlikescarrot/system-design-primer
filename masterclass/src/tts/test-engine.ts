import { KokoroEngine, KOKORO_SAMPLE_RATE } from './kokoro.js';
import { encodeWav } from './wav.js';
import { writeFileSync } from 'node:fs';

const engine = await KokoroEngine.create({ speed: 0.95, threads: 2 });
const t0 = Date.now();
const audio = await engine.synthesize('Every system design interview starts with the same move: turn an open question into a contract. Who are the users, what are they doing, and how much traffic must the system absorb?');
const dt = (Date.now() - t0) / 1000;
const dur = audio.length / KOKORO_SAMPLE_RATE;
let peak = 0, sum = 0;
for (const s of audio) { peak = Math.max(peak, Math.abs(s)); sum += s * s; }
console.log(`audio=${dur.toFixed(2)}s synth=${dt.toFixed(2)}s RTF=${(dt/dur).toFixed(2)} peak=${peak.toFixed(3)} rms=${Math.sqrt(sum/audio.length).toFixed(4)}`);
writeFileSync('/tmp/test-engine.wav', encodeWav(audio, KOKORO_SAMPLE_RATE));
await engine.dispose();
