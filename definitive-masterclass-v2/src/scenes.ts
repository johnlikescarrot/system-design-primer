import { Canvas, type SKRSContext2D } from '@napi-rs/canvas';
import { T, W, H, appear, easeOut, clamp01 } from './theme.js';
import {
  background,
  panel,
  arrow,
  kicker as drawKicker,
  title as drawTitle,
  chrome,
  roundRect,
} from './draw.js';
import type { SceneSpec, DiagramNode, Part } from './types.js';
import {
  drawParticles, drawOrbs, drawLightBand, drawVignette, packetOnPath, drawPacket, pulse, sweep,
  highlightIndex, underlineSweep, type Pt,
} from './motion.js';

/**
 * Per-frame motion envelope. `drawScene` sets this before dispatching to a
 * scene renderer, so every renderer can animate as a pure function of
 * (sceneIndex, local t, globalT) without changing every signature.
 * Rendering is single-threaded and sequential, including fade compositing
 * (each buffered frame sets the envelope before drawing).
 */
const ENV = { sceneIndex: 0, globalT: 0 };

const M = 72; // left/right margin
const CONTENT_TOP = 250;

/** Draw the shared chrome (kicker + title) used by most scene kinds. */
function head(
  ctx: SKRSContext2D,
  t: number,
  kickerText: string | undefined,
  titleText: string,
): void {
  let y = CONTENT_TOP - 60;
  if (kickerText) {
    const k = appear(t, 0, 0.2, 0, 0.5);
    drawKicker(ctx, kickerText, M, y - 46, k.a);
  }
  const ti = appear(t, kickerText ? 1 : 0, 0.28, 0, 0.55);
  drawTitle(ctx, titleText, M, y + 30, W - 2 * M, { alpha: ti.a, dy: ti.dy });
  // Accent underline with a bright segment that keeps travelling along it
  // for the whole scene (continuous motion after the entrance).
  ctx.save();
  ctx.globalAlpha = ti.a;
  ctx.fillStyle = 'rgba(94, 234, 212, 0.28)';
  roundRect(ctx, M, y + 64, 132, 5, 3);
  ctx.fill();
  const seg = underlineSweep(t, 132, 4);
  ctx.fillStyle = T.accent;
  roundRect(ctx, M + seg.x, y + 64, seg.w, 5, 3);
  ctx.fill();
  ctx.restore();
}

function bulletList(
  ctx: SKRSContext2D,
  t: number,
  items: { text: string; sub?: string }[],
  opts: { x: number; y: number; width: number; size?: number; stagger?: number },
): void {
  const size = opts.size ?? 32;
  const lineHeight = Math.round(size * 1.35);
  let y = opts.y;
  items.forEach((item, i) => {
    const { a, dy } = appear(t, i + 2, 0.6, opts.stagger ?? 0.34);
    const bob = Math.sin(t * 2.4 + i * 1.3) * 3;
    ctx.save();
    ctx.globalAlpha = a * (0.7 + 0.3 * pulse(t, 1.4, i * 1.3));
    // Accent chevron (bobs gently for the whole scene).
    ctx.fillStyle = T.accent;
    ctx.beginPath();
    ctx.moveTo(opts.x, y - 14 + dy + bob);
    ctx.lineTo(opts.x + 14, y - 8 + dy + bob);
    ctx.lineTo(opts.x, y - 2 + dy + bob);
    ctx.closePath();
    ctx.fill();
    ctx.font = `600 ${size}px ${T.font}`;
    ctx.fillStyle = T.text;
    ctx.textAlign = 'left';
    const lines = wrapPara(ctx, item.text, opts.width - 40, `600 ${size}px ${T.font}`);
    let yy = y + dy;
    for (const line of lines) {
      ctx.fillText(line, opts.x + 34, yy);
      yy += lineHeight;
    }
    if (item.sub) {
      ctx.font = `400 ${size - 6}px ${T.font}`;
      ctx.fillStyle = T.dim;
      const subLines = wrapPara(ctx, item.sub, opts.width - 40, `400 ${size - 6}px ${T.font}`);
      for (const line of subLines) {
        ctx.fillText(line, opts.x + 34, yy + 4);
        yy += Math.round((size - 6) * 1.35);
      }
    }
    ctx.restore();
    y = yy + 22;
  });
}

function wrapPara(
  ctx: SKRSContext2D,
  text: string,
  maxWidth: number,
  font: string,
): string[] {
  // Local import-free wrapper to avoid circular imports in tight loop.
  const cacheKey = `${font}|${maxWidth}|${text}`;
  let hit = wrapStore.get(cacheKey);
  if (hit) return hit;
  ctx.save();
  ctx.font = font;
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const trial = line ? `${line} ${w}` : w;
    if (ctx.measureText(trial).width <= maxWidth || !line) line = trial;
    else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  ctx.restore();
  wrapStore.set(cacheKey, lines);
  return lines;
}
const wrapStore = new Map<string, string[]>();

/** Wrapped italic caption (max 2 lines) shared by several scene kinds. */
function captionText(
  ctx: SKRSContext2D,
  text: string,
  x: number,
  y: number,
  alpha: number,
): void {
  const font = `italic 500 28px ${T.font}`;
  const lines = wrapPara(ctx, text, W - 2 * M, font).slice(0, 2);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = font;
  ctx.fillStyle = T.warn;
  ctx.textAlign = 'left';
  let ly = y;
  for (const line of lines) {
    ctx.fillText(line, x, ly);
    ly += 38;
  }
  ctx.restore();
}

/* ----------------------------- scene renderers ----------------------------- */

function renderChapter(
  ctx: SKRSContext2D,
  s: Extract<SceneSpec, { kind: 'chapter' }>,
  t: number,
): void {
  const a1 = easeOut(clamp01((t - 0.2) / 0.7));
  const a2 = easeOut(clamp01((t - 0.7) / 0.7));
  const a3 = easeOut(clamp01((t - 1.3) / 0.7));

  ctx.save();
  // Giant part number.
  ctx.globalAlpha = a1 * 0.9;
  ctx.font = `bold 320px ${T.font}`;
  ctx.fillStyle = 'rgba(94, 234, 212, 0.12)';
  ctx.textAlign = 'left';
  ctx.fillText(s.part, M - 10, 470);
  ctx.strokeStyle = 'rgba(94, 234, 212, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeText(s.part, M - 10, 470);

  // Rotating dashed ring + orbiting packet around the part number:
  // moves in every frame until the scene changes.
  ctx.save();
  ctx.globalAlpha = a1 * 0.55;
  ctx.strokeStyle = T.accent;
  ctx.lineWidth = 3;
  ctx.setLineDash([16, 12]);
  ctx.lineDashOffset = -ENV.globalT * 42;
  ctx.beginPath();
  ctx.arc(M + 235, 355, 212, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  const oa = ENV.globalT * 0.9;
  drawPacket(ctx, { x: M + 235 + Math.cos(oa) * 212, y: 355 + Math.sin(oa) * 212 }, 9, a1);

  ctx.globalAlpha = a1;
  ctx.font = `bold 26px ${T.font}`;
  ctx.fillStyle = T.accent;
  ctx.fillText('PART', M + 6, 210);

  ctx.globalAlpha = a2;
  ctx.font = `bold 76px ${T.font}`;
  ctx.fillStyle = T.text;
  const titleLines = wrapPara(ctx, s.title, 980, `bold 76px ${T.font}`);
  let y = 640;
  // Center title block vertically-ish below number when long.
  y = titleLines.length > 2 ? 700 : 640;
  for (const line of titleLines) {
    ctx.fillText(line, M + 6, y);
    y += 92;
  }

  // Contents list on the right.
  ctx.globalAlpha = a3;
  const rx = 1150;
  let ry = 300;
  ctx.font = `bold 22px ${T.font}`;
  ctx.fillStyle = T.faint;
  ctx.fillText('IN THIS PART', rx, ry - 34);
  s.contents.forEach((c, i) => {
    const ca = easeOut(clamp01((t - (1.5 + i * 0.18)) / 0.5));
    ctx.save();
    ctx.globalAlpha = a3 * ca;
    ctx.fillStyle = T.accent;
    ctx.fillText(String(i + 1).padStart(2, '0'), rx, ry + 6);
    ctx.font = `500 27px ${T.font}`;
    ctx.fillStyle = T.text;
    const lines = wrapPara(ctx, c, 640, `500 27px ${T.font}`);
    let yy = ry + 6;
    for (const line of lines) {
      ctx.fillText(line, rx + 56, yy);
      yy += 36;
    }
    ry = yy + 26;
    ctx.font = `bold 22px ${T.font}`;
    ctx.restore();
  });
  ctx.restore();
}

function renderQuote(
  ctx: SKRSContext2D,
  s: Extract<SceneSpec, { kind: 'quote' }>,
  t: number,
): void {
  const a = easeOut(clamp01((t - 0.3) / 0.8));
  const a2 = easeOut(clamp01((t - 1.1) / 0.7));
  ctx.save();
  ctx.globalAlpha = a;
  ctx.font = `bold 200px ${T.font}`;
  ctx.fillStyle = `rgba(94, 234, 212, ${0.2 + 0.2 * pulse(t, 0.8)})`;
  ctx.textAlign = 'left';
  ctx.fillText('“', M + 10, 400);

  ctx.font = `bold 62px ${T.font}`;
  ctx.fillStyle = T.text;
  ctx.textAlign = 'left';
  const lines = wrapPara(ctx, s.text, W - 2 * M - 160, `bold 62px ${T.font}`);
  let y = 470;
  const blockH = lines.length * 84;
  y = Math.round((H - blockH) / 2) + 40;
  for (const line of lines) {
    ctx.fillText(line, M + 80, y);
    y += 84;
  }
  if (s.attrib) {
    ctx.globalAlpha = a2;
    ctx.font = `500 30px ${T.font}`;
    ctx.fillStyle = T.accent;
    ctx.fillText(s.attrib, M + 80, y + 30);
  }
  ctx.restore();
}

function renderBullets(
  ctx: SKRSContext2D,
  s: Extract<SceneSpec, { kind: 'bullets' }>,
  t: number,
): void {
  head(ctx, t, s.kicker, s.title);
  bulletList(ctx, t, s.bullets, { x: M, y: CONTENT_TOP + 110, width: W - 2 * M });
}

function renderFlow(
  ctx: SKRSContext2D,
  s: Extract<SceneSpec, { kind: 'flow' }>,
  t: number,
): void {
  head(ctx, t, s.kicker, s.title);
  const n = s.steps.length;
  const gap = 36;
  const totalW = W - 2 * M;
  const boxW = (totalW - gap * (n - 1)) / n;
  const boxH = 194;
  const y = CONTENT_TOP + 130;

  s.steps.forEach((step, i) => {
    const { a, dy } = appear(t, i + 2, 0.55, 0.5, 0.6);
    const x = M + i * (boxW + gap);
    ctx.save();
    ctx.globalAlpha = a;
    panel(ctx, x, y + dy, boxW, boxH, {
      fill: i === 0 ? T.accentDim : T.panel,
      stroke: i === 0 ? T.accent : T.panelBorder,
    });
    if (highlightIndex(ENV.globalT, 1.6, n) === i) {
      ctx.save();
      ctx.globalAlpha = a * (0.35 + 0.4 * pulse(ENV.globalT, 2.2, i));
      ctx.strokeStyle = T.accent;
      ctx.lineWidth = 4;
      roundRect(ctx, x, y + dy, boxW, boxH, 16);
      ctx.stroke();
      ctx.restore();
    }
    ctx.font = `bold 22px ${T.font}`;
    ctx.fillStyle = i === 0 ? T.accent : T.faint;
    ctx.textAlign = 'left';
    ctx.fillText(`STEP ${i + 1}`, x + 26, y + dy + 44);
    ctx.font = `bold 26px ${T.font}`;
    ctx.fillStyle = T.text;
    const lines = wrapPara(ctx, step, boxW - 52, `bold 26px ${T.font}`);
    let ly = y + dy + 84;
    for (const line of lines.slice(0, 3)) {
      ctx.fillText(line, x + 26, ly);
      ly += 33;
    }
    ctx.restore();
    if (i < n - 1) {
      const aa = appear(t, i + 2, 0.85, 0.5, 0.5);
      ctx.save();
      ctx.globalAlpha = aa.a;
      arrow(ctx, x + boxW + 6, y + boxH / 2, x + boxW + gap - 6, y + boxH / 2, { color: T.accent });
      ctx.restore();
      // Packet of light flowing across the gap into the next step, forever.
      const gp = packetOnPath(
        [{ x: x + boxW + 2, y: y + boxH / 2 }, { x: x + boxW + gap - 2, y: y + boxH / 2 }],
        ENV.globalT, 1.6, i * 0.31,
      );
      drawPacket(ctx, gp, 6, aa.a);
    }
  });

  if (s.caption) {
    const { a, dy } = appear(t, n + 2, 1.4, 0, 0.6);
    ctx.save();
    ctx.globalAlpha = a;
    panel(ctx, M, y + boxH + 56, W - 2 * M, 104, { fill: 'rgba(94, 234, 212, 0.08)', stroke: 'rgba(94, 234, 212, 0.35)' });
    ctx.font = `500 28px ${T.font}`;
    ctx.fillStyle = T.text;
    ctx.textAlign = 'left';
    const lines = wrapPara(ctx, s.caption, W - 2 * M - 70, `500 28px ${T.font}`);
    let ly = y + boxH + 56 + 42 + dy;
    for (const line of lines.slice(0, 2)) {
      ctx.fillText(line, M + 34, ly);
      ly += 36;
    }
    ctx.restore();
  }
}

function renderCompare(
  ctx: SKRSContext2D,
  s: Extract<SceneSpec, { kind: 'compare' }>,
  t: number,
): void {
  head(ctx, t, s.kicker, s.title);
  const colW = (W - 2 * M - 48) / 2;
  const y = CONTENT_TOP + 96;
  const h = s.caption ? 540 : 620;
  const cols = [s.left, s.right] as const;
  cols.forEach((col, ci) => {
    const { a, dy } = appear(t, ci + 2, 0.5, 0.28, 0.6);
    const x = M + ci * (colW + 48);
    ctx.save();
    ctx.globalAlpha = a;
    panel(ctx, x, y + dy, colW, h, {
      fill: ci === 0 ? 'rgba(94, 234, 212, 0.07)' : T.panel,
      stroke: ci === 0 ? 'rgba(94, 234, 212, 0.4)' : T.panelBorder,
      r: 20,
    });
    ctx.font = `bold 36px ${T.font}`;
    ctx.fillStyle = ci === 0 ? T.accent : T.text;
    ctx.textAlign = 'left';
    ctx.fillText(col.head, x + 36, y + dy + 66);
    let ly = y + dy + 130;
    col.items.forEach((item, ii) => {
      const ia = appear(t, ci * 6 + ii + 4, 0.8, 0.22, 0.5);
      ctx.save();
      ctx.globalAlpha = a * ia.a * (0.65 + 0.35 * pulse(t, 1.8, ci * 3 + ii * 1.1));
      ctx.fillStyle = ci === 0 ? T.accent : T.dim;
      ctx.beginPath();
      ctx.arc(x + 44, ly - 10 + ia.dy, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = `500 28px ${T.font}`;
      ctx.fillStyle = T.text;
      const lines = wrapPara(ctx, item, colW - 100, `500 28px ${T.font}`);
      let yy = ly + ia.dy;
      for (const line of lines) {
        ctx.fillText(line, x + 68, yy);
        yy += 38;
      }
      ctx.restore();
      ly = yy + 16;
    });
    ctx.restore();
  });
  if (s.caption) {
    const { a } = appear(t, 16, 1.6, 0, 0.6);
    captionText(ctx, s.caption, M, y + h + 58, a);
  }
}

function renderDiagram(
  ctx: SKRSContext2D,
  s: Extract<SceneSpec, { kind: 'diagram' }>,
  t: number,
): void {
  head(ctx, t, s.kicker, s.title);
  const areaY = CONTENT_TOP + 40;
  const areaH = s.caption ? 600 : 680;
  const byId = new Map<string, DiagramNode>(s.nodes.map((n) => [n.id, n]));
  const px = (n: DiagramNode) => M + 40 + n.x * (W - 2 * M - 80);
  const py = (n: DiagramNode) => areaY + 70 + n.y * (areaH - 160);
  const sizeOf = (n: DiagramNode) => ({
    w: n.w ?? Math.max(190, n.label.length * 13 + 56),
    h: n.h ?? 78,
  });

  // Edges first (under nodes).
  s.edges.forEach((e, i) => {
    const a = byId.get(e.from);
    const b = byId.get(e.to);
    if (!a || !b) return;
    const { alpha } = { alpha: easeOut(clamp01((t - (0.9 + i * 0.16)) / 0.5)) };
    const sa = sizeOf(a);
    const sb = sizeOf(b);
    const ax = px(a);
    const ay = py(a);
    const bx = px(b);
    const by = py(b);
    ctx.save();
    ctx.globalAlpha = alpha;
    let x1: number, y1: number, x2: number, y2: number;
    if (Math.abs(bx - ax) > Math.abs(by - ay)) {
      // Horizontal-ish.
      const dir = bx > ax ? 1 : -1;
      x1 = ax + dir * (sa.w / 2 + 4);
      y1 = ay;
      x2 = bx - dir * (sb.w / 2 + 14);
      y2 = by;
      if (Math.abs(by - ay) > 8) {
        // Elbow.
        const midX = (x1 + x2) / 2;
        ctx.strokeStyle = e.dashed ? T.dim : T.accent;
        ctx.lineWidth = 3;
        if (e.dashed) ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(midX, y1);
        ctx.lineTo(midX, y2);
        ctx.stroke();
        arrow(ctx, midX, y2, x2 + 12, y2, { color: e.dashed ? T.dim : T.accent, dashed: e.dashed });
      } else {
        arrow(ctx, x1, y1, x2 + 12, y2, { color: e.dashed ? T.dim : T.accent, dashed: e.dashed });
      }
    } else {
      const dir = by > ay ? 1 : -1;
      x1 = ax;
      y1 = ay + dir * (sa.h / 2 + 4);
      x2 = bx;
      y2 = by - dir * (sb.h / 2 + 14);
      arrow(ctx, x1, y1, x2, y2 + 12, { color: e.dashed ? T.dim : T.accent, dashed: e.dashed });
    }
    // Packets of light travelling along this edge for the whole scene.
    {
      const midX = (x1 + x2) / 2;
      const path: Pt[] = Math.abs(bx - ax) > Math.abs(by - ay) && Math.abs(by - ay) > 8
        ? [{ x: x1, y: y1 }, { x: midX, y: y1 }, { x: midX, y: y2 }, { x: x2, y: y2 }]
        : [{ x: x1, y: y1 }, { x: x2, y: y2 }];
      for (let k = 0; k < 2; k++) {
        drawPacket(ctx, packetOnPath(path, ENV.globalT, 2.4, i * 0.29 + k * 0.5), 6, alpha * 0.95);
      }
    }
    if (e.label) {
      ctx.font = `600 22px ${T.font}`;
      ctx.fillStyle = T.dim;
      ctx.textAlign = 'center';
      ctx.fillText(e.label, (ax + bx) / 2, (ay + by) / 2 - 14);
    }
    ctx.restore();
  });

  // Nodes.
  s.nodes.forEach((n, i) => {
    const { a, dy } = appear(t, i + 2, 0.5, 0.22, 0.55);
    const { w, h } = sizeOf(n);
    const x = px(n) - w / 2;
    const y = py(n) - h / 2 + dy;
    ctx.save();
    ctx.globalAlpha = a;
    const stroke =
      n.tone === 'accent' ? T.accent : n.tone === 'warn' ? T.warn : T.panelBorder;
    const fill =
      n.tone === 'accent'
        ? 'rgba(94, 234, 212, 0.12)'
        : n.tone === 'warn'
          ? 'rgba(251, 191, 36, 0.10)'
          : T.panel;
    panel(ctx, x, y, w, h, { fill, stroke, r: 14 });
    if (highlightIndex(ENV.globalT, 1.1, s.nodes.length) === i) {
      ctx.save();
      ctx.globalAlpha = a * (0.4 + 0.45 * pulse(ENV.globalT, 2.6, i * 1.4));
      ctx.strokeStyle = T.accent;
      ctx.lineWidth = 4;
      roundRect(ctx, x, y, w, h, 14);
      ctx.stroke();
      ctx.restore();
    }
    ctx.font = `bold 25px ${T.font}`;
    ctx.fillStyle = n.tone === 'warn' ? T.warn : n.tone === 'accent' ? T.accent : T.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lines = wrapPara(ctx, n.label, w - 30, `bold 25px ${T.font}`);
    let ly = y + h / 2 - (lines.length - 1) * 15;
    for (const line of lines) {
      ctx.fillText(line, x + w / 2, ly);
      ly += 30;
    }
    ctx.textBaseline = 'alphabetic';
    ctx.restore();
  });

  if (s.caption) {
    const { a } = appear(t, s.nodes.length + 4, 1.5, 0, 0.6);
    captionText(ctx, s.caption, M, areaY + areaH + 36, a);
  }
}

function renderCode(
  ctx: SKRSContext2D,
  s: Extract<SceneSpec, { kind: 'code' }>,
  t: number,
): void {
  head(ctx, t, s.kicker, s.title);
  const y = CONTENT_TOP + 70;
  // Long listings tighten up so the caption never collides with the footer.
  const lineH = s.code.length > 9 ? 36 : 44;
  const codeFont = s.code.length > 9 ? 23 : 25;
  const padX = 40;
  const padY = 36;
  const h = s.code.length * lineH + padY * 2 + (s.caption ? 60 : 0);
  const w = W - 2 * M;
  const { a, dy } = appear(t, 2, 0.5, 0, 0.6);
  ctx.save();
  ctx.globalAlpha = a;
  panel(ctx, M, y + dy, w, h, { fill: T.codeBg, stroke: 'rgba(94, 234, 212, 0.3)', r: 18 });
  // Window dots.
  ['#FF5F56', '#FFBD2E', '#27C93F'].forEach((c, i) => {
    ctx.beginPath();
    ctx.arc(M + 34 + i * 30, y + dy + 30, 8, 0, Math.PI * 2);
    ctx.fillStyle = c;
    ctx.fill();
  });
  const kw =
    /\b(def|return|if|else|for|while|class|import|from|new|function|const|let|await|async|SELECT|FROM|WHERE|UPDATE|SET|INSERT|INTO|VALUES|DELETE)\b/g;
  s.code.forEach((line, i) => {
    const la = appear(t, i + 3, 0.7, 0.14, 0.4);
    ctx.save();
    ctx.globalAlpha = a * la.a;
    const ly = y + dy + padY + 44 + i * lineH;
    if (highlightIndex(ENV.globalT, 0.6, s.code.length) === i) { // 0.6s/step: any 1s sample crosses a highlight change
      ctx.fillStyle = 'rgba(94, 234, 212, 0.10)';
      ctx.fillRect(M + padX + 52, ly - lineH + 8, w - padX - 90, lineH + 4);
    }
    ctx.font = `500 ${codeFont}px ${T.mono}`;
    ctx.fillStyle = T.faint;
    ctx.textAlign = 'right';
    ctx.fillText(String(i + 1), M + padX + 34, ly);
    ctx.textAlign = 'left';
    // Simple keyword highlighting.
    ctx.fillStyle = T.dim;
    let x = M + padX + 66;
    const segments = line.split(/(\s+|[(),.:{}[\]=])/);
    for (const seg of segments) {
      if (!seg) continue;
      kw.lastIndex = 0;
      const isKw = kw.test(seg);
      kw.lastIndex = 0;
      ctx.fillStyle = isKw ? T.accent : /^\d+$/.test(seg) ? T.warn : seg.startsWith('"') || seg.startsWith("'") ? '#C4B5FD' : T.text;
      ctx.fillText(seg, x, ly);
      x += ctx.measureText(seg).width;
    }
    ctx.restore();
  });
  ctx.restore();

  // Blinking caret at the end of the last code line.
  if ((ENV.globalT * 1.6) % 2 < 1.2 && s.code.length > 0) {
    const last = s.code[s.code.length - 1];
    const cy = y + padY + 44 + (s.code.length - 1) * lineH;
    const cx = M + padX + 66 + last.length * 15.1;
    if (cx < M + w - 30) {
      ctx.save();
      ctx.fillStyle = T.accent;
      ctx.fillRect(cx + 6, cy - 26, 5, 34);
      ctx.restore();
    }
  }
  if (s.caption) {
    const { a: ca } = appear(t, s.code.length + 4, 1.2, 0, 0.6);
    captionText(ctx, s.caption, M, y + dy + h + 46, ca);
  }
}

function renderStats(
  ctx: SKRSContext2D,
  s: Extract<SceneSpec, { kind: 'stats' }>,
  t: number,
): void {
  head(ctx, t, s.kicker, s.title);
  const n = s.stats.length;
  const gap = 36;
  const cardW = (W - 2 * M - gap * (n - 1)) / n;
  const y = CONTENT_TOP + 130;
  const cardH = 260;
  s.stats.forEach((st, i) => {
    const { a, dy } = appear(t, i + 2, 0.55, 0.3, 0.6);
    const x = M + i * (cardW + gap);
    ctx.save();
    ctx.globalAlpha = a;
    panel(ctx, x, y + dy, cardW, cardH, { r: 20 });
    let vSize = 64;
    ctx.font = `bold ${vSize}px ${T.font}`;
    while (ctx.measureText(st.value).width > cardW - 56 && vSize > 32) {
      vSize -= 3;
      ctx.font = `bold ${vSize}px ${T.font}`;
    }
    ctx.fillStyle = T.accent;
    ctx.textAlign = 'center';
    ctx.fillText(st.value, x + cardW / 2, y + dy + 118);
    ctx.font = `500 26px ${T.font}`;
    ctx.fillStyle = T.dim;
    const lines = wrapPara(ctx, st.label, cardW - 44, `500 26px ${T.font}`);
    let ly = y + dy + 170;
    for (const line of lines.slice(0, 3)) {
      ctx.fillText(line, x + cardW / 2, ly);
      ly += 34;
    }
    // Breathing level bar under each stat (keeps moving after count-in).
    ctx.save();
    ctx.globalAlpha = a;
    const barW = cardW - 56;
    const barFrac = 0.55 + 0.35 * pulse(t, 0.37, i * 1.1); // slow, non-aliasing at 1 fps sampling
    ctx.fillStyle = 'rgba(148, 163, 184, 0.18)';
    ctx.fillRect(x + 28, y + dy + cardH - 30, barW, 7);
    ctx.fillStyle = T.accent;
    ctx.fillRect(x + 28, y + dy + cardH - 30, barW * barFrac, 7);
    ctx.restore();
    ctx.restore();
  });
  if (s.caption) {
    const { a } = appear(t, n + 3, 1.3, 0, 0.6);
    captionText(ctx, s.caption, M, y + cardH + 84, a);
  }
}

function renderTable(
  ctx: SKRSContext2D,
  s: Extract<SceneSpec, { kind: 'table' }>,
  t: number,
): void {
  head(ctx, t, s.kicker, s.title);
  const cols = s.headers.length;
  const tableW = W - 2 * M;
  const colW = tableW / cols;
  let y = CONTENT_TOP + 90;
  const rowH = Math.min(74, Math.floor(640 / (s.rows.length + 1)));

  // Header row.
  const ha = appear(t, 2, 0.45, 0, 0.5);
  ctx.save();
  ctx.globalAlpha = ha.a;
  ctx.fillStyle = 'rgba(94, 234, 212, 0.14)';
  ctx.fillRect(M, y + ha.dy, tableW, rowH);
  ctx.font = `bold 27px ${T.font}`;
  ctx.fillStyle = T.accent;
  ctx.textAlign = 'left';
  s.headers.forEach((hdr, i) => {
    ctx.fillText(hdr, M + i * colW + 26, y + ha.dy + rowH - 24);
  });
  ctx.restore();
  y += rowH;

  s.rows.forEach((row, ri) => {
    const ra = appear(t, ri + 3, 0.6, 0.16, 0.45);
    ctx.save();
    ctx.globalAlpha = ra.a;
    if (ri % 2 === 1) {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.05)';
      ctx.fillRect(M, y + ra.dy, tableW, rowH);
    }
    if (highlightIndex(ENV.globalT, 1.2, s.rows.length) === ri) {
      ctx.fillStyle = 'rgba(94, 234, 212, 0.11)';
      ctx.fillRect(M, y + ra.dy, tableW, rowH);
      ctx.fillStyle = T.accent;
      ctx.fillRect(M, y + ra.dy, 6, rowH);
    }
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(M, y + ra.dy + rowH);
    ctx.lineTo(M + tableW, y + ra.dy + rowH);
    ctx.stroke();
    ctx.font = `500 26px ${T.font}`;
    ctx.fillStyle = T.text;
    ctx.textAlign = 'left';
    row.forEach((cell, ci) => {
      const maxW = colW - 40;
      const lines = wrapPara(ctx, cell, maxW, `500 26px ${T.font}`);
      let ly = y + ra.dy + rowH / 2 + (lines.length === 1 ? 10 : -((lines.length - 1) * 17) + 10);
      const prevFill = ctx.fillStyle;
      if (ci > 0) ctx.fillStyle = T.dim;
      for (const line of lines.slice(0, 2)) {
        ctx.fillText(line, M + ci * colW + 26, ly);
        ly += 34;
      }
      ctx.fillStyle = prevFill;
    });
    ctx.restore();
    y += rowH;
  });

  if (s.caption) {
    const { a } = appear(t, s.rows.length + 4, 1.3, 0, 0.6);
    captionText(ctx, s.caption, M, y + 58, a);
  }
}

function renderTimeline(
  ctx: SKRSContext2D,
  s: Extract<SceneSpec, { kind: 'timeline' }>,
  t: number,
): void {
  head(ctx, t, s.kicker, s.title);
  const x = M + 60;
  const y0 = CONTENT_TOP + 120;
  const step = Math.min(150, Math.floor(640 / s.items.length));
  // Spine.
  const spine = appear(t, 2, 0.4, 0, 0.7);
  ctx.save();
  ctx.globalAlpha = spine.a;
  ctx.strokeStyle = 'rgba(94, 234, 212, 0.5)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y0 - 20);
  ctx.lineTo(x, y0 + step * (s.items.length - 1) + 30);
  ctx.stroke();
  ctx.restore();

  // Packet travelling down the spine on a loop.
  {
    const span = step * (s.items.length - 1);
    const u = sweep(ENV.globalT, Math.max(2.4, s.items.length * 1.2));
    drawPacket(ctx, { x, y: y0 + u * span }, 8, 0.95);
  }

  s.items.forEach((it, i) => {
    const { a, dy } = appear(t, i + 3, 0.6, 0.4, 0.55);
    const y = y0 + i * step + dy;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.arc(x, y, 14, 0, Math.PI * 2);
    ctx.fillStyle = T.bgBottom;
    ctx.fill();
    ctx.strokeStyle = T.accent;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.font = `bold 25px ${T.font}`;
    ctx.fillStyle = T.accent;
    ctx.textAlign = 'left';
    ctx.fillText(it.when.toUpperCase(), x + 44, y - 6);
    ctx.font = `500 30px ${T.font}`;
    ctx.fillStyle = T.text;
    const lines = wrapPara(ctx, it.what, W - x - 140, `500 30px ${T.font}`);
    let ly = y + 36;
    for (const line of lines.slice(0, 2)) {
      ctx.fillText(line, x + 44, ly);
      ly += 38;
    }
    ctx.restore();
  });
}

/* -------------------------------- assembly -------------------------------- */

export function drawScene(
  ctx: SKRSContext2D,
  s: SceneSpec,
  t: number,
  sceneIndex = 0,
  globalT = t,
): void {
  ENV.sceneIndex = sceneIndex;
  ENV.globalT = globalT;
  ctx.drawImage(background(), 0, 0);
  drawOrbs(ctx, globalT, sceneIndex);
  drawLightBand(ctx, globalT);
  drawParticles(ctx, sceneIndex, t);
  ctx.save();
  // Global scene fade-in from black at t=0 handled by renderer crossfade;
  // clamp local time.
  switch (s.kind) {
    case 'chapter':
      renderChapter(ctx, s, t);
      break;
    case 'quote':
      renderQuote(ctx, s, t);
      break;
    case 'bullets':
      renderBullets(ctx, s, t);
      break;
    case 'flow':
      renderFlow(ctx, s, t);
      break;
    case 'compare':
      renderCompare(ctx, s, t);
      break;
    case 'diagram':
      renderDiagram(ctx, s, t);
      break;
    case 'code':
      renderCode(ctx, s, t);
      break;
    case 'stats':
      renderStats(ctx, s, t);
      break;
    case 'table':
      renderTable(ctx, s, t);
      break;
    case 'timeline':
      renderTimeline(ctx, s, t);
      break;
  }
  drawVignette(ctx, globalT);
  ctx.restore();
}

/** Offscreen canvases reused for crossfade compositing. */
export const fadeBuffers = {
  a: new Canvas(W, H),
  b: new Canvas(W, H),
};

export function partLabel(part: Part): string {
  return `PART ${String(part.id).padStart(2, '0')} · ${part.name.toUpperCase()}`;
}

export { chrome };
