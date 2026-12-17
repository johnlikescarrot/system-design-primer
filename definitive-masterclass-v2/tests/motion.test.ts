import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  mulberry32, particlesForScene, pulse, sweep, packetOnPath,
  pointAlongPath, pathLength, highlightIndex, underlineSweep,
} from '../src/motion.js';

test('mulberry32 is deterministic for a seed', () => {
  const a = mulberry32(42), b = mulberry32(42);
  for (let i = 0; i < 5; i++) assert.equal(a(), b());
});

test('particles are seeded per scene and always move', () => {
  const p1 = particlesForScene(7);
  const p2 = particlesForScene(7);
  const p3 = particlesForScene(8);
  assert.equal(p1.length, p2.length);
  assert.deepEqual(p1[0], p2[0]);
  assert.notDeepEqual(p1[0], p3[0]);
  for (const p of p1) assert.ok(p.vx > 0, 'particles drift rightward, so every second differs');
});

test('pulse stays in [0,1] and oscillates', () => {
  for (const t of [0, 0.3, 1.7, 5.2]) { const v = pulse(t, 1.3, 0.5); assert.ok(v >= 0 && v <= 1); }
  assert.notEqual(pulse(0, 1), pulse(0.25, 1));
});

test('sweep wraps cleanly', () => {
  assert.equal(sweep(0, 2), 0);
  assert.ok(Math.abs(sweep(1, 2) - 0.5) < 1e-9);
  assert.equal(sweep(2, 2), 0);
  assert.equal(sweep(-0.5, 2), sweep(1.5, 2));
});

test('packets travel the whole path and loop', () => {
  const path = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 50 }];
  assert.equal(pathLength(path), 150);
  assert.deepEqual(pointAlongPath(path, 0), { x: 0, y: 0 });
  assert.deepEqual(pointAlongPath(path, 125), { x: 100, y: 25 });
  const start = packetOnPath(path, 0, 3);
  const mid = packetOnPath(path, 1.5, 3);
  const looped = packetOnPath(path, 3, 3);
  assert.deepEqual(start, { x: 0, y: 0 });
  assert.deepEqual(mid, { x: 75, y: 0 }); // halfway along the 150px path
  const at125 = packetOnPath(path, 2.5, 3); assert.ok(Math.abs(at125.x - 100) < 1e-9 && Math.abs(at125.y - 25) < 1e-9); // 125px at u=5/6
  assert.deepEqual(looped, start);
});

test('highlight cycles through items', () => {
  assert.equal(highlightIndex(0, 1.2, 4), 0);
  assert.equal(highlightIndex(1.3, 1.2, 4), 1);
  assert.equal(highlightIndex(9.7, 1.2, 4), 0);
  assert.equal(highlightIndex(1, 1.2, 0), -1);
});

test('underline sweep stays inside the line', () => {
  for (const t of [0, 0.7, 1.9, 3.3, 8.1]) {
    const seg = underlineSweep(t, 132, 4);
    assert.ok(seg.x >= 0 && seg.x + seg.w <= 132.001, `t=${t} seg=${JSON.stringify(seg)}`);
  }
});
