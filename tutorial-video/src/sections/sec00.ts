import {
  P, W, H, sans, mono, rgba, panel, roundRect, line, arrow, text, measure, packet, mix, fmt,
  bullets, codeBlock, node, pill, bigStat, card, ent, withEnt, archMap, flowRow, callout, chips,
  table, steps, columns, bars, dotCluster, ease, tw, lerp, prog, clamp, pulse, LAYOUT,
} from '../kit';
import { sceneHeader } from '../chrome';
import { caps, type SceneModel } from '../types';

const K = 'Opening';

/* ============================================================
   S-01  Title
   ============================================================ */
const title: SceneModel = {
  id: 'title', section: 'Opening', kicker: '', title: 'Designing Systems That Stay Up',
  duration: 10,
  captions: caps(
    0.6, 'The System Design Primer — an open-source guide to learning how to design large-scale systems and to prepare for the system design interview. Every idea in this film is adapted from it.',
    7.2, 'Everything is a trade-off. Let us begin.'
  ),
  draw(ctx, t) {
    // slow pan grid lines
    ctx.save();
    for (let i = 0; i < 7; i++) {
      const x = 120 + i * 260 + Math.sin(t * 0.2 + i) * 6;
      const a = 0.05 + 0.03 * Math.sin(t * 0.7 + i);
      line(ctx, x, 140, x, 960, rgba(P.cyan, a), 1);
    }
    ctx.restore();

    const e1 = ent(t, 0.15, { dir: 'up', dist: 40, dur: 0.7 });
    withEnt(ctx, e1, 0, 0, () => {
      // kicker
      roundRect(ctx, 100, 254, 46, 6, 3);
      ctx.fillStyle = P.amber;
      ctx.fill();
      text(ctx, 'A VISUAL TUTORIAL FILM', 162, 266, { font: mono(24, 700), color: P.amber, ls: 5 });
      // huge title
      text(ctx, 'Designing Systems', 96, 466, { font: sans(124, 700), color: P.fg, ls: -3 });
      text(ctx, 'That Stay Up', 96, 610, { font: sans(124, 700), color: P.amber, ls: -3 });
      // sub
      text(ctx, 'How to design any large-scale system — and ace every system design interview', 100, 694, {
        font: sans(36, 400), color: P.fgDim, maxW: 1500,
      });
    });
    line(ctx, 100, 760, 100 + 900 * ease.outQuint(prog(t, 0.9, 1.1)), 760, rgba(P.cyan, 0.65), 2.5);
    const e2 = ent(t, 1.25, { dir: 'up', dist: 24, dur: 0.55 });
    withEnt(ctx, e2, 0, 0, () => {
      text(ctx, 'Adapted from Donne Martin\u2019s System Design Primer · CC BY 4.0', 100, 830, {
        font: mono(22, 500), color: P.fgMute, ls: 1,
      });
      text(ctx, 'This film is a companion to the repository — pair it with the written guide and exercises.', 100, 872, {
        font: sans(24, 400), color: P.fgDim,
      });
    });

    // right-side mini service map (motion in place of a still)
    const nodes: { x: number; y: number; label: string; c: string }[] = [
      { x: 1430, y: 300, label: 'CDN', c: P.cyan },
      { x: 1650, y: 470, label: 'LB', c: P.amber },
      { x: 1430, y: 640, label: 'APP', c: P.green },
      { x: 1650, y: 800, label: 'DB', c: P.violet },
      { x: 1210, y: 470, label: 'CACHE', c: P.pink },
    ];
    nodes.forEach((n, i) => {
      const a = clamp(prog(t, 0.7 + i * 0.22, 0.5));
      if (a <= 0) return;
      ctx.save();
      ctx.globalAlpha *= a;
      panel(ctx, n.x - 46, n.y - 24, 108, 48, { r: 12, fill: P.panel2, stroke: rgba(n.c, 0.65), lw: 1.5, glow: rgba(n.c, 0.25) });
      text(ctx, n.label, n.x + 8, n.y + 7, { font: mono(20, 700), color: n.c, align: 'center' });
      ctx.restore();
    });
    const links: [number, number, number, number][] = [
      [1430, 324, 1650, 446],
      [1650, 494, 1430, 616],
      [1430, 664, 1650, 776],
      [1430, 470, 1210, 470],
    ];
    links.forEach(([x1, y1, x2, y2], i) => {
      const a = clamp(prog(t, 1.6 + i * 0.25, 0.6));
      if (a <= 0) return;
      ctx.save();
      ctx.globalAlpha *= a * 0.8;
      line(ctx, x1, y1, x2, y2, rgba(P.cyan, 0.5), 2);
      ctx.restore();
      const ph = ((t * 0.5 + i * 0.3) % 1 + 1) % 1;
      if (t > 2.6) packet(ctx, x1, y1, x2, y2, ph, P.amber, 5.5);
    });
  },
};

/* ============================================================
   S-02  What this film covers
   ============================================================ */
const agenda: SceneModel = {
  id: 'agenda', section: K, kicker: 'Orientation', title: 'What this film covers',
  duration: 22,
  captions: caps(
    0.4, 'The film follows the Primer in order: first principles, then the building blocks, then how to run the interview itself, then eight complete worked designs.',
    8, 'Every chapter is self-contained and marked in the progress bar. Pause anywhere — the on-screen text matches the written guide.',
    15.5, 'Treat the numbers in worked examples as stated assumptions, not universal truths.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, {
      kicker: 'ORIENTATION',
      title: 'What this film covers',
      deck: 'A complete path through the Primer: principles, building blocks, interview method, and full system designs.',
    });
    const items = [
      { n: '01', t: 'Principles of scale · interview method', d: 'Trade-offs, CAP, the four-step method' },
      { n: '02', t: 'Networking, caching, data stores', d: 'DNS, CDN, load balancers, SQL/NoSQL, sharding' },
      { n: '03', t: 'Asynchronism, communication, security', d: 'Queues, TCP/UDP, RPC/REST, least privilege' },
      { n: '04', t: 'Back-of-the-envelope · the playbook', d: 'Powers of two, latency numbers, a repeatable framework' },
      { n: '05', t: 'Eight worked system designs', d: 'Pastebin, Twitter, crawler, Mint, social graph, KV cache, sales rank, AWS-scale' },
      { n: '06', t: 'Exercise bank · study guide · close', d: 'Interview questions, timelines, attribution' },
    ];
    let cy = y + 6;
    const colW = 1720;
    items.forEach((it, i) => {
      const e = ent(t, 0.45 + i * 0.5, { dir: 'left', dist: 28, dur: 0.5 });
      if (e.a <= 0) return;
      ctx.save();
      ctx.globalAlpha *= e.a;
      const yy = cy + e.dy;
      roundRect(ctx, 100, yy - 36, colW, 62, 12);
      ctx.fillStyle = rgba(i % 2 === 0 ? P.panel2 : P.panel, 0.55);
      ctx.fill();
      text(ctx, it.n, 128, yy + 4, { font: mono(24, 700), color: P.amber });
      text(ctx, it.t, 214, yy + 4, { font: sans(27, 700), color: P.fg });
      text(ctx, it.d, 1020, yy + 4, { font: sans(22, 400), color: P.fgDim, maxW: 790 });
      ctx.restore();
      cy += 78;
    });
  },
};

/* ============================================================
   S-03  How to use this film
   ============================================================ */
const howto: SceneModel = {
  id: 'howto', section: K, kicker: 'Orientation', title: 'How to use this film',
  duration: 16,
  captions: caps(
    0.4, 'Three ways to watch. Short on time: take the breadth pass — principles and the interview method. Interview tomorrow: add the playbook and two worked designs.',
    8.2, 'Studying deeply: work every design, then pause and solve the exercises yourself before watching the answer.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'ORIENTATION', title: 'How to use this film', deck: 'Match the film to your timeline — as the Primer\u2019s study guide suggests.' });
    columns(ctx, t, [
      {
        title: 'Interview soon', accent: P.amber, icon: '!',
        items: [
          'Breadth pass: principles + interview method',
          'One hour on the playbook and estimations',
          'Watch two worked designs end to end',
          'Rehearse the four-step method out loud',
        ],
        verdict: 'Aim for breadth',
      },
      {
        title: 'Interview in a few weeks', accent: P.cyan, icon: '~',
        items: [
          'Everything in the short pass',
          'Every building block: DNS, CDN, LB, DB, cache',
          'At least four worked designs',
          'Sketch the architecture of your own system',
        ],
        verdict: 'Breadth + some depth',
      },
      {
        title: 'Studying deeply', accent: P.green, icon: '+',
        items: [
          'Everything in the medium pass',
          'All eight worked designs, pausing to solve first',
          'Complete the exercise bank in the appendix',
          'Read the company engineering blogs for your targets',
        ],
        verdict: 'Breadth + more depth',
      },
    ], { y: y + 16, h: 540, w: 1720, gap: 28, size: 23 });
  },
};

/* ============================================================
   S-04  Everything is a trade-off
   ============================================================ */
const tradeoffs: SceneModel = {
  id: 'tradeoffs', section: K, kicker: 'Orientation', title: 'Everything is a trade-off',
  duration: 17,
  captions: caps(
    0.5, 'The Primer states its core idea early: every system design decision is a trade-off. There is no free lunch in distributed systems.',
    7.5, 'When you name a pattern, also name what it costs. Performance versus scalability. Latency versus throughput. Availability versus consistency.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, {
      kicker: 'THE CORE IDEA',
      title: 'Everything is a trade-off',
      deck: 'No pattern is free. Every decision buys one property by paying for another.',
    });
    // balance / seesaw visual
    const cx = 960;
    const cy = 620;
    const swing = Math.sin(t * 1.1) * 0.09;
    const a = clamp(prog(t, 0.4, 0.6));
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha *= a;
      // fulcrum
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx - 54, cy + 96);
      ctx.lineTo(cx + 54, cy + 96);
      ctx.closePath();
      ctx.fillStyle = P.panel3;
      ctx.fill();
      ctx.strokeStyle = rgba(P.amber, 0.6);
      ctx.lineWidth = 2;
      ctx.stroke();
      // beam
      ctx.translate(cx, cy);
      ctx.rotate(swing);
      roundRect(ctx, -430, -14, 860, 28, 12);
      ctx.fillStyle = P.panel2;
      ctx.fill();
      ctx.strokeStyle = rgba(P.cyan, 0.7);
      ctx.lineWidth = 2;
      ctx.stroke();
      // left pan: performance
      roundRect(ctx, -470, 14, 250, 86, 16);
      ctx.fillStyle = rgba(P.cyan, 0.14);
      ctx.fill();
      ctx.strokeStyle = rgba(P.cyan, 0.7);
      ctx.stroke();
      text(ctx, 'PERFORMANCE', -345, 68, { font: mono(23, 700), color: P.cyan, align: 'center' });
      // right pan: scalability
      roundRect(ctx, 220, 14, 250, 86, 16);
      ctx.fillStyle = rgba(P.amber, 0.14);
      ctx.fill();
      ctx.strokeStyle = rgba(P.amber, 0.7);
      ctx.stroke();
      text(ctx, 'SCALABILITY', 345, 68, { font: mono(23, 700), color: P.amber, align: 'center' });
      ctx.restore();
    }
    const pairs = [
      { a: 'Latency', b: 'Throughput', c1: P.cyan, c2: P.violet },
      { a: 'Availability', b: 'Consistency', c1: P.green, c2: P.red },
      { a: 'Cost', b: 'Complexity', c1: P.amber, c2: P.pink },
    ];
    pairs.forEach((p, i) => {
      const e = ent(t, 2.4 + i * 1.1, { dir: 'up', dist: 26, dur: 0.5 });
      if (e.a <= 0) return;
      ctx.save();
      ctx.globalAlpha *= e.a;
      const xx = 200 + i * 540;
      const yy = 840 + e.dy;
      panel(ctx, xx, yy - 44, 460, 74, { r: 14, fill: P.panel2, stroke: rgba(P.hair2, 0.9) });
      text(ctx, p.a, xx + 100, yy + 4, { font: sans(26, 700), color: p.c1, align: 'center' });
      text(ctx, 'vs', xx + 230, yy + 4, { font: mono(20, 700), color: P.fgMute, align: 'center' });
      text(ctx, p.b, xx + 360, yy + 4, { font: sans(26, 700), color: p.c2, align: 'center' });
      ctx.restore();
    });
  },
};

/* ============================================================
   S-05  How to approach a system design interview
   ============================================================ */
const approach: SceneModel = {
  id: 'approach', section: K, kicker: 'Interview', title: 'How to approach a system design interview',
  duration: 26,
  captions: caps(
    0.4, 'The system design interview is an open-ended conversation, and you are expected to lead it. The Primer gives a four-step structure.',
    6.5, 'Step one: outline use cases, constraints, and assumptions. Ask who uses it, how many users, how much data, how many requests per second, and the read-to-write ratio.',
    14, 'Step two: create a high-level design with all important components, and justify each one.',
    18.5, 'Step three: go deep on the core components. Step four: scale the design, naming bottlenecks and trade-offs at each step.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, {
      kicker: 'THE INTERVIEW METHOD',
      title: 'How to approach a system design interview',
      deck: 'An open-ended conversation. You are expected to lead it. Use the same four steps every time.',
    });
    const active = t < 6.2 ? 0 : t < 13.6 ? 1 : t < 18.4 ? 2 : 3;
    steps(ctx, t, [
      { n: '1', t: 'Outline use cases, constraints, assumptions', d: 'Who uses it? How many users? How much data, how many requests per second, what read:write ratio?' },
      { n: '2', t: 'Create a high-level design', d: 'Sketch the main components and the connections between them. Justify each idea.' },
      { n: '3', t: 'Design the core components', d: 'Dive into details: hashing, schema, API, object-oriented design for the hot path.' },
      { n: '4', t: 'Scale the design', d: 'Find the bottlenecks. Add load balancers, caching, sharding, queues — and say what each one costs.' },
    ], { x: 100, y: y + 20, w: 1120, t0: 0.45, stagger: 0.55, step: active, size: 30, gap: 10 });

    // right-side persistent 4-step ring
    const cx = 1580;
    const cy = 620;
    const R = 150;
    const a0 = clamp(prog(t, 0.5, 0.6));
    if (a0 > 0) {
      ctx.save();
      ctx.globalAlpha *= a0;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(P.hair2, 0.7);
      ctx.lineWidth = 3;
      ctx.stroke();
      steps(Array(4).fill(0) as never, 0, [], { x: 0, y: 0 }); // no-op, keeps helper referenced
      const names = ['SCOPE', 'SKETCH', 'DEEPEN', 'SCALE'];
      const cols = [P.amber, P.cyan, P.violet, P.green];
      for (let i = 0; i < 4; i++) {
        const ang = -Math.PI / 2 + (i * Math.PI * 2) / 4 + Math.PI / 4;
        const nx = cx + Math.cos(ang) * R;
        const ny = cy + Math.sin(ang) * R;
        const on = i === active;
        ctx.beginPath();
        ctx.arc(nx, ny, on ? 38 : 30, 0, Math.PI * 2);
        ctx.fillStyle = on ? cols[i] : P.panel3;
        ctx.fill();
        ctx.strokeStyle = rgba(cols[i], 0.8);
        ctx.lineWidth = 2;
        ctx.stroke();
        text(ctx, String(i + 1), nx, ny + 1, { font: mono(24, 700), color: on ? P.bg : cols[i], align: 'center', baseline: 'middle' });
        text(ctx, names[i], nx, ny + (ny > cy ? 62 : -54), { font: mono(17, 700), color: on ? cols[i] : P.fgMute, align: 'center', ls: 1.5 });
      }
      text(ctx, '4 STEPS', cx, cy + 8, { font: mono(20, 700), color: P.fgMute, align: 'center', ls: 3 });
      ctx.restore();
    }
  },
};

/* ============================================================
   S-06  Step 1 in depth
   ============================================================ */
const step1: SceneModel = {
  id: 'step1', section: K, kicker: 'Interview', title: 'Step 1 — scope the problem',
  duration: 22,
  captions: caps(
    0.5, 'Gather requirements and scope the problem before drawing anything. These are the questions the Primer suggests asking.',
    8.5, 'Convert those answers into numbers you can reason about: users, requests per second, storage per month and over three years, and the read-to-write ratio.',
    16, 'State your assumptions out loud. An interviewer can correct a stated assumption; they cannot correct a hidden one.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'STEP 1', title: 'Scope the problem before you draw', deck: 'Gather requirements. Ask questions. State assumptions — then turn them into numbers.' });
    const qs = [
      'Who is going to use it?',
      'How are they going to use it?',
      'How many users are there?',
      'What are the inputs and outputs?',
      'How much data do we expect to handle?',
      'How many requests per second do we expect?',
      'What is the expected read-to-write ratio?',
    ];
    // two columns of questions
    qs.forEach((q, i) => {
      const col = i < 4 ? 0 : 1;
      const row = i < 4 ? i : i - 4;
      const e = ent(t, 0.45 + i * 0.22, { dir: 'left', dist: 22, dur: 0.45 });
      if (e.a <= 0) return;
      ctx.save();
      ctx.globalAlpha *= e.a;
      const x = 100 + col * 700;
      const yy = y + 18 + row * 66 + e.dy;
      roundRect(ctx, x, yy - 34, 620, 56, 12);
      ctx.fillStyle = rgba(P.panel2, 0.7);
      ctx.fill();
      ctx.strokeStyle = rgba(P.hair2, 0.8);
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + 30, yy - 6, 6, 0, Math.PI * 2);
      ctx.fillStyle = i < 4 ? P.amber : P.cyan;
      ctx.fill();
      text(ctx, q, x + 54, yy + 2, { font: sans(25, 500), color: P.fg, maxW: 550 });
      ctx.restore();
    });
    // bottom transformation strip
    const stripA = clamp(prog(t, 7.4, 0.6));
    if (stripA > 0) {
      ctx.save();
      ctx.globalAlpha *= stripA;
      const stripY = 906;
      line(ctx, 100, stripY - 20, 1820, stripY - 20, rgba(P.hair2, 0.5), 1.2);
      const flow = ['ASSUMPTIONS', 'QPS', 'STORAGE / MO', '3-YEAR GROWTH', 'READ : WRITE'];
      let x = 100;
      flow.forEach((f, i) => {
        const w = measure(ctx, f, mono(21, 700)) + 34;
        const on = Math.floor((t - 7.4) * 1.6) % flow.length === i && t < 16;
        roundRect(ctx, x, stripY, w, 42, 10);
        ctx.fillStyle = on ? rgba(P.amber, 0.22) : rgba(P.cyan, 0.08);
        ctx.fill();
        ctx.strokeStyle = rgba(on ? P.amber : P.cyan, 0.55);
        ctx.lineWidth = 1.3;
        ctx.stroke();
        text(ctx, f, x + 17, stripY + 28, { font: mono(21, 700), color: on ? P.amber : P.cyan });
        x += w;
        if (i < flow.length - 1) {
          text(ctx, '\u2192', x + 12, stripY + 29, { font: mono(22, 700), color: P.fgMute });
          x += 44;
        }
      });
      ctx.restore();
    }
  },
};

/* ============================================================
   S-07  Steps 2–4
   ============================================================ */
const steps234: SceneModel = {
  id: 'steps234', section: K, kicker: 'Interview', title: 'Steps 2–4 — sketch, deepen, scale',
  duration: 20,
  captions: caps(
    0.4, 'Step two is the high-level design: sketch the important components and their connections, and justify your ideas.',
    6.8, 'Step three dives into the core components — for a URL shortener, that means generating and storing a hash, translating it back, and the API around it.',
    13.4, 'Step four scales the design. Identify bottlenecks, then add the patterns from the rest of this film: load balancers, horizontal scaling, caching, sharding.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'STEPS 2 · 3 · 4', title: 'Sketch, deepen, then scale', deck: 'Each step turns the previous sketch into a more precise — and more defensible — architecture.' });
    const stages = [
      {
        k: '02', title: 'High-level design', color: P.cyan,
        boxes: ['Client', 'Web layer', 'Database'],
        notes: ['Sketch main components', 'Draw connections', 'Justify choices'],
        t0: 0.4,
      },
      {
        k: '03', title: 'Core components', color: P.violet,
        boxes: ['Client', 'Web layer', 'Hash + store', 'Database'],
        notes: ['Hashing + collisions', 'Schema + API', 'Object design'],
        t0: 6.4,
      },
      {
        k: '04', title: 'Scale the design', color: P.green,
        boxes: ['Client', 'LB + Web', 'Cache', 'Sharded DB'],
        notes: ['Find bottlenecks', 'Add patterns', 'Name trade-offs'],
        t0: 13.0,
      },
    ];
    stages.forEach((st, si) => {
      const e = ent(t, st.t0, { dir: 'up', dist: 30, dur: 0.55 });
      if (e.a <= 0) return;
      const x = 100 + si * 590;
      const w = 540;
      withEnt(ctx, e, x + w / 2, 620, () => {
        const active = (si === 0 && t < 6.2) || (si === 1 && t >= 6.2 && t < 12.8) || (si === 2 && t >= 12.8);
        panel(ctx, x, 330, w, 560, {
          r: 20, fill: P.panel, stroke: rgba(st.color, active ? 0.85 : 0.35), lw: active ? 2.2 : 1.4,
          glow: rgba(st.color, active ? 0.2 : 0.06), glowBlur: 30,
        });
        text(ctx, st.k, x + 34, 392, { font: mono(26, 700), color: st.color });
        text(ctx, st.title, x + 34, 438, { font: sans(32, 700), color: P.fg });
        // mini diagram column
        st.boxes.forEach((b, bi) => {
          const by = 486 + bi * 78;
          const ba = clamp(prog(t, st.t0 + 0.35 + bi * 0.16, 0.35));
          if (ba <= 0) return;
          ctx.save();
          ctx.globalAlpha *= ba;
          roundRect(ctx, x + 40, by, w - 80, 54, 12);
          ctx.fillStyle = rgba(st.color, 0.13);
          ctx.fill();
          ctx.strokeStyle = rgba(st.color, 0.55);
          ctx.lineWidth = 1.3;
          ctx.stroke();
          text(ctx, b, x + w / 2, by + 35, { font: sans(23, 700), color: P.fg, align: 'center' });
          if (bi < st.boxes.length - 1) {
            arrow(ctx, x + w / 2, by + 56, x + w / 2, by + 76, rgba(P.fgMute, 0.8), { lw: 2, head: 9 });
          }
          ctx.restore();
        });
        // notes
        st.notes.forEach((n, ni) => {
          const na = clamp(prog(t, st.t0 + 0.7 + ni * 0.18, 0.35));
          if (na <= 0) return;
          ctx.save();
          ctx.globalAlpha *= na;
          ctx.beginPath();
          ctx.arc(x + 46, 796 + ni * 34, 4, 0, Math.PI * 2);
          ctx.fillStyle = st.color;
          ctx.fill();
          text(ctx, n, x + 62, 802 + ni * 34, { font: sans(21, 400), color: P.fgDim });
          ctx.restore();
        });
      });
    });
  },
};

/* ============================================================
   S-08  Back-of-the-envelope
   ============================================================ */
const envelope: SceneModel = {
  id: 'envelope', section: K, kicker: 'Interview', title: 'Back-of-the-envelope calculations',
  duration: 18,
  captions: caps(
    0.5, 'You will be asked to estimate by hand. Two references do most of the work: the powers-of-two table, and the latency numbers every programmer should know.',
    7.2, 'Estimate out loud, round aggressively, and sanity-check the answer against something you already know — like 2.5 million seconds in a month.',
    13, 'The same estimates reappear in every worked design later in the film.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'ESTIMATION', title: 'Back-of-the-envelope calculations', deck: 'Powers of two and latency numbers do most of the estimation work. Round hard.' });
    // left: key anchors
    const anchors = [
      { v: '2.5M', l: 'seconds in a month', c: P.amber },
      { v: '1 QPS', l: '\u2248 2.5M requests / month', c: P.cyan },
      { v: '40 QPS', l: '\u2248 100M requests / month', c: P.cyan },
      { v: '400 QPS', l: '\u2248 1B requests / month', c: P.cyan },
    ];
    anchors.forEach((a, i) => {
      bigStat(ctx, t, { x: 110, y: 440 + i * 122, value: a.v, label: a.l, color: a.c, t0: 0.5 + i * 0.35, size: 58 });
    });
    // right: powers of two cards
    const pow = [
      ['2^10', '1,024', '~1 thousand', '1 KB'],
      ['2^20', '1,048,576', '~1 million', '1 MB'],
      ['2^30', '1,073,741,824', '~1 billion', '1 GB'],
      ['2^40', '1.1 \u00d7 10^12', '~1 trillion', '1 TB'],
    ];
    const pA = clamp(prog(t, 1.0, 0.5));
    if (pA > 0) {
      ctx.save();
      ctx.globalAlpha *= pA;
      const px = 900;
      const py = 400;
      const cw = 220;
      pow.forEach((r, i) => {
        const e = ent(t, 1.0 + i * 0.22, { dir: 'up', dist: 24, dur: 0.45 });
        if (e.a <= 0) return;
        ctx.save();
        ctx.globalAlpha *= e.a;
        const xx = px + i * (cw + 16);
        panel(ctx, xx, py + e.dy, cw, 210, { r: 16, fill: P.panel, stroke: rgba(P.cyan, 0.4), lw: 1.4 });
        text(ctx, r[0], xx + cw / 2, py + e.dy + 62, { font: mono(36, 700), color: P.cyan, align: 'center' });
        text(ctx, r[1], xx + cw / 2, py + e.dy + 104, { font: mono(21, 500), color: P.fg, align: 'center' });
        text(ctx, r[2], xx + cw / 2, py + e.dy + 142, { font: sans(21, 500), color: P.fgDim, align: 'center' });
        text(ctx, r[3], xx + cw / 2, py + e.dy + 180, { font: mono(22, 700), color: P.amber, align: 'center' });
        ctx.restore();
      });
      ctx.restore();
    }
    callout(ctx, t, {
      text: '1 ns = 10\u207b\u2079 s   ·   1 \u00b5s = 1,000 ns   ·   1 ms = 1,000 \u00b5s',
      x: 900, y: 660, w: 820, t0: 2.2, color: P.cyan, icon: '\u2248', h: 66, size: 23,
    });
    callout(ctx, t, {
      text: 'State every assumption explicitly — then check the order of magnitude.',
      x: 900, y: 760, w: 820, t0: 4.5, color: P.amber, icon: '!', h: 66, size: 23,
    });
  },
};

/* ============================================================
   S-09  The latency ladder
   ============================================================ */
const latency: SceneModel = {
  id: 'latency', section: K, kicker: 'Interview', title: 'Latency numbers every programmer should know',
  duration: 22,
  captions: caps(
    0.6, 'These are the numbers the Primer calls out for back-of-the-envelope reasoning. They span nine orders of magnitude, so the chart is logarithmic.',
    8.5, 'Today\u2019s hardware is faster than these 2012-era figures, but the ratios still teach the right lesson: memory is cheap, disk seeks are not, and cross-ocean round trips dominate everything.',
    16.5, 'If you remember one line: prefer memory over SSD, SSD over spinning disk, and same-datacenter over cross-region.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'LATENCY NUMBERS', title: 'Nine orders of magnitude', deck: 'A log-scale ladder of the classic latency numbers from the Primer.' });
    const rows = [
      { label: 'L1 cache reference', ns: 0.5, display: '0.5 ns', c: P.green },
      { label: 'Branch mispredict', ns: 5, display: '5 ns', c: P.green },
      { label: 'L2 cache reference', ns: 7, display: '7 ns', c: P.green },
      { label: 'Mutex lock / unlock', ns: 25, display: '25 ns', c: P.green },
      { label: 'Main memory reference', ns: 100, display: '100 ns', c: P.cyan },
      { label: 'Compress 1 KB (Zippy)', ns: 10_000, display: '10 \u00b5s', c: P.cyan },
      { label: 'Send 1 KB over 1 Gbps', ns: 10_000, display: '10 \u00b5s', c: P.cyan },
      { label: 'Read 4 KB random from SSD', ns: 150_000, display: '150 \u00b5s', c: P.violet },
      { label: 'Read 1 MB sequentially, memory', ns: 250_000, display: '250 \u00b5s', c: P.cyan },
      { label: 'Round trip within a datacenter', ns: 500_000, display: '500 \u00b5s', c: P.violet },
      { label: 'Read 1 MB sequentially, SSD', ns: 1_000_000, display: '1 ms', c: P.violet },
      { label: 'Disk (HDD) seek', ns: 10_000_000, display: '10 ms', c: P.amber },
      { label: 'Read 1 MB sequentially, 1 Gbps', ns: 10_000_000, display: '10 ms', c: P.amber },
      { label: 'Read 1 MB sequentially, HDD', ns: 30_000_000, display: '30 ms', c: P.amber },
      { label: 'Packet CA \u2192 Netherlands \u2192 CA', ns: 150_000_000, display: '150 ms', c: P.red },
    ];
    const rowH = 42;
    const startY = y + 10;
    const bx = 620;
    const bw = 900;
    const minLog = Math.log10(0.5);
    const maxLog = Math.log10(150_000_000);
    rows.forEach((r, i) => {
      const t1 = 0.25 + i * 0.16;
      const e = ent(t, t1, { dir: 'left', dist: 16, dur: 0.4 });
      if (e.a <= 0) return;
      const yy = startY + i * rowH;
      const p = ease.outQuint(prog(t, t1 + 0.05, 0.8));
      const frac = (Math.log10(r.ns) - minLog) / (maxLog - minLog);
      ctx.save();
      ctx.globalAlpha *= e.a;
      text(ctx, r.label, 100, yy + 22 + e.dy, { font: sans(22, 500), color: P.fgDim, maxW: 480 });
      roundRect(ctx, bx, yy + 6, bw, 18, 9);
      ctx.fillStyle = rgba(P.hair2, 0.3);
      ctx.fill();
      const wv = Math.max(8, bw * frac * p);
      const g = ctx.createLinearGradient(bx, 0, bx + wv, 0);
      g.addColorStop(0, rgba(r.c, 0.35));
      g.addColorStop(1, r.c);
      roundRect(ctx, bx, yy + 6, wv, 18, 9);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.globalAlpha *= clamp(prog(t, t1 + 0.4, 0.4)) * e.a;
      text(ctx, r.display, bx + bw + 24, yy + 23 + e.dy, { font: mono(21, 700), color: r.c });
      ctx.restore();
    });
  },
};

/* ============================================================
   S-10  Chapter roadmap
   ============================================================ */
const roadmap: SceneModel = {
  id: 'roadmap', section: K, kicker: 'Orientation', title: 'The roadmap ahead',
  duration: 14,
  captions: caps(
    0.5, 'Next: the principles. Performance versus scalability, latency versus throughput, availability versus consistency, and the CAP theorem.',
    5.5, 'Then the building blocks — DNS, CDNs, load balancers, reverse proxies, databases, caches, queues, protocols, and security.',
    10, 'Then the playbook — a repeatable method for any design question — and eight complete worked designs.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'ROADMAP', title: 'Where we go next', deck: 'Principle first, then machinery, then method, then practice.' });
    flowRow(ctx, t, [
      { label: 'Principles', sub: 'trade-offs \u00b7 CAP', color: P.amber, icon: 'P' },
      { label: 'Building blocks', sub: 'DNS \u00b7 CDN \u00b7 LB \u00b7 DB \u00b7 cache', color: P.cyan, icon: 'B' },
      { label: 'Async + comms', sub: 'queues \u00b7 TCP/UDP \u00b7 REST', color: P.violet, icon: 'A' },
      { label: 'Playbook', sub: 'a repeatable method', color: P.green, icon: 'M' },
      { label: '8 worked designs', sub: 'end-to-end practice', color: P.pink, icon: 'D' },
    ], { x: 90, y: 470, w: 1740, gap: 40, h: 130, t0: 0.4, stagger: 0.55, size: 25,
         packets: [{ color: P.amber, speed: 0.5, count: 2, every: 0.5 }] });
    const notes = [
      { t: 'Every topic ends with its trade-offs', x: 100, c: P.amber },
      { t: 'Each design follows the same four steps', x: 730, c: P.cyan },
      { t: 'Exercises close the loop at the end', x: 1320, c: P.green },
    ];
    notes.forEach((n, i) => {
      const e = ent(t, 3.6 + i * 0.6, { dir: 'up', dist: 20, dur: 0.45 });
      if (e.a <= 0) return;
      text(ctx, n.t, n.x, 720 + e.dy, { font: sans(23, 500), color: n.c });
    });
  },
};

export const SEC_OPENING: SceneModel[] = [title, agenda, howto, tradeoffs, approach, step1, steps234, envelope, latency, roadmap];
