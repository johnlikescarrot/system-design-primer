import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SCORE_SAMPLE_RATE, SCORE_SECONDS, scoreSample, writeOriginalScore } from '../src/music-score.js';

test('score is deterministic, stereo, non-silent, and has safe headroom', () => {
  for (const t of [0, 0.125, 7.5, 14.99, 15, 29.75, 44.8, 59.99]) {
    const a = scoreSample(t), b = scoreSample(t);
    assert.deepEqual(a, b);
    assert.ok(a.every(Number.isFinite));
    assert.ok(a.every(x => Math.abs(x) <= 0.45));
  }
  const energy = Array.from({ length: 240 }, (_, i) => scoreSample(i / 4_800)[0] ** 2).reduce((a, b) => a + b, 0);
  assert.ok(energy > 0.01);
});

test('60-second score has a smooth loop seam', () => {
  const step = 1 / SCORE_SAMPLE_RATE;
  const before = scoreSample(SCORE_SECONDS - step), after = scoreSample(step);
  assert.ok(Math.abs(before[0] + after[0]) < 0.0015);
  assert.ok(Math.abs(before[1] + after[1]) < 0.0015);
});

test('written score is 48 kHz stereo PCM with the advertised full loop duration', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'masterclass-score-'));
  try {
    const path = join(dir, 'score.wav');
    await writeOriginalScore(path);
    const wav = await readFile(path);
    assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
    assert.equal(wav.toString('ascii', 8, 12), 'WAVE');
    assert.equal(wav.readUInt16LE(22), 2);
    assert.equal(wav.readUInt32LE(24), SCORE_SAMPLE_RATE);
    assert.equal(wav.readUInt32LE(40), SCORE_SECONDS * SCORE_SAMPLE_RATE * 4);
    assert.equal((await stat(path)).size, 44 + SCORE_SECONDS * SCORE_SAMPLE_RATE * 4);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
