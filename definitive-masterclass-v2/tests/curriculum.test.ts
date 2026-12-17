import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PARTS, trailer } from '../src/curriculum.js';
import { speechText, wavDurationSeconds, effectiveDuration } from '../src/narrate.js';
import type { Part } from '../src/types.js';

const KINDS: Set<string> = new Set(['chapter', 'quote', 'bullets', 'flow', 'compare', 'diagram', 'code', 'stats', 'table', 'timeline']);

function checkPart(part: Part): void {
  assert.ok(part.scenes.length > 0, `part ${part.id} has scenes`);
  const seen = new Set<number>();
  for (const [i, scene] of part.scenes.entries()) {
    assert.ok(KINDS.has(scene.kind), `part ${part.id} scene ${i} kind`);
    assert.ok(scene.say && scene.say.trim().length >= 20, `part ${part.id} scene ${i} (${scene.kind}) needs real narration`);
    assert.ok(scene.dur >= 5, `part ${part.id} scene ${i} dur`);
    seen.add(i);
  }
  assert.equal(seen.size, part.scenes.length);
}

test('trailer exercises the engine with full narration', () => {
  checkPart(trailer);
  const kinds: Set<string> = new Set(trailer.scenes.map((s) => s.kind));
  for (const k of ['chapter', 'bullets', 'diagram', 'code', 'stats', 'quote']) {
    assert.ok(kinds.has(k), `trailer missing ${k}`);
  }
});

test('curriculum parts are well-formed with narration on every scene', () => {
  for (const part of PARTS) checkPart(part);
});

test('part ids are sequential and filenames unique', () => {
  const ids = PARTS.map((p) => p.id);
  assert.deepEqual(ids, ids.map((_, i) => i + 1));
  assert.equal(new Set(PARTS.map((p) => p.filename)).size, PARTS.length);
});

test('every Primer topic family is covered somewhere in the full curriculum', () => {
  const all = [...PARTS, trailer].flatMap((p) => p.scenes);
  const hay = all.map((s) => JSON.stringify(s)).join('\n').toLowerCase();
  for (const topic of ['trade-off', 'cap theorem', 'load balanc', 'sharding', 'cache', 'pastebin', 'timeline', 'crawler', 'social graph', 'lru', 'consistent hashing', 'circuit breaker', 'outbox', 'idempotency', 'saga', 'quorum', 'multi-region', 'notification', 'transcode', 'ledger', 'inverted index', 'crdt', 'mock interview', 'geohash', 'auction']) {
    assert.ok(hay.includes(topic), `curriculum missing topic: ${topic}`);
  }
});

test('speechText expands acronyms for the voice', () => {
  assert.match(speechText('Use SQL and NoSQL APIs via DNS'), /sequel/);
  assert.match(speechText('the LRU cache and CAP theorem'), /L R U/);
  assert.match(speechText('10% of QPS'), /percent/);
});

test('wavDurationSeconds reads a synthetic WAV', () => {
  const sr = 8000, secs = 0.5, n = Math.round(sr * secs);
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22); buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 2, 28);
  buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  assert.ok(Math.abs(wavDurationSeconds(buf) - secs) < 1e-6);
});

test('effectiveDuration never undercuts narration or reading time', () => {
  const scene = trailer.scenes[1];
  assert.ok(effectiveDuration(scene, 3) >= scene.dur);
  assert.ok(effectiveDuration(scene, 30) >= 30 + 1.6 - 1e-9);
});
