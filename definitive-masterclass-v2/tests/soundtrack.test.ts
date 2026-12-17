import { test } from 'node:test';
import assert from 'node:assert/strict';
import { synthSoundtrack, SAMPLE_RATE } from '../src/soundtrack.js';

function rms(buf: Float32Array, fromSec: number, toSec: number): number {
  let sum = 0, n = 0;
  for (let i = Math.floor(fromSec * SAMPLE_RATE); i < Math.min(buf.length, Math.floor(toSec * SAMPLE_RATE)); i++) {
    sum += buf[i] * buf[i]; n++;
  }
  return Math.sqrt(sum / Math.max(1, n));
}

test('soundtrack is audible in every second and never clips', () => {
  const { left, right } = synthSoundtrack(16);
  for (let sec = 0; sec < 16; sec++) {
    assert.ok(rms(left, sec, sec + 1) > 0.02, `left silent at ${sec}s`);
    assert.ok(rms(right, sec, sec + 1) > 0.02, `right silent at ${sec}s`);
  }
  for (const buf of [left, right]) {
    let peak = 0;
    for (const v of buf) peak = Math.max(peak, Math.abs(v));
    assert.ok(peak <= 0.95, `peak ${peak} too hot`);
    assert.ok(peak > 0.2, 'soundtrack should have body');
  }
});

test('soundtrack is deterministic and stereo-diverse', () => {
  const a = synthSoundtrack(4);
  const b = synthSoundtrack(4);
  assert.equal(a.left[1000], b.left[1000]);
  let diff = 0;
  for (let i = 0; i < a.left.length; i += 997) diff += Math.abs(a.left[i] - a.right[i]);
  assert.ok(diff > 0.01, 'left/right should differ (stereo width)');
});

test('loop boundary is continuous (no click when the loop repeats)', () => {
  const { left } = synthSoundtrack(8);
  const sr = SAMPLE_RATE;
  const before = (rms(left, 7.9, 8.0) + rms(left, 0.0, 0.1)) / 2;
  // sample-to-sample jump across the loop point must not dwarf the signal
  const jumpAtLoop = Math.abs(left[left.length - 1] - left[0]);
  const typicalJump = Math.abs(left[Math.floor(4 * sr)] - left[Math.floor(4 * sr) + 1]);
  assert.ok(jumpAtLoop < typicalJump * 50 + 0.05, `loop jump ${jumpAtLoop} vs typical ${typicalJump}`);
  assert.ok(before > 0.01, 'audio present on both sides of the loop point');
});
