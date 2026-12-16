import type { CanvasRenderingContext2D as Ctx } from '@napi-rs/canvas';
import { sceneHeader } from '../chrome';
import {
  P, sans, mono, rgba, panel, roundRect, line, arrow, text, measure, packet, fmt,
  ent, withEnt, flowRow, callout, chips, table, columns, bigStat, bullets, steps,
  ease, tw, lerp, prog, clamp, pulse,
} from '../kit';
import { caps, type SceneModel } from '../types';

const K = 'Principles';

/* ---------- 1. Performance vs scalability ---------- */
const perfScale: SceneModel = {
  id: 'perf-vs-scale', section: K, kicker: 'Trade-offs', title: 'Performance vs scalability',
  duration: 20,
  captions: caps(
    0.4, 'A service is scalable if it produces increased performance in a manner proportional to the resources added.',
    8.2, 'The Primer gives a simpler test. If you have a performance problem, your system is slow for a single user.',
    13.8, 'If you have a scalability problem, your system is fast for a single user — but slow under heavy load.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'TRADE-OFFS', title: 'Performance vs scalability', deck: 'Performance is about one user\u2019s speed. Scalability is about speed as load grows.' });
    columns(ctx, t, [
      {
        title: 'Performance problem', accent: P.amber, icon: 'P',
        items: [
          'Slow for a single user',
          'Same latency, whether 1 or 100 users',
          'Fix: faster code, better index, tighter query, bigger cache',
          'Usually a local, vertical fix',
        ],
        verdict: 'Fast or slow?',
      },
      {
        title: 'Scalability problem', accent: P.cyan, icon: 'S',
        items: [
          'Fast for one user, slow under heavy load',
          'Latency grows with concurrent users',
          'Fix: load balancers, horizontal scaling, sharding, queues',
          'And check that added resources give proportional gains',
        ],
        verdict: 'Does more hardware help?',
      },
    ], { y: y + 20, h: 520, w: 1720, gap: 34, size: 24 });

    // mini latency curves along the bottom
    const gx = 100;
    const gy = 830;
    const gw = 1720;
    const gh = 40;
    const a = clamp(prog(t, 2.2, 0.6));
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha *= a;
      const nx = 0.25 + 0.5 * clamp(prog(t, 2.2, 1.2));
      const px = gx + gw * nx;
      // scalable curve stays flat
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const xx = gx + (gw * i) / 60;
        const v = 0.18 + 0.02 * Math.sin(i * 0.6);
        const yy = gy + gh - v * gh;
        if (i === 0) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      ctx.strokeStyle = P.cyan;
      ctx.lineWidth = 3;
      ctx.stroke();
      // non-scalable curve bends upward (latency)
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const u = i / 60;
        const xx = gx + gw * u;
        const v = 0.18 + 1.4 * Math.pow(u, 4);
        const yy = gy + gh - Math.min(1, v) * gh;
        if (i === 0) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      ctx.strokeStyle = P.red;
      ctx.lineWidth = 3;
      ctx.stroke();
      line(ctx, px, gy - 8, px, gy + gh + 6, rgba(P.amber, 0.6), 1.5, [5, 5]);
      text(ctx, 'latency', gx - 6, gy + 6, { font: mono(16, 700), color: P.fgMute, align: 'right' });
      text(ctx, 'load \u2192', gx + gw, gy + gh + 26, { font: mono(16, 700), color: P.fgMute, align: 'right' });
      text(ctx, 'scalable', gx + 16, gy + 2, { font: mono(17, 700), color: P.cyan });
      text(ctx, 'not scalable', gx + gw - 16, gy + gh - 46, { font: mono(17, 700), color: P.red, align: 'right' });
      ctx.restore();
    }
  },
};

/* ---------- 2. Latency vs throughput ---------- */
const latencyThroughput: SceneModel = {
  id: 'lat-vs-throughput', section: K, kicker: 'Trade-offs', title: 'Latency vs throughput',
  duration: 16,
  captions: caps(
    0.4, 'Latency is the time to perform some action or produce some result. Throughput is the number of such actions per unit of time.',
    7.4, 'Generally you should aim for maximal throughput with acceptable latency — a wide pipe, not just a short trip.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'TRADE-OFFS', title: 'Latency vs throughput', deck: 'How long one request takes, versus how many requests finish per second.' });
    // narrow pipe: low latency, low throughput
    const row = (ry: number, title: string, col: string, pipeW: number, flow: number, note: string, t0: number) => {
      const e = ent(t, t0, { dir: 'left', dist: 30, dur: 0.5 });
      if (e.a <= 0) return;
      ctx.save();
      ctx.globalAlpha *= e.a;
      text(ctx, title, 100, ry - 22 + e.dy, { font: sans(27, 700), color: col });
      // pipe
      roundRect(ctx, 100, ry + e.dy, pipeW, 66, 16);
      ctx.fillStyle = rgba(col, 0.09);
      ctx.fill();
      ctx.strokeStyle = rgba(col, 0.6);
      ctx.lineWidth = 2;
      ctx.stroke();
      // particles
      const n = Math.round(pipeW / 80);
      for (let i = 0; i < n; i++) {
        const p = ((t * flow + i / n) % 1 + 1) % 1;
        packet(ctx, 110, ry + e.dy + 33, 90 + pipeW, ry + e.dy + 33, p, col, 8);
      }
      text(ctx, note, 100, ry + e.dy + 104, { font: sans(22, 400), color: P.fgDim, maxW: 1200 });
      ctx.restore();
    };
    row(500, 'A short, narrow pipe', P.amber, 360, 1.1, 'Low latency per request — but only a few requests fit through at once.', 0.5);
    row(720, 'A long, wide pipe', P.cyan, 1560, 0.55, 'Higher latency for any one request — but a huge number finish every second.', 1.6);
    callout(ctx, t, {
      text: 'Aim for maximal throughput with acceptable latency.',
      x: 100, y: 876, w: 1720, t0: 3.2, color: P.green, icon: '=', size: 25,
    });
  },
};

/* ---------- 3. CAP theorem ---------- */
const cap: SceneModel = {
  id: 'cap', section: K, kicker: 'Availability vs consistency', title: 'CAP theorem',
  duration: 26,
  captions: caps(
    0.5, 'In a distributed system you can only support two of three guarantees: consistency, availability, and partition tolerance.',
    7.2, 'Consistency means every read receives the most recent write, or an error. Availability means every request gets a response — not necessarily the latest data.',
    13.6, 'Networks are not reliable, so you must support partition tolerance. That leaves a software trade-off between consistency and availability.',
    20.5, 'CP suits atomic reads and writes. AP suits business needs that can tolerate eventual consistency.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'CAP THEOREM', title: 'Pick two — but really, pick C or A', deck: 'Consistency · Availability · Partition tolerance. Networks fail, so partition tolerance is mandatory.' });
    const cx = 560;
    const cy = 640;
    const R = 230;
    type V = { x: number; y: number; label: string; sub: string; c: string };
    const A: V = { x: cx, y: cy - R * 0.98, label: 'Consistency', sub: 'every read sees the latest write, or errors', c: P.cyan };
    const B: V = { x: cx - R * 0.86, y: cy + R * 0.6, label: 'Availability', sub: 'every request gets a response', c: P.green };
    const C: V = { x: cx + R * 0.86, y: cy + R * 0.6, label: 'Partition tolerance', sub: 'operates despite network failures', c: P.amber };

    const a0 = clamp(prog(t, 0.3, 0.6));
    if (a0 > 0) {
      ctx.save();
      ctx.globalAlpha *= a0;
      // triangle
      ctx.beginPath();
      ctx.moveTo(A.x, A.y);
      ctx.lineTo(B.x, B.y);
      ctx.lineTo(C.x, C.y);
      ctx.closePath();
      ctx.strokeStyle = rgba(P.cyan, 0.5);
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = rgba(P.cyan, 0.04);
      ctx.fill();
      // vertex circles
      [A, B, C].forEach((v, i) => {
        const va = clamp(prog(t, 0.5 + i * 0.3, 0.4));
        if (va <= 0) return;
        ctx.save();
        ctx.globalAlpha *= va;
        ctx.beginPath();
        ctx.arc(v.x, v.y, 18, 0, Math.PI * 2);
        ctx.fillStyle = v.c;
        ctx.fill();
        ctx.shadowColor = v.c;
        ctx.shadowBlur = 26;
        ctx.beginPath();
        ctx.arc(v.x, v.y, 6, 0, Math.PI * 2);
        ctx.fillStyle = P.bg;
        ctx.fill();
        ctx.restore();
      });
      ctx.restore();
    }
    // labels
    const lab = (v: typeof A, alignX: number, alignY: number) => {
      const a = clamp(prog(t, 0.8, 0.5));
      if (a <= 0) return;
      ctx.save();
      ctx.globalAlpha *= a;
      text(ctx, v.label, v.x, v.y + alignY, { font: sans(29, 700), color: v.c, align: 'center' });
      text(ctx, v.sub, v.x, v.y + alignY + 30, { font: sans(19, 400), color: P.fgDim, align: 'center', maxW: 300 });
      ctx.restore();
    };
    lab(A, 0, -86);
    lab(B, 0, 54);
    lab(C, 0, 54);

    // CP / AP panels on the right
    columns(ctx, t, [
      {
        title: 'CP', accent: P.cyan, icon: 'C',
        items: [
          'Consistency + partition tolerance',
          'A partitioned node may time out',
          'Every read gets the most recent write or an error',
          'Choose it when the business needs atomic reads and writes',
        ],
        verdict: 'Atomic operations',
      },
      {
        title: 'AP', accent: P.green, icon: 'A',
        items: [
          'Availability + partition tolerance',
          'Returns the most readily available version of the data',
          'Writes propagate once the partition heals',
          'Choose it when eventual consistency is acceptable',
        ],
        verdict: 'Stay up under failure',
      },
    ], { x: 1000, y: y + 20, w: 830, gap: 22, h: 470, t0: 2.0, size: 21 });
  },
};

/* ---------- 4. Consistency patterns ---------- */
const consistency: SceneModel = {
  id: 'consistency', section: K, kicker: 'Availability vs consistency', title: 'Consistency patterns',
  duration: 24,
  captions: caps(
    0.4, 'With multiple copies of the same data, we must choose how to synchronize them so clients get a consistent view.',
    6.5, 'Weak consistency: after a write, reads may or may not see it. Think VoIP or realtime games — a dropped frame is simply gone.',
    13.2, 'Eventual consistency: after a write, reads will eventually see it — usually within milliseconds. DNS and email work this way, and it suits highly available systems.',
    20.2, 'Strong consistency: after a write, reads will see it. Data is replicated synchronously. File systems and relational databases work this way.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'CONSISTENCY PATTERNS', title: 'Weak · Eventual · Strong', deck: 'How writes propagate to replicas — and how soon a reader is guaranteed to see them.' });
    const rows = [
      { name: 'Weak', c: P.red, desc: 'Reads may or may not see the write. Best effort.', examples: ['memcached', 'VoIP', 'video chat', 'multiplayer games'], delay: 999 },
      { name: 'Eventual', c: P.amber, desc: 'Reads eventually see the write \u2014 usually within milliseconds.', examples: ['DNS', 'email', 'highly available systems'], delay: 1.6 },
      { name: 'Strong', c: P.green, desc: 'Every read sees the write. Replicated synchronously.', examples: ['file systems', 'RDBMS', 'transactions'], delay: 0.35 },
    ];
    rows.forEach((r, i) => {
      const ry = y + 26 + i * 186;
      const e = ent(t, 0.4 + i * 0.35, { dir: 'up', dist: 28, dur: 0.5 });
      if (e.a <= 0) return;
      const yy = ry + e.dy;
      ctx.save();
      ctx.globalAlpha *= e.a;
      panel(ctx, 100, yy, 1720, 158, { r: 18, fill: P.panel, stroke: rgba(r.c, 0.45), lw: 1.4 });
      roundRect(ctx, 122, yy + 26, 8, 106, 4);
      ctx.fillStyle = r.c;
      ctx.fill();
      text(ctx, r.name, 152, yy + 62, { font: sans(34, 700), color: r.c });
      text(ctx, r.desc, 152, yy + 100, { font: sans(21, 400), color: P.fgDim, maxW: 760 });
      // examples chips
      let ex = 152;
      r.examples.forEach((exm, k) => {
        const w = measure(ctx, exm, mono(17, 700)) + 28;
        roundRect(ctx, ex, yy + 116, w, 28, 8);
        ctx.fillStyle = rgba(r.c, 0.12);
        ctx.fill();
        text(ctx, exm, ex + 14, yy + 135, { font: mono(17, 700), color: r.c });
        ex += w + 8;
      });
      // timeline: write at x=850, reader at x=1540
      const tx0 = 860;
      const tx1 = 1500;
      const wy = yy + 78;
      line(ctx, tx0, wy, tx1, wy, rgba(P.hair2, 0.9), 2);
      // write marker
      ctx.beginPath();
      ctx.arc(tx0, wy, 9, 0, Math.PI * 2);
      ctx.fillStyle = P.fg;
      ctx.fill();
      text(ctx, 'write', tx0, wy - 20, { font: mono(16, 700), color: P.fgDim, align: 'center' });
      // reader
      const rx = tx0 + 80;
      line(ctx, rx, wy - 26, rx, wy + 26, rgba(P.fgMute, 0.7), 1.5, [4, 4]);
      text(ctx, 'read', rx, wy + 48, { font: mono(16, 700), color: P.fgMute, align: 'center' });
      // propagation marker (animated)
      const p = r.delay > 10 ? 1 : clamp(prog(t, 1.0 + i * 0.4, r.delay));
      const px = lerp(tx0, tx1, p);
      if (r.delay <= 10) {
        packet(ctx, tx0, wy, tx1, wy, p, r.c, 7);
      }
      // outcome label
      const seen = r.delay > 10 ? 'may never arrive' : p >= 1 ? 'replica converges' : 'in flight\u2026';
      text(ctx, r.delay > 10 ? 'may never arrive' : seen, tx1 + 16, wy + 6, { font: mono(17, 700), color: r.c });
      ctx.restore();
    });
  },
};

/* ---------- 5. Fail-over ---------- */
const failover: SceneModel = {
  id: 'failover', section: K, kicker: 'Availability patterns', title: 'Fail-over: active-passive and active-active',
  duration: 20,
  captions: caps(
    0.4, 'Two complementary patterns support high availability: fail-over and replication.',
    6.8, 'Active-passive: heartbeats run between an active and a standby server. If the heartbeat stops, the passive takes over the active\u2019s IP and resumes service.',
    14, 'Active-active: both servers handle traffic and share the load. Fail-over adds hardware and complexity \u2014 and risks losing data written just before a failure.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'AVAILABILITY PATTERNS', title: 'Fail-over', deck: 'Active-passive heartbeat standby, and active-active shared load.' });
    const box = (x: number, yy: number, w: number, h: number, label: string, sub: string, c: string, a = 1) => {
      if (a <= 0) return;
      ctx.save();
      ctx.globalAlpha *= a;
      panel(ctx, x, yy, w, h, { r: 14, fill: P.panel2, stroke: rgba(c, 0.6), lw: 1.5 });
      roundRect(ctx, x, yy, 6, h, 3);
      ctx.fillStyle = c;
      ctx.fill();
      text(ctx, label, x + 26, yy + h / 2 - 2, { font: sans(26, 700), color: P.fg });
      text(ctx, sub, x + 26, yy + h / 2 + 24, { font: mono(16, 700), color: c });
      ctx.restore();
    };

    // ---------------- active-passive
    const apY = y + 18;
    const e1 = ent(t, 0.4, { dir: 'up', dist: 22, dur: 0.5 });
    if (e1.a > 0) {
      withEnt(ctx, e1, 0, 0, () => {
        text(ctx, 'ACTIVE-PASSIVE', 100, apY + 18, { font: mono(21, 700), color: P.cyan, ls: 2.5 });
        const failed = t > 9.4 && t < 11.6;
        const takeOver = t >= 11.6;
        box(120, apY + 98, 270, 84, 'Clients', 'IP / DNS', P.amber);
        box(600, apY + 36, 300, 84, 'Active', failed || takeOver ? (takeOver ? 'demoted' : 'failed \u2014 no heartbeat') : 'handles traffic', failed ? P.red : takeOver ? P.fgMute : P.cyan);
        box(600, apY + 168, 300, 84, 'Passive', takeOver ? 'took the IP' : 'hot standby', takeOver ? P.green : P.fgMute);
        // clients -> active
        arrow(ctx, 392, apY + 140, 594, apY + 78, rgba(P.amber, 0.75), { lw: 2.4 });
        for (let k = 0; k < 2; k++) {
          if (failed) continue;
          const ph = ((t * 0.7 + k * 0.5) % 1 + 1) % 1;
          packet(ctx, 392, apY + 140, 594, apY + 78, ph, P.amber, 5.5);
        }
        if (takeOver) {
          arrow(ctx, 392, apY + 146, 594, apY + 210, rgba(P.green, 0.8), { lw: 2.4 });
          for (let k = 0; k < 2; k++) {
            const ph = ((t * 0.7 + k * 0.5) % 1 + 1) % 1;
            packet(ctx, 392, apY + 146, 594, apY + 210, ph, P.green, 5.5);
          }
        }
        // heartbeat vertical between active and passive
        line(ctx, 750, apY + 122, 750, apY + 166, rgba(P.green, 0.45), 2);
        bookkeeping();
        if (!failed) {
          for (let k = 0; k < 2; k++) {
            const ph = ((t * 0.9 + k * 0.5) % 1 + 1) % 1;
            packet(ctx, 750, apY + 122, 750, apY + 166, k === 0 ? ph : 1 - ph, P.green, 5);
          }
          text(ctx, 'heartbeat', 768, apY + 148, { font: mono(15, 700), color: P.green });
        } else {
          text(ctx, 'heartbeat lost', 768, apY + 148, { font: mono(15, 700), color: P.red });
        }
        function bookkeeping() {
          // dashed standby path
          line(ctx, 392, apY + 132, 594, apY + 184, rgba(P.fgMute, 0.25), 1.6, [5, 7]);
        }
        if (takeOver) {
          text(ctx, 'passive takes over the active IP and resumes service', 936, apY + 216, { font: sans(21, 500), color: P.green });
        }
      });
    }

    // ---------------- active-active
    const aaY = y + 308;
    const e2 = ent(t, 1.6, { dir: 'up', dist: 22, dur: 0.5 });
    if (e2.a > 0) {
      withEnt(ctx, e2, 0, 0, () => {
        text(ctx, 'ACTIVE-ACTIVE', 100, aaY + 18, { font: mono(21, 700), color: P.pink, ls: 2.5 });
        box(120, aaY + 98, 270, 84, 'Clients', 'DNS knows both IPs', P.amber);
        box(600, aaY + 30, 300, 84, 'Active A', 'half the load', P.cyan);
        box(600, aaY + 158, 300, 84, 'Active B', 'half the load', P.cyan);
        arrow(ctx, 392, aaY + 132, 594, aaY + 72, rgba(P.amber, 0.75), { lw: 2.4 });
        arrow(ctx, 392, aaY + 146, 594, aaY + 202, rgba(P.amber, 0.75), { lw: 2.4 });
        for (let k = 0; k < 2; k++) {
          const ph = ((t * 0.7 + k * 0.5) % 1 + 1) % 1;
          packet(ctx, 392, aaY + 132, 594, aaY + 72, k === 0 ? ph : 1 - ph, P.amber, 5);
          packet(ctx, 392, aaY + 146, 594, aaY + 202, k === 0 ? ph : 1 - ph, P.amber, 5);
        }
        // sync between actives
        for (let k = 0; k < 2; k++) {
          const ph = ((t * 0.75 + k * 0.5) % 1 + 1) % 1;
          packet(ctx, 750, aaY + 116, 750, aaY + 156, k === 0 ? ph : 1 - ph, P.violet, 5);
        }
        text(ctx, 'sync writes', 768, aaY + 140, { font: mono(15, 700), color: P.violet });
        text(ctx, 'Both serve reads and writes; conflicts need resolution.', 936, aaY + 126, { font: sans(21, 500), color: P.fgDim, maxW: 700 });
      });
    }
    callout(ctx, t, {
      text: 'Disadvantage: fail-over adds hardware and complexity \u2014 and can lose data written just before a failure.',
      x: 100, y: 896, w: 1720, t0: 4.0, color: P.amber, icon: '!', size: 22, h: 62,
    });
  },
};

/* ---------- 6. Availability in numbers ---------- */
const availability: SceneModel = {
  id: 'availability', section: K, kicker: 'Availability patterns', title: 'Availability in numbers',
  duration: 22,
  captions: caps(
    0.4, 'Availability is measured in nines. Three nines allows about 8 hours 45 minutes of downtime a year. Four nines allows about 52 minutes.',
    8.2, 'Components combine differently in sequence and in parallel. In sequence, overall availability is the product of the two.',
    13.6, 'In parallel, overall availability is one minus the product of the failures. Two 99.9% components in parallel reach 99.9999%.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'AVAILABILITY IN NUMBERS', title: 'What a nine costs', deck: 'Downtime budgets — and how components combine in sequence versus in parallel.' });
    table(ctx, t, {
      x: 100, y: y + 16, w: 1000,
      cols: [
        { label: 'Availability', flex: 1 },
        { label: 'Per year', flex: 1 },
        { label: 'Per month', flex: 1 },
        { label: 'Per day', flex: 0.9 },
      ],
      rows: [
        ['99.9%  (3 nines)', '8h 45m 57s', '43m 49.7s', '1m 26.4s'],
        ['99.99%  (4 nines)', '52m 35.7s', '4m 23s', '8.6s'],
        ['99.999% (5 nines)', '5m 15.6s', '26.3s', '0.86s'],
      ],
      t0: 0.5, stagger: 0.35, rowH: 72, size: 24, accentCol: 0,
    });
    callout(ctx, t, {
      text: '99.999% allows just 5 minutes 15 seconds of downtime per year.',
      x: 100, y: 892, w: 1000, t0: 3.6, color: P.amber, icon: '9', size: 22, h: 66,
    });

    // right: sequence vs parallel
    const rx = 1160;
    const ry = y + 30;
    // sequence
    const ea = clamp(prog(t, 1.0, 0.5));
    if (ea > 0) {
      ctx.save();
      ctx.globalAlpha *= ea;
      text(ctx, 'IN SEQUENCE', rx, ry + 18, { font: mono(19, 700), color: P.red, ls: 2 });
      const bx1 = rx;
      const bx2 = rx + 250;
      [[bx1, 'Foo', '99.9%'], [bx2, 'Bar', '99.9%']].forEach(([bx, name, pct], i) => {
        panel(ctx, bx as number, ry + 36, 200, 76, { r: 12, fill: P.panel2, stroke: rgba(P.red, 0.5), lw: 1.4 });
        text(ctx, String(name), (bx as number) + 100, ry + 70, { font: sans(24, 700), color: P.fg, align: 'center' });
        text(ctx, String(pct), (bx as number) + 100, ry + 98, { font: mono(18, 700), color: P.red, align: 'center' });
        if (i === 0) arrow(ctx, bx1 + 204, ry + 74, bx2 - 6, ry + 74, rgba(P.fgMute, 0.8), { lw: 2, head: 10 });
      });
      text(ctx, 'Foo \u00d7 Bar = 99.8%', rx, ry + 162, { font: mono(24, 700), color: P.red });
      text(ctx, 'Availability goes down.', rx, ry + 194, { font: sans(20, 400), color: P.fgDim });
      ctx.restore();
    }
    // parallel
    const eb = clamp(prog(t, 2.6, 0.5));
    if (eb > 0) {
      ctx.save();
      ctx.globalAlpha *= eb;
      const py = ry + 260;
      text(ctx, 'IN PARALLEL', rx, py + 18, { font: mono(19, 700), color: P.green, ls: 2 });
      [[py + 36, 'Foo'], [py + 122, 'Bar']].forEach(([by, name]) => {
        panel(ctx, rx, by as number, 200, 70, { r: 12, fill: P.panel2, stroke: rgba(P.green, 0.5), lw: 1.4 });
        text(ctx, String(name), rx + 100, (by as number) + 34, { font: sans(23, 700), color: P.fg, align: 'center' });
        text(ctx, '99.9%', rx + 100, (by as number) + 58, { font: mono(17, 700), color: P.green, align: 'center' });
      });
      line(ctx, rx + 200, py + 70, rx + 250, py + 70, rgba(P.green, 0.6), 2);
      line(ctx, rx + 200, py + 156, rx + 250, py + 156, rgba(P.green, 0.6), 2);
      line(ctx, rx + 250, py + 70, rx + 250, py + 156, rgba(P.green, 0.6), 2);
      panel(ctx, rx + 250, py + 74, 190, 78, { r: 12, fill: rgba(P.green, 0.1), stroke: rgba(P.green, 0.7), lw: 1.6 });
      text(ctx, 'Combined', rx + 345, py + 108, { font: sans(22, 700), color: P.fg, align: 'center' });
      text(ctx, '99.9999%', rx + 345, py + 138, { font: mono(21, 700), color: P.green, align: 'center' });
      text(ctx, '1 \u2212 (1 \u2212 Foo)(1 \u2212 Bar) = 99.9999%', rx, py + 232, { font: mono(21, 700), color: P.green });
      text(ctx, 'Availability goes up.', rx, py + 264, { font: sans(20, 400), color: P.fgDim });
      ctx.restore();
    }
  },
};

export const SEC_PRINCIPLES: SceneModel[] = [perfScale, latencyThroughput, cap, consistency, failover, availability];
