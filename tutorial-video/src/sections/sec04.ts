import type { CanvasRenderingContext2D as Ctx } from '@napi-rs/canvas';
import { sceneHeader } from '../chrome';
import {
  P, sans, mono, rgba, panel, roundRect, line, arrow, text, measure, packet, fmt,
  ent, withEnt, flowRow, callout, chips, table, columns, bigStat, bullets, codeBlock,
  ease, tw, lerp, prog, clamp, pulse,
} from '../kit';
import { caps, type SceneModel } from '../types';

const K = 'Caching';

/* ---------- 1. Where caches live ---------- */
const levels: SceneModel = {
  id: 'cache-levels', section: K, kicker: 'Caching', title: 'Where caches live',
  duration: 22,
  captions: caps(
    0.4, 'Caching improves page load times and reduces load on servers and databases. Databases like an even distribution of reads; a cache in front absorbs uneven loads and spikes.',
    8.6, 'Caches can live on the client, in a CDN, in the web server or reverse proxy, inside the database, or in the application as in-memory stores like Memcached and Redis.',
    15.6, 'Cache at the object level rather than by database query: complex queries are hard to invalidate, and one changed cell can invalidate many cached queries.',
    20.6, 'Avoid file-based caching — it makes cloning and auto-scaling harder.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'CACHE', title: 'Where caches live', deck: 'Five places a cache can sit — and what each one is good at.' });
    // layered stack
    const layers = [
      { name: 'Client', sub: 'browser or OS cache', c: P.amber, ex: 'HTTP cache' },
      { name: 'CDN', sub: 'edge proxy cache', c: P.cyan, ex: 'push / pull' },
      { name: 'Web server', sub: 'reverse proxy, Varnish', c: P.violet, ex: 'static + dynamic' },
      { name: 'Database', sub: 'built-in query cache', c: P.green, ex: 'tune per workload' },
      { name: 'Application', sub: 'Redis / Memcached', c: P.pink, ex: 'KV between app and data' },
    ];
    layers.forEach((l, i) => {
      const e = ent(t, 0.4 + i * 0.3, { dir: 'left', dist: 30, dur: 0.5 });
      if (e.a <= 0) return;
      const yy = y + 24 + i * 92;
      const w = 1080 - i * 70;
      ctx.save();
      ctx.globalAlpha *= e.a;
      panel(ctx, 100 + e.dx, yy, w, 76, { r: 14, fill: i % 2 === 0 ? P.panel : P.panel2, stroke: rgba(l.c, 0.55), lw: 1.5 });
      roundRect(ctx, 100 + e.dx, yy, 6, 76, 3);
      ctx.fillStyle = l.c;
      ctx.fill();
      text(ctx, l.name, 130 + e.dx, yy + 34, { font: sans(25, 700), color: P.fg });
      text(ctx, l.sub, 130 + e.dx, yy + 60, { font: sans(19, 400), color: P.fgDim });
      text(ctx, l.ex, 100 + w - 20 + e.dx, yy + 44, { font: mono(17, 700), color: l.c, align: 'right' });
      ctx.restore();
    });

    // right: query-level vs object-level
    const rx = 1240;
    const eA = ent(t, 1.8, { dir: 'up', dist: 24, dur: 0.5 });
    if (eA.a > 0) {
      withEnt(ctx, eA, rx + 280, 420, () => {
        panel(ctx, rx, y + 24, 560, 196, { r: 16, fill: P.panel, stroke: rgba(P.amber, 0.45), lw: 1.4 });
        text(ctx, 'QUERY LEVEL', rx + 28, y + 64, { font: mono(19, 700), color: P.amber, ls: 2 });
        text(ctx, 'Hash the query, store the result.', rx + 28, y + 100, { font: sans(21, 400), color: P.fgDim, maxW: 500 });
        text(ctx, 'Hard to expire: one cell change', rx + 28, y + 138, { font: sans(21, 400), color: P.fgDim, maxW: 500 });
        text(ctx, 'invalidates many cached queries.', rx + 28, y + 166, { font: sans(21, 400), color: P.fgDim, maxW: 500 });
      });
    }
    const eB = ent(t, 2.4, { dir: 'up', dist: 24, dur: 0.5 });
    if (eB.a > 0) {
      withEnt(ctx, eB, rx + 280, 650, () => {
        panel(ctx, rx, y + 240, 560, 220, { r: 16, fill: P.panel, stroke: rgba(P.green, 0.5), lw: 1.4 });
        text(ctx, 'OBJECT LEVEL', rx + 28, y + 280, { font: mono(19, 700), color: P.green, ls: 2 });
        text(ctx, 'Assemble the object, cache the object.', rx + 28, y + 316, { font: sans(21, 400), color: P.fgDim, maxW: 500 });
        text(ctx, 'Remove it when its data changes.', rx + 28, y + 352, { font: sans(21, 400), color: P.fgDim, maxW: 500 });
        text(ctx, 'Cache: sessions, rendered pages,', rx + 28, y + 388, { font: mono(16, 500), color: P.fgMute, maxW: 500 });
        text(ctx, 'activity streams, user graph data.', rx + 28, y + 416, { font: mono(16, 500), color: P.fgMute, maxW: 500 });
      });
    }
    callout(ctx, t, {
      text: 'Avoid file-based caching: it makes cloning and auto-scaling harder. Prefer Redis or Memcached.',
      x: 100, y: 892, w: 1720, t0: 4.2, color: P.red, icon: '!', size: 22, h: 62,
    });
  },
};

/* ---------- request-cycle animation helper for the update-strategy scenes ---------- */
type CycleStep = { from: [number, number]; to: [number, number]; label?: string; color: string; p: number; at?: number };

function drawCycle(
  ctx: Ctx,
  steps: CycleStep[],
  opts: { x: number; y: number; w: number; h: number; labelWidth?: number } = { x: 0, y: 0, w: 100, h: 100 }
) {
  // steps are drawn sequentially as a list of animated arrows
  steps.forEach((s, i) => {
    if (s.p <= 0) return;
    arrow(ctx, s.from[0], s.from[1], s.to[0], s.to[1], rgba(s.color, 0.85), { lw: 3, p: ease.outCubic(s.p), head: 14 });
    if (s.label && s.p > 0.5) {
      const k = s.at ?? 0.5;
      const mx = s.from[0] + (s.to[0] - s.from[0]) * k;
      const my = s.from[1] + (s.to[1] - s.from[1]) * k;
      ctx.save();
      ctx.globalAlpha *= clamp((s.p - 0.5) * 2);
      const tw_ = measure(ctx, s.label, mono(16, 700)) + 18;
      roundRect(ctx, mx - tw_ / 2, my - 30, tw_, 27, 7);
      ctx.fillStyle = P.bg;
      ctx.fill();
      ctx.strokeStyle = rgba(s.color, 0.5);
      ctx.lineWidth = 1;
      ctx.stroke();
      text(ctx, s.label, mx, my - 11, { font: mono(16, 700), color: s.color, align: 'center' });
      ctx.restore();
    }
  });
}

/* ---------- 2. Cache-aside ---------- */
const cacheAside: SceneModel = {
  id: 'cache-aside', section: K, kicker: 'Caching', title: 'Cache-aside (lazy loading)',
  duration: 22,
  captions: caps(
    0.4, 'In cache-aside, the application reads and writes storage itself; the cache never talks to the database directly.',
    6.6, 'Look for the entry in cache. On a miss: load from the database, add the entry to the cache, return it. Subsequent reads are fast.',
    13.0, 'It is also called lazy loading — only requested data is cached, so the cache never fills with data nobody asked for.',
    17.4, 'Costs: each miss makes three trips, data can go stale, and a failed node is replaced by an empty one, raising latency.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'CACHE UPDATE STRATEGY', title: 'Cache-aside (lazy loading)', deck: 'The application owns the logic: check cache, fall back to the database, populate on the way back.' });
    // layout boxes
    const app = { x: 100, y: y + 100, w: 260, h: 104, label: 'Application', c: P.amber };
    const cache = { x: 620, y: y + 36, w: 260, h: 134, label: 'Cache', c: P.violet };
    const db = { x: 620, y: y + 280, w: 260, h: 100, label: 'Database', c: P.green };
    [app, cache, db].forEach((b, i) => {
      const e = ent(t, 0.3 + i * 0.2, { dir: 'up', dist: 20, dur: 0.45 });
      if (e.a <= 0) return;
      ctx.save();
      ctx.globalAlpha *= e.a;
      panel(ctx, b.x, b.y, b.w, b.h, { r: 16, fill: P.panel2, stroke: rgba(b.c, 0.7), lw: 1.7, glow: rgba(b.c, 0.18) });
      text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 9, { font: sans(26, 700), color: P.fg, align: 'center' });
      ctx.restore();
    });
    // cycle: 0..1.6s get from cache, 1.6..2.4 miss back, 2.4..4.0 select from db, 4.4..6.0 row back, 6.4..7.6 populate
    const cyc = (t - 1.0) % 8.0;
    const t0 = cyc < 0 ? cyc + 8 : cyc;
    const p1 = clamp(t0 / 1.5);
    const p2 = clamp((t0 - 2.6) / 1.4);
    const p3 = clamp((t0 - 4.6) / 1.4);
    const p4 = clamp((t0 - 6.4) / 1.2);
    // arrows are spread across three vertical lanes so labels never collide
    drawCycle(ctx, [
      { from: [362, app.y + 16], to: [618, app.y + 16], label: 'get(key)', color: P.amber, p: p1, at: 0.34 },
      { from: [618, app.y + 46], to: [362, app.y + 46], label: 'MISS', color: P.red, p: p1 > 0.9 ? clamp((t0 - 1.5) / 0.5) : 0, at: 0.66 },
      { from: [690, cache.y + 136], to: [690, db.y - 6], label: 'SELECT', color: P.green, p: p2 },
      { from: [810, db.y - 6], to: [810, cache.y + 136], label: 'row', color: P.green, p: p3 },
      { from: [618, app.y + 76], to: [362, app.y + 76], label: 'set(k, v)', color: P.violet, p: p4, at: 0.5 },
    ], { x: 0, y: 0, w: 0, h: 0 });

    // hit path teleport arrow label
    const hitA = clamp(prog(t, 3.0, 0.5));
    if (hitA > 0) {
      ctx.save();
      ctx.globalAlpha *= hitA;
      roundRect(ctx, 100, y + 404, 780, 62, 12);
      ctx.fillStyle = rgba(P.green, 0.1);
      ctx.fill();
      ctx.strokeStyle = rgba(P.green, 0.45);
      ctx.lineWidth = 1.3;
      ctx.stroke();
      text(ctx, 'On a HIT: return straight from the cache \u2014 no database trip.', 128, y + 442, {
        font: sans(21, 500), color: P.green, maxW: 700,
      });
      ctx.restore();
    }

    // code block right
    codeBlock(ctx, [
      'def get_user(user_id):',
      '    user = cache.get(f"user.{user_id}")',
      '    if user is None:',
      '        user = db.query(',
      '          "SELECT * FROM users WHERE id = ?", user_id)',
      '        if user is not None:',
      '            cache.set(f"user.{user_id}", json.dumps(user))',
      '    return user',
    ], 1040, y + 6, { w: 780, size: 19, title: 'cache_aside.py', lh: 1.4, alpha: clamp(prog(t, 1.0, 0.5)) });

    // cons
    const cons = [
      { c: P.red, t: 'Each miss takes three trips \u2192 visible delay' },
      { c: P.amber, t: 'Data can go stale \u2014 mitigate with TTL or write-through' },
      { c: P.violet, t: 'A failed node returns empty: latency jumps until it warms' },
    ];
    cons.forEach((c, i) => {
      const e = ent(t, 3.4 + i * 0.35, { dir: 'left', dist: 22, dur: 0.45 });
      if (e.a <= 0) return;
      const yy = y + 378 + i * 56;
      ctx.save();
      ctx.globalAlpha *= e.a;
      ctx.beginPath();
      ctx.arc(1060, yy + e.dy, 6, 0, Math.PI * 2);
      ctx.fillStyle = c.c;
      ctx.fill();
      text(ctx, c.t, 1082, yy + 7 + e.dy, { font: sans(21, 400), color: P.fgDim, maxW: 740 });
      ctx.restore();
    });
  },
};

/* ---------- 3. Write-through & write-behind ---------- */
const writeStrategies: SceneModel = {
  id: 'write-through', section: K, kicker: 'Caching', title: 'Write-through and write-behind',
  duration: 22,
  captions: caps(
    0.4, 'Write-through: the application uses the cache as its main data store, and the cache synchronously writes every change to the database.',
    7.4, 'Writes are slower, but reads of just-written data are fast — and the cache is never stale. Most written data might never be read, so a TTL limits waste.',
    14.0, 'Write-behind: the application updates the cache and the cache writes to the database asynchronously, improving write performance.',
    18.4, 'Its risk is data loss if the cache fails before its contents reach the database — and it is more complex to implement.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'CACHE UPDATE STRATEGY', title: 'Write-through and write-behind', deck: 'Both route writes through the cache — the difference is when the database sees them.' });

    const half = (ox: number, mode: 'through' | 'behind') => {
      const through = mode === 'through';
      const col = through ? P.cyan : P.violet;
      const e = ent(t, through ? 0.35 : 1.2, { dir: 'up', dist: 26, dur: 0.5 });
      if (e.a <= 0) return;
      ctx.save();
      ctx.globalAlpha *= e.a;
      panel(ctx, ox, y + 14, 840, 470, { r: 20, fill: rgba(P.panel, 0.7), stroke: rgba(col, 0.4), lw: 1.5 });
      text(ctx, through ? 'WRITE-THROUGH' : 'WRITE-BEHIND (WRITE-BACK)', ox + 30, y + 58, {
        font: mono(21, 700), color: col, ls: 2,
      });
      // boxes
      const app = { x: ox + 36, y: y + 118 };
      const cache = { x: ox + 336, y: y + 118 };
      const db = { x: ox + 636, y: y + 118 };
      [
        { ...app, label: 'App', c: P.amber },
        { ...cache, label: 'Cache', c: col },
        { ...db, label: 'Database', c: P.green },
      ].forEach((b) => {
        panel(ctx, b.x, b.y, 190, 84, { r: 14, fill: P.panel2, stroke: rgba(b.c, 0.6), lw: 1.5 });
        text(ctx, b.label, b.x + 95, b.y + 50, { font: sans(23, 700), color: P.fg, align: 'center' });
      });
      // app -> cache (sync)
      arrow(ctx, app.x + 194, app.y + 42, cache.x - 6, cache.y + 42, rgba(P.amber, 0.8), { lw: 2.4, head: 11 });
      const ph1 = ((t * 0.8) % 1 + 1) % 1;
      packet(ctx, app.x + 194, app.y + 42, cache.x - 6, cache.y + 42, ph1, P.amber, 5.5);
      text(ctx, 'set()', app.x + 196, app.y + 20, { font: mono(15, 700), color: P.amber, align: 'center' });

      if (through) {
        // cache -> db sync
        arrow(ctx, cache.x + 194, cache.y + 42, db.x - 6, db.y + 42, rgba(col, 0.85), { lw: 2.6, head: 11 });
        const ph2 = ((t * 0.8 + 0.3) % 1 + 1) % 1;
        packet(ctx, cache.x + 194, cache.y + 42, db.x - 6, db.y + 42, ph2, col, 5.5);
        text(ctx, 'sync write', cache.x + 196, cache.y + 20, { font: mono(15, 700), color: col, align: 'center' });
        const notes = [
          'Cache is the main store; every write hits SQL synchronously',
          'Slower writes, but reads of just-written data are instant',
          'Cache is never stale',
          'Cost: writes not read later can be wasted — use a TTL',
          'Combine with cache-aside for nodes that start empty',
        ];
        notes.forEach((n, i) => {
          ctx.beginPath();
          ctx.arc(ox + 44, y + 276 + i * 40, 4, 0, Math.PI * 2);
          ctx.fillStyle = col;
          ctx.fill();
          text(ctx, n, ox + 62, y + 283 + i * 40, { font: sans(20, 400), color: P.fgDim, maxW: 750 });
        });
      } else {
        // cache -> db async (dashed, delayed packets)
        arrow(ctx, cache.x + 194, cache.y + 42, db.x - 6, db.y + 42, rgba(col, 0.7), { lw: 2.4, head: 11, dash: [8, 8] });
        const ph2 = ((t * 0.35) % 1 + 1) % 1;
        packet(ctx, cache.x + 194, cache.y + 42, db.x - 6, db.y + 42, ph2, col, 5.5);
        // async badge
        text(ctx, 'async write', cache.x + 196, cache.y + 20, { font: mono(15, 700), color: col, align: 'center' });
        const notes = [
          'Cache takes the write immediately; the database catches up',
          'Fast writes, good for write-heavy workloads',
          'Risk: data is lost if the cache dies before the flush',
          'More complex to implement and to operate',
        ];
        notes.forEach((n, i) => {
          ctx.beginPath();
          ctx.arc(ox + 44, y + 272 + i * 40, 4, 0, Math.PI * 2);
          ctx.fillStyle = col;
          ctx.fill();
          text(ctx, n, ox + 62, y + 279 + i * 40, { font: sans(20, 400), color: P.fgDim, maxW: 750 });
        });
      }
      ctx.restore();
    };
    half(100, 'through');
    half(980, 'behind');
  },
};

/* ---------- 4. Refresh-ahead, eviction, invalidation ---------- */
const refreshAhead: SceneModel = {
  id: 'refresh-ahead', section: K, kicker: 'Caching', title: 'Refresh-ahead, eviction, and invalidation',
  duration: 22,
  captions: caps(
    0.4, 'Refresh-ahead automatically refreshes recently accessed entries before they expire. It cuts latency when the cache can predict what will be needed next.',
    7.8, 'Predict wrongly and performance drops below having no refresh-ahead at all.',
    12.4, 'Memory is limited, so caches evict: least recently used is the standard default, with TTLs to bound staleness.',
    17.4, 'The hard part is not the cache — it is cache invalidation. Every cache layer must stay consistent with the source of truth.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'CACHE UPDATE STRATEGY', title: 'Refresh-ahead', deck: 'Refresh hot entries before they expire — if you can predict what will be hot.' });
    // timeline visual
    const ty = y + 120;
    const x0 = 140;
    const x1 = 1780;
    const e = ent(t, 0.35, { dir: 'up', dist: 22, dur: 0.5 });
    if (e.a > 0) {
      ctx.save();
      ctx.globalAlpha *= e.a;
      line(ctx, x0, ty, x1, ty, rgba(P.hair2, 0.9), 3);
      // TTL window
      const ttlEnd = x0 + 760;
      roundRect(ctx, x0, ty - 12, ttlEnd - x0, 24, 12);
      ctx.fillStyle = rgba(P.cyan, 0.14);
      ctx.fill();
      text(ctx, 'cached entry', x0 + 20, ty - 26, { font: mono(17, 700), color: P.cyan });
      line(ctx, ttlEnd, ty - 60, ttlEnd, ty + 60, P.red, 3);
      text(ctx, 'TTL expires', ttlEnd, ty + 92, { font: mono(17, 700), color: P.red, align: 'center' });
      // access marker
      const ax = x0 + 380;
      line(ctx, ax, ty - 50, ax, ty + 50, rgba(P.amber, 0.8), 2, [5, 5]);
      text(ctx, 'read', ax, ty - 62, { font: mono(17, 700), color: P.amber, align: 'center' });
      // refresh marker before TTL
      const rfx = ttlEnd - 240;
      const rp = clamp(prog(t, 1.4, 0.6));
      if (rp > 0) {
        ctx.save();
        ctx.globalAlpha *= rp;
        roundRect(ctx, rfx - 12, ty - 34, 24, 68, 8);
        ctx.fillStyle = P.green;
        ctx.fill();
        text(ctx, 'refresh ahead', rfx, ty - 60, { font: mono(17, 700), color: P.green, align: 'center' });
        ctx.restore();
      }
      // new TTL window after refresh
      const rp2 = clamp(prog(t, 2.2, 0.8));
      if (rp2 > 0) {
        roundRect(ctx, rfx, ty - 12, (x1 - rfx - 40) * rp2, 24, 12);
        ctx.fillStyle = rgba(P.green, 0.16);
        ctx.fill();
        text(ctx, 'fresh entry, new TTL', rfx + 24, ty + 44, { font: mono(17, 700), color: P.green });
      }
      ctx.restore();
    }
    // three info cards
    columns(ctx, t, [
      {
        title: 'Refresh-ahead', accent: P.green, icon: 'R',
        items: [
          'Refresh recently accessed entries before expiry',
          'Lower latency than read-through when predictions hold',
          'Wrong prediction: worse performance than none',
        ],
      },
      {
        title: 'Eviction', accent: P.cyan, icon: 'E',
        items: [
          'RAM is limited — something must go',
          'LRU: least recently used (standard default)',
          'TTL bounds how stale an entry can get',
          'LFU keeps genuinely popular entries',
        ],
      },
      {
        title: 'Invalidation', accent: P.amber, icon: '!',
        items: [
          'The genuinely hard problem',
          'Keep cache consistent with the source of truth',
          'Remove objects when underlying data changes',
          'Every extra cache layer adds a sync point',
        ],
      },
    ], { x: 100, y: 500, w: 1720, h: 330, gap: 28, t0: 2.2, size: 21 });
  },
};

export const SEC_CACHING: SceneModel[] = [levels, cacheAside, writeStrategies, refreshAhead];
