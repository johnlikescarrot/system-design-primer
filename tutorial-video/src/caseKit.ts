// Reusable "worked design" scene builders. Each case in sec04 is a config object;
// these builders turn it into the standard six-beat structure:
//   cover → scope & estimates → high-level design → core components → scale → trade-offs & exercise
import type { CanvasRenderingContext2D as Ctx } from '@napi-rs/canvas';
import { sceneHeader } from './chrome';
import {
  P, sans, mono, rgba, panel, roundRect, line, arrow, text, measure, packet, fmt,
  ent, withEnt, flowRow, callout, chips, table, columns, bigStat, codeBlock, bullets,
  ease, tw, lerp, prog, clamp, pulse,
} from './kit';
import { caps, type SceneModel } from './types';

export type FlowBoxSpec = { label: string; sub?: string; color?: string; icon?: string; parts?: string[] };

export type CaseCfg = {
  id: string;
  name: string;
  subtitle: string;
  accent?: string;
  overview: string[];
  assumptions: string[];
  usage: { v: string; l: string; c?: string }[];
  usageNote?: string;
  highLevel: FlowBoxSpec[];
  highLevelNote: string;
  deep: {
    title: string;
    kicker: string;
    bullets?: string[];
    code?: { title: string; lines: string[] };
    flow?: FlowBoxSpec[];
    note?: string;
  }[];
  scale: { bottleneck: string; fix: string; detail: string }[];
  scaleNote: string;
  tradeoffs: { a: string; b: string; c?: string }[];
  exercise: { prompt: string; sub: string };
};

const T = (id: string, title: string, c: string) => `${id}`;

/* ---------- vertical flow diagram for the right column of deep-dive scenes ---------- */
function flowCol(
  ctx: Ctx,
  t: number,
  boxes: FlowBoxSpec[],
  o: { x: number; y: number; w: number; t0?: number; h?: number; gap?: number; stagger?: number } = { x: 0, y: 0, w: 100 }
) {
  const { x, y, w, t0 = 0.3, h = 84, gap = 36, stagger = 0.24 } = o;
  let cy = y;
  boxes.forEach((b, i) => {
    const col = b.color ?? P.cyan;
    const e = ent(t, t0 + i * stagger, { dir: 'up', dist: 20, dur: 0.42 });
    if (e.a > 0) {
      ctx.save();
      ctx.globalAlpha *= e.a;
      const yy = cy + e.dy;
      panel(ctx, x, yy, w, h, { r: 14, fill: P.panel2, stroke: rgba(col, 0.55), lw: 1.4, glow: rgba(col, 0.12), glowBlur: 18 });
      roundRect(ctx, x, yy, 6, h, 3);
      ctx.fillStyle = col;
      ctx.fill();
      let tx = x + 24;
      if (b.icon) {
        roundRect(ctx, x + 18, yy + h / 2 - 20, 40, 40, 9);
        ctx.fillStyle = rgba(col, 0.16);
        ctx.fill();
        text(ctx, b.icon, x + 38, yy + h / 2 + 1, { font: mono(18, 700), color: col, align: 'center', baseline: 'middle' });
        tx = x + 70;
      }
      text(ctx, b.label, tx, yy + (b.sub ? h / 2 - 4 : h / 2 + 8), { font: sans(23, 700), color: P.fg, maxW: w - (tx - x) - 16 });
      if (b.sub) text(ctx, b.sub, tx, yy + h / 2 + 22, { font: mono(15, 500), color: P.fgDim, maxW: w - (tx - x) - 16 });
      if (b.parts?.length) {
        let px = x + 20;
        const py = yy + h + 10;
        b.parts.forEach((pt) => {
          const pw = measure(ctx, pt, mono(14, 500)) + 18;
          if (px + pw > x + w - 8) return;
          roundRect(ctx, px, py, pw, 26, 7);
          ctx.fillStyle = rgba(col, 0.12);
          ctx.fill();
          text(ctx, pt, px + 9, py + 18, { font: mono(14, 500), color: P.fgDim });
          px += pw + 6;
        });
      }
      ctx.restore();
    }
    if (i < boxes.length - 1) {
      const ap = ease.outCubic(prog(t, t0 + i * stagger + 0.25, 0.3));
      if (ap > 0) arrow(ctx, x + w / 2, cy + h + 4, x + w / 2, cy + h + gap - 4, rgba(P.fgMute, 0.8), { lw: 2.2, p: ap, head: 10 });
    }
    cy += h + gap + (b.parts?.length ? 30 : 0);
  });
}

export function buildCase(cfg: CaseCfg): SceneModel[] {
  const accent = cfg.accent ?? P.cyan;
  const id = cfg.id;
  const out: SceneModel[] = [];

  /* ---- 1. cover ---- */
  out.push({
    id: `${id}-cover`, section: 'Worked designs', kicker: 'WORKED DESIGN', title: cfg.name,
    duration: 11,
    captions: caps(
      0.3, `${cfg.name}. ${cfg.subtitle}`,
      5.6, 'As the Primer does: scope it, sketch it, go deep on the core components, then scale it.'
    ),
    draw(ctx, t) {
      const y = sceneHeader(ctx, t, { kicker: 'WORKED DESIGN', title: cfg.name, deck: cfg.subtitle, accent });
      // big number watermark
      const wn = ['01', '02', '03', '04', '05', '06', '07', '08'][
        ['pastebin', 'twitter', 'crawler', 'mint', 'social', 'cache', 'sales', 'aws'].indexOf(id)
      ] ?? '01';
      ctx.save();
      ctx.globalAlpha = 0.07 * clamp(prog(t, 0.1, 0.8));
      text(ctx, wn, 1760, 800, { font: sans(520, 700), color: accent, align: 'right' });
      ctx.restore();
      const startY = y + 26;
      cfg.overview.forEach((o, i) => {
        // split "Title — detail" on the first em dash if present
        const [head, ...rest] = o.split(' — ');
        const e = ent(t, 0.5 + i * 0.42, { dir: 'left', dist: 26, dur: 0.48 });
        if (e.a <= 0) return;
        const yy = startY + i * 104 + e.dy;
        ctx.save();
        ctx.globalAlpha *= e.a;
        panel(ctx, 100, yy - 34, 1180, 88, { r: 14, fill: rgba(P.panel2, 0.75), stroke: rgba(accent, 0.3), lw: 1.2 });
        roundRect(ctx, 100, yy - 34, 6, 88, 3);
        ctx.fillStyle = accent;
        ctx.fill();
        text(ctx, head, 132, yy + 8, { font: sans(28, 700), color: P.fg, maxW: 1120 });
        if (rest.length) text(ctx, rest.join(' — '), 132, yy + 40, { font: sans(22, 400), color: P.fgDim, maxW: 1120 });
        ctx.restore();
      });
      chips(ctx, t, ['STEP 1 · SCOPE', 'STEP 2 · SKETCH', 'STEP 3 · DEEPEN', 'STEP 4 · SCALE'], {
        x: 100, y: 916, t0: 2.6, stagger: 0.2, color: accent, size: 19,
      });
    },
  });

  /* ---- 2. scope & estimates ---- */
  out.push({
    id: `${id}-scope`, section: 'Worked designs', kicker: 'STEP 1 · SCOPE', title: `${cfg.name} — constraints and estimates`,
    duration: 18,
    captions: caps(
      0.3, 'State your assumptions first. Then turn them into numbers: users, requests per second, and storage growth.',
      9.2, cfg.usageNote ?? 'These are stated assumptions for the exercise — scale them to whatever the interviewer asks for.'
    ),
    draw(ctx, t) {
      const y = sceneHeader(ctx, t, { kicker: 'STEP 1 · SCOPE & ESTIMATE', title: 'Constraints and estimates', deck: 'Assumptions first — then the numbers that follow from them.', accent });
      // left: assumptions
      const lx = 100;
      let ly = y + 14;
      text(ctx, 'ASSUMPTIONS', lx, ly, { font: mono(19, 700), color: accent, ls: 2.4, alpha: clamp(prog(t, 0.3, 0.4)) });
      ly += 18;
      line(ctx, lx, ly, lx + 760, ly, rgba(accent, 0.4), 1.4, [6, 6]);
      ly += 42;
      cfg.assumptions.forEach((a, i) => {
        const e = ent(t, 0.45 + i * 0.28, { dir: 'left', dist: 20, dur: 0.42 });
        if (e.a <= 0) return;
        ctx.save();
        ctx.globalAlpha *= e.a;
        ctx.beginPath();
        ctx.arc(lx + 8, ly + e.dy - 7, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.fill();
        text(ctx, a, lx + 30, ly + e.dy, { font: sans(24, 500), color: P.fg, maxW: 720 });
        ctx.restore();
        ly += 46;
      });
      // right: usage stats
      const rx = 980;
      const ra = clamp(prog(t, 2.0, 0.5));
      if (ra > 0) {
        ctx.save();
        ctx.globalAlpha *= ra;
        text(ctx, 'BACK-OF-THE-ENVELOPE', rx, y + 14, { font: mono(19, 700), color: P.amber, ls: 2.4 });
        line(ctx, rx, y + 32, rx + 840, y + 32, rgba(P.amber, 0.4), 1.4, [6, 6]);
        ctx.restore();
      }
      cfg.usage.forEach((u, i) => {
        const yy = y + 126 + i * 138;
        bigStat(ctx, t, {
          x: rx, y: yy, value: u.v, label: u.l, color: u.c ?? P.amber,
          t0: 2.3 + i * 0.4, size: 47,
        });
      });
    },
  });

  /* ---- 3. high-level design ---- */
  out.push({
    id: `${id}-high`, section: 'Worked designs', kicker: 'STEP 2 · SKETCH', title: `${cfg.name} — high-level design`,
    duration: 17,
    captions: caps(
      0.3, 'Step two: sketch the main components and the connections between them.',
      8.4, cfg.highLevelNote
    ),
    draw(ctx, t) {
      const y = sceneHeader(ctx, t, { kicker: 'STEP 2 · HIGH-LEVEL DESIGN', title: 'The high-level design', deck: 'Components and connections — justified, not just drawn.', accent });
      flowRow(ctx, t, cfg.highLevel, {
        x: 90, y: y + 76, w: 1740, gap: 46, h: 128, t0: 0.35, stagger: 0.5, size: 24,
        packets: [{ color: accent, speed: 0.55, count: 2, every: 0.5 }],
      });
      callout(ctx, t, { text: cfg.highLevelNote, x: 100, y: 878, w: 1720, t0: 2.4, color: accent, icon: '\u2192', size: 25 });
    },
  });

  /* ---- 4. deep dives ---- */
  cfg.deep.forEach((d, di) => {
    out.push({
      id: `${id}-deep-${di + 1}`, section: 'Worked designs', kicker: 'STEP 3 · DEEPEN', title: `${cfg.name} — ${d.title}`,
      duration: 19,
      captions: caps(
        0.3, `Core components, part ${di + 1}: ${d.title}. ${d.kicker}`,
        9.6, d.note ?? 'Walk through the data flow — and name what can go wrong at each hop.'
      ),
      draw(ctx, t) {
        const y = sceneHeader(ctx, t, { kicker: 'STEP 3 · CORE COMPONENTS', title: d.title, deck: d.kicker, accent });
        const right = !!(d.flow || d.code);
        const leftW = right ? 880 : 1640;
        if (d.bullets) {
          bullets(ctx, d.bullets, 100, y + 20, t, 0.45, {
            size: right ? 25 : 28, maxW: leftW, gap: 18, stagger: 0.34, dot: accent, lh: 1.3,
          });
        }
        if (d.flow) {
          flowCol(ctx, t, d.flow, { x: 1080, y: y + 4, w: 740, t0: 0.6, h: 86, gap: 32, stagger: 0.28 });
        } else if (d.code) {
          codeBlock(ctx, d.code.lines, 1050, y + 8, {
            w: 770, size: 18, title: d.code.title, lh: 1.42, alpha: clamp(prog(t, 0.6, 0.5)),
          });
        }
        if (d.note) {
          callout(ctx, t, { text: d.note, x: 100, y: 880, w: 1720, t0: 2.2, color: accent, icon: 'i', size: 23 });
        }
      },
    });
  });

  /* ---- 5. scale ---- */
  out.push({
    id: `${id}-scale`, section: 'Worked designs', kicker: 'STEP 4 · SCALE', title: `${cfg.name} — scale the design`,
    duration: 18,
    captions: caps(
      0.3, 'Step four: find the bottlenecks and address them — benchmark, profile, fix, then repeat.',
      9.4, cfg.scaleNote
    ),
    draw(ctx, t) {
      const y = sceneHeader(ctx, t, { kicker: 'STEP 4 · SCALE THE DESIGN', title: 'Bottlenecks and how we address them', deck: 'Each row is a bottleneck, the pattern that fixes it, and the trade-off it buys.', accent });
      table(ctx, t, {
        x: 100, y: y + 26, w: 1720,
        cols: [
          { label: 'Bottleneck', flex: 1.05 },
          { label: 'Pattern', flex: 0.85 },
          { label: 'What it buys — and costs', flex: 1.75 },
        ],
        rows: cfg.scale.map((s) => [s.bottleneck, s.fix, s.detail]),
        t0: 0.5, stagger: 0.34, rowH: 92, size: 23, accentCol: 1,
        rowColors: cfg.scale.map(() => accent),
      });
    },
  });

  /* ---- 6. trade-offs + exercise ---- */
  out.push({
    id: `${id}-close`, section: 'Worked designs', kicker: 'WRAP-UP', title: `${cfg.name} — trade-offs and practice`,
    duration: 15,
    captions: caps(
      0.3, 'Close by restating the trade-offs you made, then try the design yourself from a blank page.',
      7.2, 'Pause here. Give yourself 45 minutes, sketch your own answer, then compare it with the Primer\u2019s written solution.'
    ),
    draw(ctx, t) {
      const y = sceneHeader(ctx, t, { kicker: 'TRADE-OFFS & PRACTICE', title: 'What we traded, and what to try next', deck: 'Every design is a set of choices. Say them out loud — then test yourself.', accent });
      columns(ctx, t, cfg.tradeoffs.slice(0, 3).map((tr, i) => ({
        title: tr.a,
        accent: [P.cyan, P.amber, P.violet][i % 3],
        items: [tr.b, ...(tr.c ? [tr.c] : [])],
      })), { x: 100, y: y + 18, w: 1720, h: 300, t0: 0.35, gap: 28, size: 23 });
      // exercise card
      const e = ent(t, 2.6, { dir: 'up', dist: 26, dur: 0.55 });
      if (e.a > 0) {
        withEnt(ctx, e, 960, 790, () => {
          panel(ctx, 100, 704, 1720, 180, { r: 18, fill: rgba(P.green, 0.08), stroke: rgba(P.green, 0.5), lw: 1.6 });
          // pause glyph
          roundRect(ctx, 132, 732, 54, 54, 12);
          ctx.fillStyle = rgba(P.green, 0.2);
          ctx.fill();
          ctx.fillStyle = P.green;
          ctx.fillRect(148, 746, 7, 26);
          ctx.fillRect(162, 746, 7, 26);
          text(ctx, 'PRACTICE', 210, 758, { font: mono(19, 700), color: P.green, ls: 2.4 });
          text(ctx, cfg.exercise.prompt, 210, 802, { font: sans(29, 700), color: P.fg, maxW: 1560 });
          text(ctx, cfg.exercise.sub, 210, 842, { font: sans(22, 400), color: P.fgDim, maxW: 1560, lh: 1.3 });
        });
      }
    },
  });

  return out;
}
