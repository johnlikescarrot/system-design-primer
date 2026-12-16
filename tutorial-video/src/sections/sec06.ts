import { sceneHeader } from '../chrome';
import {
  P, sans, mono, rgba, panel, roundRect, line, arrow, text, measure, packet, fmt,
  ent, withEnt, flowRow, callout, chips, table, columns, bigStat, bullets, codeBlock,
  ease, tw, lerp, prog, clamp, pulse,
} from '../kit';
import { caps, type SceneModel } from '../types';

const K = 'Playbook & close';

/* ---------- 1. Security ---------- */
const security: SceneModel = {
  id: 'security', section: K, kicker: 'Security', title: 'Security: the four basics',
  duration: 20,
  captions: caps(
    0.4, 'You will not be expected to design a security architecture unless the role demands it — but every candidate should know the basics.',
    6.8, 'Encrypt in transit and at rest. Sanitize every user input or exposed parameter to prevent cross-site scripting and SQL injection. Use parameterized queries. And apply the principle of least privilege.',
    15.0, 'Fold security into your design answers explicitly: it is a first-class requirement, not an afterthought.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'SECURITY', title: 'The four basics', deck: 'Encrypt. Sanitize. Parameterize. Least privilege.' });
    const items = [
      { t: 'Encrypt in transit and at rest', d: 'TLS on every hop; encrypted storage volumes and backups', c: P.cyan, icon: 'E' },
      { t: 'Sanitize all user inputs', d: 'Validate and escape anything a user can send \u2014 prevent XSS', c: P.amber, icon: 'S' },
      { t: 'Use parameterized queries', d: 'Never concatenate SQL \u2014 this stops SQL injection at the source', c: P.green, icon: 'Q' },
      { t: 'Principle of least privilege', d: 'Services and users get the minimum access they need', c: P.violet, icon: 'L' },
    ];
    items.forEach((it, i) => {
      const e = ent(t, 0.4 + i * 0.32, { dir: 'up', dist: 24, dur: 0.48 });
      if (e.a <= 0) return;
      const x = 100 + (i % 2) * 880;
      const yy = y + 20 + Math.floor(i / 2) * 230;
      ctx.save();
      ctx.globalAlpha *= e.a;
      panel(ctx, x, yy + e.dy, 840, 202, { r: 18, fill: P.panel, stroke: rgba(it.c, 0.45), lw: 1.4 });
      roundRect(ctx, x + 28, yy + 30 + e.dy, 62, 62, 14);
      ctx.fillStyle = rgba(it.c, 0.16);
      ctx.fill();
      text(ctx, it.icon, x + 59, yy + 68 + e.dy, { font: mono(26, 700), color: it.c, align: 'center' });
      text(ctx, it.t, x + 112, yy + 70 + e.dy, { font: sans(29, 700), color: P.fg, maxW: 700 });
      text(ctx, it.d, x + 30, yy + 140 + e.dy, { font: sans(22, 400), color: P.fgDim, maxW: 780, lh: 1.3 });
      ctx.restore();
    });
    callout(ctx, t, {
      text: 'Fold security into your answer explicitly: TLS, auth, rate limiting, input validation, least privilege.',
      x: 100, y: 892, w: 1720, t0: 3.2, color: P.cyan, icon: '+', size: 22, h: 62,
    });
  },
};

/* ---------- 2. Back-of-the-envelope method ---------- */
const estimateMethod: SceneModel = {
  id: 'estimate-method', section: K, kicker: 'Estimation', title: 'A repeatable estimation method',
  duration: 20,
  captions: caps(
    0.4, 'Four moves handle almost every estimation question: state assumptions, convert to QPS and storage, anchor on powers of two, then sanity-check the magnitude.',
    7.6, 'Work the numbers on the whiteboard. Round aggressively. An answer within a factor of ten is usually fine if the method is clear.',
    13.8, 'Remember: 2.5 million seconds per month; one request per second is about 2.5 million requests per month.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'ESTIMATION', title: 'A repeatable estimation method', deck: 'Four moves that turn a vague prompt into defensible numbers.' });
    const moves = [
      { k: '01', t: 'State assumptions', d: 'Users, daily actives, actions per user, payload size, retention window', c: P.amber },
      { k: '02', t: 'Convert to rate + volume', d: 'QPS = actions/month \u00f7 2.5M s \u00b7 Storage = volume \u00d7 size \u00d7 retention', c: P.cyan },
      { k: '03', t: 'Anchor on powers of two', d: '2^10 \u2248 1K \u00b7 2^20 \u2248 1M \u00b7 2^30 \u2248 1B \u00b7 2^40 \u2248 1T', c: P.violet },
      { k: '04', t: 'Sanity-check the magnitude', d: 'Does 40k QPS fit one box? Does 1 TB/month fit a cache?', c: P.green },
    ];
    moves.forEach((m, i) => {
      const e = ent(t, 0.4 + i * 0.42, { dir: 'left', dist: 26, dur: 0.48 });
      if (e.a <= 0) return;
      const yy = y + 24 + i * 118 + e.dy;
      ctx.save();
      ctx.globalAlpha *= e.a;
      panel(ctx, 100 + e.dx, yy, 1720, 98, { r: 16, fill: P.panel, stroke: rgba(m.c, 0.42), lw: 1.3 });
      roundRect(ctx, 124 + e.dx, yy + 22, 70, 54, 12);
      ctx.fillStyle = rgba(m.c, 0.16);
      ctx.fill();
      text(ctx, m.k, 159 + e.dx, yy + 57, { font: mono(23, 700), color: m.c, align: 'center' });
      text(ctx, m.t, 218 + e.dx, yy + 42, { font: sans(28, 700), color: P.fg });
      text(ctx, m.d, 218 + e.dx, yy + 74, { font: sans(22, 400), color: P.fgDim, maxW: 1560 });
      ctx.restore();
    });
    callout(ctx, t, {
      text: '2.5M seconds / month \u00b7 1 QPS \u2248 2.5M req/month \u00b7 40 QPS \u2248 100M/month \u00b7 400 QPS \u2248 1B/month',
      x: 100, y: 896, w: 1720, t0: 4.2, color: P.amber, icon: '=', size: 22, h: 62,
    });
  },
};

/* ---------- 3. The 45-minute interview clock ---------- */
const clock: SceneModel = {
  id: 'interview-clock', section: K, kicker: 'Interview', title: 'Managing the 45-minute clock',
  duration: 18,
  captions: caps(
    0.4, 'System design interviews are typically 45 minutes. Budget the time before you start drawing.',
    5.8, 'Spend the first five minutes scoping. Ten minutes on the high-level design. Fifteen on core components. Ten on scaling. Reserve five to summarize.',
    12.6, 'The biggest failure mode is spending thirty minutes in the weeds of one component and never reaching scale.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'INTERVIEW TIMING', title: 'Managing the 45-minute clock', deck: 'A budget keeps you from being interesting in one corner and silent on the rest.' });
    const phases = [
      { name: 'Scope', min: 5, c: P.amber, note: 'Use cases, constraints, assumptions' },
      { name: 'High-level', min: 10, c: P.cyan, note: 'Components and connections' },
      { name: 'Deep dive', min: 15, c: P.violet, note: 'Core components in detail' },
      { name: 'Scale', min: 10, c: P.green, note: 'Bottlenecks and trade-offs' },
      { name: 'Wrap', min: 5, c: P.pink, note: 'Risks, next steps, summary' },
    ];
    // bar
    const bx = 100;
    const by = y + 60;
    const bw = 1720;
    const total = 45;
    // labels
    phases.forEach((p, i) => {
      const a = clamp(prog(t, 1.2 + i * 0.25, 0.45));
      if (a <= 0) return;
      const x0 = bx + (bw * phases.slice(0, i).reduce((s, q) => s + q.min, 0)) / total;
      const w = (bw * p.min) / total;
      ctx.save();
      ctx.globalAlpha *= a;
      text(ctx, p.name, x0 + w / 2, by + 116, { font: sans(24, 700), color: p.c, align: 'center' });
      text(ctx, p.note, x0 + w / 2, by + 148, { font: sans(18, 400), color: P.fgDim, align: 'center', maxW: w - 16, lh: 1.25 });
      ctx.restore();
    });
    // replay the interview: a work clock runs through the 45-minute budget and the
    // playhead marks which phase you should be in, filling each block as it passes.
    const cycle = 14; // seconds per pass through the full 45-minute budget
    const wProgress = ((t - 1.2) / cycle) % 1;
    let accMin = 0;
    phases.forEach((p, i) => {
      const x0 = bx + (bw * accMin) / total;
      const w = (bw * p.min) / total;
      const local = clamp((wProgress * total - accMin) / p.min);
      if (local > 0) {
        ctx.save();
        roundRect(ctx, x0, by, Math.max(4, w - 4), 72, 12);
        ctx.save();
        ctx.beginPath();
        ctx.rect(x0, by, Math.max(4, (w - 4) * local), 72);
        ctx.clip();
        roundRect(ctx, x0, by, Math.max(4, w - 4), 72, 12);
        ctx.fillStyle = rgba(p.c, 0.42);
        ctx.fill();
        ctx.restore();
        roundRect(ctx, x0, by, Math.max(4, w - 4), 72, 12);
        ctx.strokeStyle = rgba(p.c, 0.75);
        ctx.lineWidth = 1.6;
        ctx.stroke();
        if (w > 90) text(ctx, `${p.min}m`, x0 + w / 2 - 2, by + 46, { font: mono(26, 700), color: P.fg, align: 'center' });
        ctx.restore();
      }
      accMin += p.min;
    });
    if (wProgress > 0 || t > 0.9) {
      const px = bx + bw * wProgress;
      line(ctx, px, by - 26, px, by + 96, rgba(P.fg, 0.6), 2);
      ctx.beginPath();
      ctx.arc(px, by - 26, 7, 0, Math.PI * 2);
      ctx.fillStyle = P.fg;
      ctx.fill();
      const workMin = Math.round(wProgress * total);
      text(ctx, `minute ${String(workMin).padStart(2, '0')} of 45`, px, by - 42, {
        font: mono(17, 700), color: P.fg, align: px > 1560 ? 'right' : px < 240 ? 'left' : 'center',
      });
    }

    // checkpoints under the timeline: what the interviewer should have heard by each minute
    const marks = [
      { at: 'At minute 5', c: P.amber, head: 'Scope agreed', body: 'Use cases ranked, constraints and assumptions stated out loud.' },
      { at: 'At minute 15', c: P.cyan, head: 'Sketch on the board', body: 'Clients, API, services, data stores — with arrows and read/write paths.' },
      { at: 'At minute 35', c: P.green, head: 'Bottlenecks named', body: 'Each one paired with the pattern that fixes it and what the fix costs.' },
    ];
    marks.forEach((m, i) => {
      const e = ent(t, 3.6 + i * 0.4, { dir: 'up', dist: 22, dur: 0.5 });
      if (e.a <= 0) return;
      const mx = 100 + i * 580;
      withEnt(ctx, e, mx + 270, 668, () => {
        panel(ctx, mx, 600, 540, 152, { r: 16, fill: rgba(m.c, 0.07), stroke: rgba(m.c, 0.42), lw: 1.4 });
        text(ctx, m.at.toUpperCase(), mx + 28, 634, { font: mono(16, 700), color: m.c, ls: 2 });
        text(ctx, m.head, mx + 28, 676, { font: sans(25, 700), color: P.fg, maxW: 480 });
        text(ctx, m.body, mx + 28, 708, { font: sans(19, 400), color: P.fgDim, maxW: 484, lh: 1.28 });
      });
    });

    callout(ctx, t, {
      text: 'Biggest failure mode: 30 minutes in one component\u2019s weeds, never reaching scale.',
      x: 100, y: 880, w: 1720, t0: 3.2, color: P.red, icon: '!', size: 23, h: 66,
    });
  },
};

/* ---------- 4. The playbook: 10 steps ---------- */
const playbook: SceneModel = {
  id: 'playbook', section: K, kicker: 'Method', title: 'The complete design playbook',
  duration: 26,
  captions: caps(
    0.4, 'Here is the whole film in one checklist. Use it for every design question you ever get.',
    5.2, 'One: restate the problem and scope. Two: state assumptions and estimate. Three: define the API. Four: define the data model.',
    11.4, 'Five: draw the high-level design. Six: pick storage per data shape. Seven: design the read path and the write path separately.',
    16.8, 'Eight: add caching, queues, and CDNs where each buys something. Nine: find the bottleneck and scale it, naming trade-offs. Ten: summarize the risks and the next steps.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'THE PLAYBOOK', title: 'Ten steps for any system design', deck: 'The entire film compressed into a checklist you can carry into the room.' });
    const steps = [
      { k: '1', t: 'Restate & scope', c: P.amber },
      { k: '2', t: 'Assumptions & estimates', c: P.amber },
      { k: '3', t: 'API contract', c: P.cyan },
      { k: '4', t: 'Data model', c: P.cyan },
      { k: '5', t: 'High-level diagram', c: P.cyan },
      { k: '6', t: 'Storage per data shape', c: P.violet },
      { k: '7', t: 'Read path \u00b7 write path', c: P.violet },
      { k: '8', t: 'Cache \u00b7 queue \u00b7 CDN', c: P.green },
      { k: '9', t: 'Bottleneck \u2192 scale + trade-off', c: P.green },
      { k: '10', t: 'Risks & next steps', c: P.pink },
    ];
    steps.forEach((s, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const e = ent(t, 0.4 + i * 0.28, { dir: 'up', dist: 22, dur: 0.44 });
      if (e.a <= 0) return;
      const x = 100 + col * 870;
      const yy = y + 16 + row * 92 + e.dy;
      ctx.save();
      ctx.globalAlpha *= e.a;
      panel(ctx, x, yy, 850, 74, { r: 14, fill: i % 2 === 0 ? P.panel : P.panel2, stroke: rgba(s.c, 0.42), lw: 1.3 });
      roundRect(ctx, x + 16, yy + 14, 46, 46, 11);
      ctx.fillStyle = rgba(s.c, 0.18);
      ctx.fill();
      text(ctx, s.k, x + 39, yy + 45, { font: mono(21, 700), color: s.c, align: 'center' });
      text(ctx, s.t, x + 82, yy + 47, { font: sans(25, 700), color: P.fg, maxW: 740 });
      ctx.restore();
    });
    callout(ctx, t, {
      text: 'Every step ends the same way: name what you chose, and name what it costs.',
      x: 100, y: 898, w: 1720, t0: 4.6, color: P.amber, icon: '=', size: 23, h: 60,
    });
  },
};

/* ---------- 5. Exercise bank ---------- */
const exercises: SceneModel = {
  id: 'exercises', section: K, kicker: 'Practice', title: 'The exercise bank',
  duration: 26,
  captions: caps(
    0.4, 'These are the additional questions the Primer lists. Pick one, set a 45-minute timer, and design it from a blank page before reading any solution.',
    8.0, 'File sync like Dropbox. Search engine like Google. Scalable crawler. Google Docs. A key-value store like Redis. A cache like Memcached.',
    15.0, 'A recommendation system. TinyURL. Chat like WhatsApp. Photo sharing like Instagram. News feed. Timeline. Chat. Graph search. A CDN like Cloudflare. Trending topics. ID generation like Snowflake. Top-k requests.',
    22.6, 'Rate limiter. Stock exchange. Data across multiple data centers. Online multiplayer card game. Garbage collection.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'EXERCISE BANK', title: 'Questions to practice', deck: 'Same method, different prompt. Solve each one on a blank page before comparing.' });
    const qs = [
      'File sync like Dropbox', 'Search engine like Google', 'Scalable web crawler', 'Google Docs',
      'Key-value store like Redis', 'Cache like Memcached', 'Recommendation system', 'TinyURL / Bitly',
      'Chat like WhatsApp', 'Photo sharing like Instagram', 'News feed', 'Timeline',
      'Graph search', 'CDN like Cloudflare', 'Trending topics', 'ID generation like Snowflake',
      'Top-k requests in a window', 'API rate limiter', 'Stock exchange', 'Multi-data-center serving',
      'Online multiplayer card game', 'Garbage collection',
    ];
    qs.forEach((q, i) => {
      const perCol = 8;
      const col = Math.floor(i / perCol);
      const row = i % perCol;
      const e = ent(t, 0.5 + i * 0.09, { dir: 'left', dist: 16, dur: 0.36 });
      if (e.a <= 0) return;
      const x = 100 + col * 590;
      const yy = y + 10 + row * 74 + e.dy;
      ctx.save();
      ctx.globalAlpha *= e.a;
      roundRect(ctx, x, yy, 560, 60, 12);
      ctx.fillStyle = rgba(P.cyan, 0.07);
      ctx.fill();
      ctx.strokeStyle = rgba(P.cyan, 0.32);
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + 28, yy + 30, 5, 0, Math.PI * 2);
      ctx.fillStyle = P.cyan;
      ctx.fill();
      text(ctx, q, x + 48, yy + 38, { font: sans(23, 500), color: P.fg, maxW: 500 });
      ctx.restore();
    });
  },
};

/* ---------- 6. Study guide ---------- */
const studyGuide: SceneModel = {
  id: 'study-guide', section: K, kicker: 'Study guide', title: 'A study plan for any timeline',
  duration: 20,
  captions: caps(
    0.4, 'You do not need to know everything here to prepare for the interview. What you are asked depends on your experience, your role, the company, and luck.',
    8.0, 'Short timeline: aim for breadth and solve some questions. Medium: breadth plus some depth, solve many questions. Long: breadth plus more depth, solve most questions.',
    15.0, 'Also read the engineering blogs of the companies you are interviewing with — questions often come from their domain.',
    22.0, 'Read a few real-world architectures, and work through object-oriented design questions as well as system design ones.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'STUDY GUIDE', title: 'A plan for any timeline', deck: 'Breadth first, then depth. Practice by writing designs, not by reading them.' });
    const rows = [
      { phase: 'Read the system design topics end to end', s: 'yes', m: 'yes', l: 'yes' },
      { phase: 'Read a few engineering blogs for your target companies', s: 'yes', m: 'yes', l: 'yes' },
      { phase: 'Read a few real-world architectures', s: 'yes', m: 'yes', l: 'yes' },
      { phase: 'Review the interview approach', s: 'yes', m: 'yes', l: 'yes' },
      { phase: 'Work through system design questions with solutions', s: 'some', m: 'many', l: 'most' },
      { phase: 'Work through object-oriented design questions', s: 'some', m: 'many', l: 'most' },
      { phase: 'Review the additional interview questions', s: 'some', m: 'many', l: 'most' },
    ];
    table(ctx, t, {
      x: 100, y: y + 16, w: 1720,
      cols: [
        { label: 'Task', flex: 3.2 },
        { label: 'Short', flex: 0.8, align: 'center' },
        { label: 'Medium', flex: 0.8, align: 'center' },
        { label: 'Long', flex: 0.8, align: 'center' },
      ],
      rows: rows.map((r) => [r.phase, r.s, r.m, r.l]),
      t0: 0.45, stagger: 0.28, rowH: 66, size: 22, accentCol: -1,
    });
    callout(ctx, t, {
      text: 'Adjust the plan to your timeline, your experience, the role, and the companies.',
      x: 100, y: 892, w: 1720, t0: 3.6, color: P.green, icon: '\u2713', size: 22, h: 60,
    });
  },
};

/* ---------- 7. Credits ---------- */
const credits: SceneModel = {
  id: 'credits', section: K, kicker: 'Credits', title: 'Credits, sources, and attribution',
  duration: 16,
  captions: caps(
    0.4, 'This film is adapted from Donne Martin\u2019s System Design Primer, copyright 2017, licensed CC BY 4.0. The Primer thanks Hired in Tech, Cracking the Coding Interview, High Scalability, and many contributors.',
    9.0, 'The written guide contains the full text, links, diagrams, Anki flashcards, and the solutions folder with all eight designs. Read it alongside the film.'
  ),
  draw(ctx, t) {
    const y = sceneHeader(ctx, t, { kicker: 'CREDITS', title: 'Sources and attribution', deck: 'An open-source film built on an open-source book.' });
    const rows = [
      { k: 'Source text', v: 'The System Design Primer — Donne Martin and contributors (2017)' },
      { k: 'License', v: 'Creative Commons Attribution 4.0 International (CC BY 4.0)' },
      { k: 'Paintings & diagrams', v: 'Images referenced from the Primer; sources cited there' },
      { k: 'Renderer', v: 'TypeScript · @napi-rs/canvas · FFmpeg (libx264)' },
      { k: 'House style', v: 'OpenDesign HyperFrames composition rules and palette system' },
      { k: 'Typefaces', v: 'Space Grotesk & JetBrains Mono (SIL Open Font License)' },
    ];
    rows.forEach((r, i) => {
      const e = ent(t, 0.4 + i * 0.3, { dir: 'left', dist: 22, dur: 0.44 });
      if (e.a <= 0) return;
      const yy = y + 26 + i * 92 + e.dy;
      ctx.save();
      ctx.globalAlpha *= e.a;
      text(ctx, r.k.toUpperCase(), 100, yy + e.dy, { font: mono(19, 700), color: P.amber, ls: 2 });
      text(ctx, r.v, 100, yy + 34, { font: sans(24, 500), color: P.fg, maxW: 1660 });
      line(ctx, 100, yy + 56, 1820, yy + 56, rgba(P.hair2, 0.4), 1.1);
      ctx.restore();
    });
  },
};

/* ---------- 8. Close ---------- */
const close: SceneModel = {
  id: 'close', section: K, kicker: '', title: 'Designing Systems That Stay Up',
  duration: 14,
  captions: caps(
    0.4, 'That is the System Design Primer in one film. Everything in it is a trade-off: choose deliberately, state the cost, and measure before you change anything.',
    6.8, 'Read the written guide, solve the exercises, and design systems that stay up. Good luck in your interviews.'
  ),
  draw(ctx, t) {
    // slow-drifting background nodes
    ctx.save();
    for (let i = 0; i < 9; i++) {
      const x = 200 + (i * 197) % 1500;
      const y = 220 + Math.sin(t * 0.2 + i * 1.3) * 26 + ((i * 97) % 560);
      const a = 0.05 + 0.04 * Math.sin(t * 0.6 + i);
      ctx.beginPath();
      ctx.arc(x, y, 12 + (i % 3) * 5, 0, Math.PI * 2);
      ctx.fillStyle = rgba(i % 2 ? P.cyan : P.amber, a);
      ctx.fill();
    }
    ctx.restore();

    const e1 = ent(t, 0.2, { dir: 'up', dist: 34, dur: 0.65 });
    withEnt(ctx, e1, 0, 0, () => {
      roundRect(ctx, 100, 264, 46, 6, 3);
      ctx.fillStyle = P.amber;
      ctx.fill();
      text(ctx, 'EVERYTHING IS A TRADE-OFF', 162, 276, { font: mono(24, 700), color: P.amber, ls: 5 });
      text(ctx, 'Designing Systems', 96, 470, { font: sans(112, 700), color: P.fg, ls: -3 });
      text(ctx, 'That Stay Up', 96, 600, { font: sans(112, 700), color: P.amber, ls: -3 });
    });
    line(ctx, 100, 680, 100 + 880 * ease.outQuint(prog(t, 1.0, 1.0)), 680, rgba(P.cyan, 0.65), 2.5);
    const e2 = ent(t, 1.5, { dir: 'up', dist: 22, dur: 0.55 });
    withEnt(ctx, e2, 0, 0, () => {
      text(ctx, 'Read the written guide. Solve the exercises. Then go design something that stays up.', 100, 740, {
        font: sans(29, 400), color: P.fgDim, maxW: 1640,
      });
      text(ctx, 'github.com/johnlikescarrot/system-design-primer', 100, 830, {
        font: mono(23, 700), color: P.cyan, ls: 1,
      });
      text(ctx, 'Adapted from Donne Martin\u2019s System Design Primer · CC BY 4.0', 100, 874, {
        font: mono(19, 500), color: P.fgMute, ls: 1,
      });
    });
    // final card
    const e3 = ent(t, 3.2, { dir: 'scale', dist: 0, dur: 0.6 });
    if (e3.a > 0) {
      withEnt(ctx, e3, 1560, 520, () => {
        panel(ctx, 1400, 430, 320, 180, { r: 20, fill: rgba(P.panel2, 0.8), stroke: rgba(P.amber, 0.5), lw: 1.5 });
        text(ctx, 'STEP 1', 1560, 478, { font: mono(18, 700), color: P.amber, align: 'center', ls: 3 });
        text(ctx, 'Scope', 1560, 530, { font: sans(38, 700), color: P.fg, align: 'center' });
        text(ctx, 'Sketch \u00b7 Deepen \u00b7 Scale', 1560, 574, { font: mono(16, 700), color: P.fgMute, align: 'center' });
      });
    }
  },
};

export const SEC_PLAYBOOK: SceneModel[] = [security, estimateMethod, clock, playbook, exercises, studyGuide, credits, close];
