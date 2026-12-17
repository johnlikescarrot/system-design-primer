import { Canvas, type SKRSContext2D } from '@napi-rs/canvas';
import {
  T, W, H, CONTENT_TOP, appear, easeOut, easeInOut, clamp01, countUp, compact, wrapText,
} from './theme.js';
import { motionLayer, background } from './motion.js';
import {
  panel, arrow, roundRect, head, kicker as drawKicker, title as drawTitle,
  captionText, chrome, pulseRing, flowPackets, marchDash, wrapPara,
} from './draw.js';
import type { SceneSpec, DiagramNode, Chapter } from './types.js';

const M = 72;

/* --------------------------- shared render pieces -------------------------- */

function bulletList(
  ctx: SKRSContext2D,
  t: number,
  items: { text: string; sub?: string }[],
  opts: { x: number; y: number; width: number; size?: number; stagger?: number },
): void {
  const size = opts.size ?? 31;
  const lineHeight = Math.round(size * 1.35);
  let y = opts.y;
  items.forEach((item, i) => {
    const { a, dy } = appear(t, i + 2, 0.6, opts.stagger ?? 0.32);
    ctx.save();
    ctx.globalAlpha = a;
    // Pulsing chevron.
    const pulse = 0.7 + 0.3 * Math.sin(t * 3 + i);
    ctx.fillStyle = `rgba(94, 234, 212, ${pulse.toFixed(2)})`;
    ctx.beginPath();
    ctx.moveTo(opts.x, y - 14 + dy);
    ctx.lineTo(opts.x + 14, y - 8 + dy);
    ctx.lineTo(opts.x, y - 2 + dy);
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
      ctx.font = `400 ${size - 5}px ${T.font}`;
      ctx.fillStyle = T.dim;
      const subLines = wrapPara(ctx, item.sub, opts.width - 40, `400 ${size - 5}px ${T.font}`);
      for (const line of subLines) {
        ctx.fillText(line, opts.x + 34, yy + 4);
        yy += Math.round((size - 5) * 1.35);
      }
    }
    ctx.restore();
    y = yy + 20;
  });
}

/* ------------------------------ scene: chapter ----------------------------- */

function renderChapter(
  ctx: SKRSContext2D,
  s: Extract<SceneSpec, { kind: 'chapter' }>,
  t: number,
): void {
  const a1 = easeOut(clamp01((t - 0.2) / 0.7));
  const a2 = easeOut(clamp01((t - 0.7) / 0.7));
  const a3 = easeOut(clamp01((t - 1.3) / 0.7));

  ctx.save();
  // Rotating dashed ring around the giant number — constant motion.
  const ringR = 240;
  const ringX = M + 200;
  const ringY = 430;
  ctx.save();
  ctx.globalAlpha = a1 * 0.8;
  ctx.translate(ringX, ringY);
  ctx.rotate(t * 0.35);
  ctx.strokeStyle = 'rgba(94, 234, 212, 0.5)';
  ctx.lineWidth = 3;
  ctx.setLineDash([26, 18]);
  ctx.beginPath();
  ctx.arc(0, 0, ringR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.rotate(-t * 0.9);
  ctx.strokeStyle = 'rgba(167, 139, 250, 0.4)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 14]);
  ctx.beginPath();
  ctx.arc(0, 0, ringR + 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Giant part number.
  ctx.globalAlpha = a1 * 0.95;
  ctx.font = `bold 240px ${T.font}`;
  ctx.fillStyle = 'rgba(94, 234, 212, 0.14)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(s.part, ringX, ringY + 6);
  ctx.strokeStyle = 'rgba(94, 234, 212, 0.7)';
  ctx.lineWidth = 3;
  ctx.strokeText(s.part, ringX, ringY + 6);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  ctx.globalAlpha = a1;
  ctx.font = `bold 26px ${T.mono}`;
  ctx.fillStyle = T.accent;
  ctx.fillText('CHAPTER', M + 6, 168);

  // Title.
  ctx.globalAlpha = a2;
  ctx.font = `bold 74px ${T.font}`;
  ctx.fillStyle = T.text;
  const titleLines = wrapPara(ctx, s.title, 1000, `bold 74px ${T.font}`);
  let y = titleLines.length > 2 ? 700 : 648;
  for (const line of titleLines) {
    ctx.fillText(line, M + 6, y);
    y += 90;
  }

  // Contents list on the right.
  const rx = 1180;
  let ry = 260;
  ctx.globalAlpha = a3;
  ctx.font = `bold 22px ${T.mono}`;
  ctx.fillStyle = T.faint;
  ctx.fillText('IN THIS CHAPTER', rx, ry - 36);
  s.contents.forEach((c, i) => {
    const ca = easeOut(clamp01((t - (1.5 + i * 0.16)) / 0.5));
    ctx.save();
    ctx.globalAlpha = a3 * ca;
    // Slide-in per item.
    const dx = (1 - ca) * 40;
    ctx.fillStyle = T.accent;
    ctx.font = `bold 22px ${T.mono}`;
    ctx.fillText(String(i + 1).padStart(2, '0'), rx + dx, ry + 6);
    ctx.font = `500 26px ${T.font}`;
    ctx.fillStyle = T.text;
    const lines = wrapPara(ctx, c, 620, `500 26px ${T.font}`);
    let yy = ry + 6;
    for (const line of lines) {
      ctx.fillText(line, rx + 56 + dx, yy);
      yy += 35;
    }
    ry = yy + 24;
    ctx.restore();
  });
  ctx.restore();
}

/* ------------------------------- scene: quote ------------------------------ */

function renderQuote(
  ctx: SKRSContext2D,
  s: Extract<SceneSpec, { kind: 'quote' }>,
  t: number,
): void {
  const a = easeOut(clamp01((t - 0.3) / 0.8));
  const a2 = easeOut(clamp01((t - 1.1) / 0.7));
  ctx.save();
  // Breathing quotation mark.
  const breathe = 1 + 0.04 * Math.sin(t * 1.6);
  ctx.save();
  ctx.globalAlpha = a * 0.9;
  ctx.translate(M + 90, 340);
  ctx.scale(breathe, breathe);
  ctx.font = `bold 190px ${T.serif}`;
  ctx.fillStyle = 'rgba(94, 234, 212, 0.35)';
  ctx.textAlign = 'left';
  ctx.fillText('“', 0, 0);
  ctx.restore();

  ctx.globalAlpha = a;
  ctx.font = `bold 58px ${T.serif}`;
  ctx.fillStyle = T.text;
  ctx.textAlign = 'left';
  const lines = wrapPara(ctx, s.text, W - 2 * M - 170, `bold 58px ${T.serif}`);
  const blockH = lines.length * 80;
  let y = Math.round((H - blockH) / 2) + 46;
  // Light sweep across the quote text.
  const p = ((t + 1.5) % 8) / 8;
  for (const line of lines) {
    const lw = ctx.measureText(line).width;
    const sx = M + 96 - 100 + p * (lw + 200);
    const grad = ctx.createLinearGradient(sx - 90, 0, sx + 90, 0);
    grad.addColorStop(0, T.text);
    grad.addColorStop(0.5, '#FFFFFF');
    grad.addColorStop(1, T.text);
    ctx.fillStyle = grad;
    ctx.fillText(line, M + 96, y);
    y += 80;
  }
  if (s.attrib) {
    ctx.globalAlpha = a2;
    ctx.font = `500 29px ${T.mono}`;
    ctx.fillStyle = T.accent;
    ctx.fillText(s.attrib, M + 96, y + 26);
  }
  ctx.restore();
}

/* ------------------------------ scene: bullets ----------------------------- */

function renderBullets(
  ctx: SKRSContext2D,
  s: Extract<SceneSpec, { kind: 'bullets' }>,
  t: number,
): void {
  head(ctx, t, s.kicker, s.title);
  bulletList(ctx, t, s.bullets, { x: M, y: CONTENT_TOP + 100, width: W - 2 * M });
  if (s.caption) {
    const { a, dy } = appear(t, s.bullets.length + 4, 0.6 + s.bullets.length * 0.32, 0, 0.6);
    ctx.save();
    ctx.globalAlpha = a;
    panel(ctx, M, H - 200, W - 2 * M, 92, {
      fill: 'rgba(94, 234, 212, 0.07)',
      stroke: 'rgba(94, 234, 212, 0.35)',
    });
    ctx.font = `500 27px ${T.font}`;
    ctx.fillStyle = T.text;
    ctx.textAlign = 'left';
    const lines = wrapPara(ctx, s.caption, W - 2 * M - 70, `500 27px ${T.font}`);
    let ly = H - 200 + 40 + dy;
    for (const line of lines.slice(0, 2)) {
      ctx.fillText(line, M + 34, ly);
      ly += 34;
    }
    ctx.restore();
  }
}

/* -------------------------------- scene: flow ------------------------------ */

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
    // Breathing border on the active (first) box.
    const active = i === 0;
    const glow = active ? 0.35 + 0.3 * Math.sin(t * 2.6) : 0;
    panel(ctx, x, y + dy, boxW, boxH, {
      fill: active ? 'rgba(94, 234, 212, 0.10)' : T.panel,
      stroke: active ? `rgba(94, 234, 212, ${(0.45 + glow).toFixed(2)})` : T.panelBorder,
    });
    ctx.font = `bold 21px ${T.mono}`;
    ctx.fillStyle = active ? T.accent : T.faint;
    ctx.textAlign = 'left';
    ctx.fillText(`STEP ${i + 1}`, x + 26, y + dy + 44);
    ctx.font = `bold 25px ${T.font}`;
    ctx.fillStyle = T.text;
    const lines = wrapPara(ctx, step, boxW - 52, `bold 25px ${T.font}`);
    let ly = y + dy + 84;
    for (const line of lines.slice(0, 3)) {
      ctx.fillText(line, x + 26, ly);
      ly += 33;
    }
    ctx.restore();
    if (i < n - 1) {
      const aa = appear(t, i + 2, 0.85, 0.5, 0.5);
      const x1 = x + boxW + 6;
      const x2 = x + boxW + gap - 6;
      const cy = y + boxH / 2;
      ctx.save();
      ctx.globalAlpha = aa.a;
      ctx.strokeStyle = 'rgba(94, 234, 212, 0.55)';
      ctx.lineWidth = 3;
      ctx.setLineDash([9, 7]);
      ctx.lineDashOffset = marchDash(t);
      ctx.beginPath();
      ctx.moveTo(x1, cy);
      ctx.lineTo(x2 - 8, cy);
      ctx.stroke();
      ctx.setLineDash([]);
      // Packet flowing between steps (continuous).
      flowPackets(ctx, [x1, cy, x2 - 10, cy], t, { count: 1, speed: 0.55, phase: i * 0.3 });
      ctx.restore();
    }
  });

  if (s.caption) {
    const { a, dy } = appear(t, n + 2, 1.4, 0, 0.6);
    ctx.save();
    ctx.globalAlpha = a;
    panel(ctx, M, y + boxH + 56, W - 2 * M, 104, {
      fill: 'rgba(94, 234, 212, 0.08)',
      stroke: 'rgba(94, 234, 212, 0.35)',
    });
    ctx.font = `500 27px ${T.font}`;
    ctx.fillStyle = T.text;
    ctx.textAlign = 'left';
    const lines = wrapPara(ctx, s.caption, W - 2 * M - 70, `500 27px ${T.font}`);
    let ly = y + boxH + 56 + 42 + dy;
    for (const line of lines.slice(0, 2)) {
      ctx.fillText(line, M + 34, ly);
      ly += 35;
    }
    ctx.restore();
  }
}

/* ------------------------------ scene: compare ----------------------------- */

function renderCompare(
  ctx: SKRSContext2D,
  s: Extract<SceneSpec, { kind: 'compare' }>,
  t: number,
): void {
  head(ctx, t, s.kicker, s.title);
  const colW = (W - 2 * M - 48) / 2;
  const y = CONTENT_TOP + 96;
  const h = s.caption ? 520 : 610;
  const cols = [s.left, s.right] as const;
  cols.forEach((col, ci) => {
    const { a, dy } = appear(t, ci + 2, 0.5, 0.28, 0.6);
    const x = M + ci * (colW + 48);
    ctx.save();
    ctx.globalAlpha = a;
    panel(ctx, x, y + dy, colW, h, {
      fill: ci === 0 ? 'rgba(94, 234, 212, 0.06)' : 'rgba(167, 139, 250, 0.05)',
      stroke: ci === 0 ? 'rgba(94, 234, 212, 0.4)' : 'rgba(167, 139, 250, 0.35)',
      r: 20,
    });
    // Top accent bar that grows in.
    const barW = easeOut(clamp01((t - 0.7) / 0.8)) * (colW - 72);
    ctx.fillStyle = ci === 0 ? T.accent : T.violet;
    roundRect(ctx, x + 36, y + dy - 4, barW, 5, 3);
    ctx.fill();
    ctx.font = `bold 34px ${T.font}`;
    ctx.fillStyle = ci === 0 ? T.accent : T.violet;
    ctx.textAlign = 'left';
    ctx.fillText(col.head, x + 36, y + dy + 66);
    let ly = y + dy + 130;
    col.items.forEach((item, ii) => {
      const ia = appear(t, ci * 6 + ii + 4, 0.8, 0.2, 0.5);
      ctx.save();
      ctx.globalAlpha = a * ia.a;
      ctx.fillStyle = ci === 0 ? T.accent : T.violet;
      ctx.beginPath();
      ctx.arc(x + 44, ly - 10 + ia.dy, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = `500 27px ${T.font}`;
      ctx.fillStyle = T.text;
      const lines = wrapPara(ctx, item, colW - 100, `500 27px ${T.font}`);
      let yy = ly + ia.dy;
      for (const line of lines) {
        ctx.fillText(line, x + 68, yy);
        yy += 37;
      }
      ctx.restore();
      ly = yy + 15;
    });
    ctx.restore();
  });
  if (s.caption) {
    const { a } = appear(t, 16, 1.6, 0, 0.6);
    captionText(ctx, s.caption, M, y + h + 56, a);
  }
}

/* ------------------------------ scene: diagram ----------------------------- */

function renderDiagram(
  ctx: SKRSContext2D,
  s: Extract<SceneSpec, { kind: 'diagram' }>,
  t: number,
): void {
  head(ctx, t, s.kicker, s.title);
  const areaY = CONTENT_TOP + 40;
  const areaH = s.caption ? 580 : 660;
  const byId = new Map<string, DiagramNode>(s.nodes.map((n) => [n.id, n]));
  const px = (n: DiagramNode) => M + 40 + n.x * (W - 2 * M - 80);
  const py = (n: DiagramNode) => areaY + 70 + n.y * (areaH - 160);
  const sizeOf = (n: DiagramNode) => ({
    w: n.w ?? Math.max(190, n.label.length * 13 + 56),
    h: n.h ?? 78,
  });

  // Edges first (under nodes): marching dashes + flowing packets.
  s.edges.forEach((e, i) => {
    const a = byId.get(e.from);
    const b = byId.get(e.to);
    if (!a || !b) return;
    const alpha = easeOut(clamp01((t - (0.9 + i * 0.14)) / 0.5));
    const sa = sizeOf(a);
    const sb = sizeOf(b);
    const ax = px(a);
    const ay = py(a);
    const bx = px(b);
    const by = py(b);
    ctx.save();
    ctx.globalAlpha = alpha;
    const color = e.dashed ? T.dim : T.accent;
    let pts: number[] = [];
    if (e.straight) {
      const dir = bx > ax ? 1 : -1;
      const x1 = ax + dir * (sa.w / 2 + 4);
      const y1 = ay;
      const x2 = bx - dir * (sb.w / 2 + 14);
      const y2 = by;
      pts = [x1, y1, x2, y2];
      arrow(ctx, x1, y1, x2 + 12, y2, { color, dashed: e.dashed });
    } else if (Math.abs(bx - ax) > Math.abs(by - ay)) {
      const dir = bx > ax ? 1 : -1;
      const x1 = ax + dir * (sa.w / 2 + 4);
      const y1 = ay;
      const x2 = bx - dir * (sb.w / 2 + 14);
      const y2 = by;
      if (Math.abs(by - ay) > 8) {
        const midX = (x1 + x2) / 2;
        pts = [x1, y1, midX, y1, midX, y2, x2, y2];
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        if (e.dashed) {
          ctx.setLineDash([10, 8]);
          ctx.lineDashOffset = marchDash(t);
        }
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(midX, y1);
        ctx.lineTo(midX, y2);
        ctx.stroke();
        ctx.setLineDash([]);
        arrow(ctx, midX, y2, x2 + 12, y2, { color, dashed: e.dashed });
      } else {
        pts = [x1, y1, x2, y2];
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        if (e.dashed) {
          ctx.setLineDash([10, 8]);
          ctx.lineDashOffset = marchDash(t);
        }
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.setLineDash([]);
        arrow(ctx, x1, y1, x2 + 12, y2, { color, dashed: e.dashed });
      }
    } else {
      const dir = by > ay ? 1 : -1;
      const x1 = ax;
      const y1 = ay + dir * (sa.h / 2 + 4);
      const x2 = bx;
      const y2 = by - dir * (sb.h / 2 + 14);
      pts = [x1, y1, x2, y2];
      arrow(ctx, x1, y1, x2, y2 + 12, { color, dashed: e.dashed });
    }
    // Glowing packets continuously flowing along the edge.
    if (pts.length >= 4) {
      flowPackets(ctx, pts, t, {
        count: e.flow ?? 1,
        speed: 0.16 + (i % 3) * 0.05,
        phase: i * 0.13,
        color: e.dashed ? '165, 180, 203' : '148, 255, 235',
      });
    }
    if (e.label) {
      ctx.font = `600 21px ${T.mono}`;
      ctx.fillStyle = T.dim;
      ctx.textAlign = 'center';
      ctx.fillText(e.label, (ax + bx) / 2, (ay + by) / 2 - 14);
    }
    ctx.restore();
  });

  // Nodes with pulsing halos.
  s.nodes.forEach((n, i) => {
    const { a, dy } = appear(t, i + 2, 0.5, 0.2, 0.55);
    const { w, h } = sizeOf(n);
    const cx = px(n);
    const cy = py(n) + dy;
    const x = cx - w / 2;
    const y = cy - h / 2;
    ctx.save();
    ctx.globalAlpha = a;
    const stroke =
      n.tone === 'accent' ? T.accent : n.tone === 'warn' ? T.warn : n.tone === 'violet' ? T.violet : T.panelBorder;
    const fill =
      n.tone === 'accent'
        ? 'rgba(94, 234, 212, 0.12)'
        : n.tone === 'warn'
          ? 'rgba(251, 191, 36, 0.10)'
          : n.tone === 'violet'
            ? 'rgba(167, 139, 250, 0.10)'
            : T.panel;
    panel(ctx, x, y, w, h, { fill, stroke, r: 14 });
    if (n.tone === 'accent' || n.tone === 'warn') {
      pulseRing(ctx, cx, cy, Math.max(w, h) / 2 - 8, t, i * 0.9,
        n.tone === 'warn' ? '251, 191, 36' : '94, 234, 212');
    }
    ctx.font = `bold 24px ${T.font}`;
    ctx.fillStyle = n.tone === 'warn' ? T.warn : n.tone === 'accent' ? T.accent : n.tone === 'violet' ? T.violet : T.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lines = wrapPara(ctx, n.label, w - 30, `bold 24px ${T.font}`);
    let ly = cy - (lines.length - 1) * 15;
    for (const line of lines) {
      ctx.fillText(line, cx, ly);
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

/* -------------------------------- scene: code ------------------------------ */

function renderCode(
  ctx: SKRSContext2D,
  s: Extract<SceneSpec, { kind: 'code' }>,
  t: number,
): void {
  head(ctx, t, s.kicker, s.title);
  const y = CONTENT_TOP + 70;
  const lineH = 44;
  const padX = 40;
  const padY = 36;
  const h = s.code.length * lineH + padY * 2 + 66;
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
    /\b(def|return|if|else|for|while|class|import|from|new|function|const|let|await|async|SELECT|FROM|WHERE|UPDATE|SET|INSERT|INTO|VALUES|DELETE|CREATE|INDEX|GROUP|ORDER|BY|JOIN|ON|LIMIT)\b/g;
  s.code.forEach((line, i) => {
    const la = appear(t, i + 3, 0.7, 0.14, 0.4);
    ctx.save();
    ctx.globalAlpha = a * la.a;
    const ly = y + dy + padY + 44 + i * lineH;
    ctx.font = `500 25px ${T.mono}`;
    ctx.fillStyle = T.faint;
    ctx.textAlign = 'right';
    ctx.fillText(String(i + 1), M + padX + 34, ly);
    ctx.textAlign = 'left';
    ctx.fillStyle = T.dim;
    let x = M + padX + 66;
    const segments = line.split(/(\s+|[(),.:{}[\]=])/);
    for (const seg of segments) {
      if (!seg) continue;
      kw.lastIndex = 0;
      const isKw = kw.test(seg);
      kw.lastIndex = 0;
      ctx.fillStyle = isKw
        ? T.accent
        : /^\d+$/.test(seg)
          ? T.warn
          : seg.startsWith('"') || seg.startsWith("'")
            ? '#C4B5FD'
            : T.text;
      ctx.fillText(seg, x, ly);
      x += ctx.measureText(seg).width;
    }
    // Blinking caret on the last line (continuous motion).
    if (i === s.code.length - 1 && Math.sin(t * 5.2) > -0.2) {
      ctx.fillStyle = T.accent;
      ctx.fillRect(x + 4, ly - 24, 13, 30);
    }
    ctx.restore();
  });
  ctx.restore();

  if (s.caption) {
    const { a: ca } = appear(t, s.code.length + 4, 1.2, 0, 0.6);
    captionText(ctx, s.caption, M, y + dy + h + 46, ca);
  }
}

/* -------------------------------- scene: stats ----------------------------- */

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
    // Breathing top accent.
    const glow = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.3);
    ctx.fillStyle = `rgba(94, 234, 212, ${(0.35 + 0.5 * glow).toFixed(2)})`;
    roundRect(ctx, x + 30, y + dy - 5, cardW - 60, 5, 3);
    ctx.fill();
    panel(ctx, x, y + dy, cardW, cardH, { r: 20 });
    let vSize = 64;
    ctx.font = `bold ${vSize}px ${T.font}`;
    while (ctx.measureText(st.value).width > cardW - 56 && vSize > 30) {
      vSize -= 3;
      ctx.font = `bold ${vSize}px ${T.font}`;
    }
    ctx.fillStyle = T.accent;
    ctx.textAlign = 'center';
    ctx.fillText(st.value, x + cardW / 2, y + dy + 118);
    ctx.font = `500 25px ${T.font}`;
    ctx.fillStyle = T.dim;
    const lines = wrapPara(ctx, st.label, cardW - 44, `500 25px ${T.font}`);
    let ly = y + dy + 170;
    for (const line of lines.slice(0, 3)) {
      ctx.fillText(line, x + cardW / 2, ly);
      ly += 33;
    }
    ctx.restore();
  });
  if (s.caption) {
    const { a } = appear(t, n + 3, 1.3, 0, 0.6);
    captionText(ctx, s.caption, M, y + cardH + 84, a);
  }
}

/* -------------------------------- scene: table ----------------------------- */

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
  ctx.font = `bold 26px ${T.mono}`;
  ctx.fillStyle = T.accent;
  ctx.textAlign = 'left';
  s.headers.forEach((hdr, i) => {
    ctx.fillText(hdr.toUpperCase(), M + i * colW + 26, y + ha.dy + rowH - 24);
  });
  ctx.restore();
  y += rowH;

  const totalH = s.rows.length * rowH;
  // A highlight bar sweeping down the rows, forever.
  const sweepPos = ((t % (s.rows.length * 0.9 + 2)) / (s.rows.length * 0.9 + 2)) * (totalH + 80) - 40;
  ctx.save();
  ctx.globalAlpha = 0.5;
  const sweepGrad = ctx.createLinearGradient(0, y + sweepPos - 30, 0, y + sweepPos + 30);
  sweepGrad.addColorStop(0, 'rgba(94, 234, 212, 0)');
  sweepGrad.addColorStop(0.5, 'rgba(94, 234, 212, 0.10)');
  sweepGrad.addColorStop(1, 'rgba(94, 234, 212, 0)');
  ctx.fillStyle = sweepGrad;
  ctx.fillRect(M, y + sweepPos - 30, tableW, 60);
  ctx.restore();

  s.rows.forEach((row, ri) => {
    const ra = appear(t, ri + 3, 0.6, 0.16, 0.45);
    ctx.save();
    ctx.globalAlpha = ra.a;
    if (ri % 2 === 1) {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.05)';
      ctx.fillRect(M, y + ra.dy, tableW, rowH);
    }
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(M, y + ra.dy + rowH);
    ctx.lineTo(M + tableW, y + ra.dy + rowH);
    ctx.stroke();
    ctx.font = `500 25px ${T.font}`;
    ctx.fillStyle = T.text;
    ctx.textAlign = 'left';
    row.forEach((cell, ci) => {
      const maxW = colW - 40;
      const lines = wrapPara(ctx, cell, maxW, `500 25px ${T.font}`);
      let ly = y + ra.dy + rowH / 2 + (lines.length === 1 ? 10 : -((lines.length - 1) * 17) + 10);
      const prevFill = ctx.fillStyle;
      if (ci > 0) ctx.fillStyle = T.dim;
      for (const line of lines.slice(0, 2)) {
        ctx.fillText(line, M + ci * colW + 26, ly);
        ly += 33;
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

/* ------------------------------ scene: timeline ---------------------------- */

function renderTimeline(
  ctx: SKRSContext2D,
  s: Extract<SceneSpec, { kind: 'timeline' }>,
  t: number,
): void {
  head(ctx, t, s.kicker, s.title);
  const x = M + 60;
  const y0 = CONTENT_TOP + 120;
  const step = Math.min(150, Math.floor(640 / s.items.length));
  // Spine draws itself in, then a pulse of light travels down it forever.
  const spine = appear(t, 2, 0.4, 0, 0.7);
  const spineBottom = y0 + step * (s.items.length - 1) + 30;
  ctx.save();
  ctx.globalAlpha = spine.a;
  ctx.strokeStyle = 'rgba(94, 234, 212, 0.5)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y0 - 20);
  ctx.lineTo(x, spineBottom);
  ctx.stroke();
  // Traveling light pulse.
  const py = y0 - 20 + (((t * 140) % (spineBottom - y0 + 60)) + (spineBottom - y0 + 60)) % (spineBottom - y0 + 60);
  const pg = ctx.createRadialGradient(x, py, 0, x, py, 22);
  pg.addColorStop(0, 'rgba(148, 255, 235, 0.95)');
  pg.addColorStop(1, 'rgba(94, 234, 212, 0)');
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.arc(x, py, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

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
    pulseRing(ctx, x, y, 14, t, i * 1.1);
    ctx.font = `bold 24px ${T.mono}`;
    ctx.fillStyle = T.accent;
    ctx.textAlign = 'left';
    ctx.fillText(it.when.toUpperCase(), x + 44, y - 6);
    ctx.font = `500 29px ${T.font}`;
    ctx.fillStyle = T.text;
    const lines = wrapPara(ctx, it.what, W - x - 140, `500 29px ${T.font}`);
    let ly = y + 36;
    for (const line of lines.slice(0, 2)) {
      ctx.fillText(line, x + 44, ly);
      ly += 37;
    }
    ctx.restore();
  });
}

/* -------------------------------- scene: chart ----------------------------- */

function renderChart(
  ctx: SKRSContext2D,
  s: Extract<SceneSpec, { kind: 'chart' }>,
  t: number,
): void {
  head(ctx, t, s.kicker, s.title);
  const n = s.bars.length;
  const areaX = M + 60;
  const areaW = W - 2 * M - 120;
  const areaY = CONTENT_TOP + 110;
  const areaH = 430;
  const max = Math.max(...s.bars.map((b) => b.value)) * 1.12 || 1;

  // Baseline + gridlines that draw in.
  const grow = easeOut(clamp01((t - 0.4) / 0.9));
  ctx.save();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
  ctx.lineWidth = 1;
  ctx.font = `500 20px ${T.mono}`;
  ctx.fillStyle = T.faint;
  ctx.textAlign = 'right';
  for (let g = 0; g <= 4; g++) {
    const gy = areaY + areaH - (g / 4) * areaH * grow;
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.moveTo(areaX, gy);
    ctx.lineTo(areaX + areaW * grow, gy);
    ctx.stroke();
    if (grow > 0.6) {
      ctx.globalAlpha = (grow - 0.6) / 0.4;
      const val = (max * g) / 4;
      ctx.fillText(s.unit ? `${Math.round(val)} ${s.unit}` : compact(val), areaX - 14, gy + 6);
    }
  }
  ctx.restore();

  const slot = areaW / n;
  const barW = Math.min(120, slot * 0.55);
  const pts: number[] = [];
  s.bars.forEach((b, i) => {
    const { a } = appear(t, i + 2, 0.5, 0.22, 0.6);
    const x = areaX + slot * i + slot / 2;
    const fullH = (b.value / max) * areaH;
    const h = fullH * easeOut(clamp01((t - (0.6 + i * 0.18)) / 0.9));
    const yTop = areaY + areaH - h;
    ctx.save();
    ctx.globalAlpha = a;
    // Bar gradient (amber → teal).
    const grad = ctx.createLinearGradient(0, areaY + areaH, 0, yTop);
    grad.addColorStop(0, 'rgba(94, 234, 212, 0.85)');
    grad.addColorStop(1, 'rgba(251, 191, 36, 0.95)');
    ctx.fillStyle = grad;
    roundRect(ctx, x - barW / 2, yTop, barW, h, 8);
    ctx.fill();
    // Glowing cap that breathes.
    const capGlow = 0.5 + 0.5 * Math.sin(t * 3 + i);
    ctx.fillStyle = `rgba(255, 255, 255, ${(0.25 + 0.45 * capGlow).toFixed(2)})`;
    roundRect(ctx, x - barW / 2, yTop, barW, Math.min(8, h), 4);
    ctx.fill();
    // Value label counts up.
    const shown = countUp(t, 0, b.value, 0.6 + i * 0.18, 1.1);
    ctx.font = `bold 30px ${T.font}`;
    ctx.fillStyle = T.text;
    ctx.textAlign = 'center';
    const label = s.unit ? `${Math.round(shown).toLocaleString('en-US')} ${s.unit}` : compact(shown);
    ctx.fillText(label, x, yTop - 16);
    // Category label.
    ctx.font = `600 24px ${T.font}`;
    ctx.fillStyle = T.dim;
    const lines = wrapPara(ctx, b.label, slot - 16, `600 24px ${T.font}`);
    let ly = areaY + areaH + 40;
    for (const line of lines.slice(0, 2)) {
      ctx.fillText(line, x, ly);
      ly += 30;
    }
    if (b.note) {
      ctx.font = `500 20px ${T.mono}`;
      ctx.fillStyle = T.faint;
      ctx.fillText(b.note, x, ly + 4);
    }
    pts.push(x, yTop);
    ctx.restore();
  });

  // Trend line with a traveling glowing dot (continuous).
  if (pts.length >= 4) {
    ctx.save();
    ctx.globalAlpha = easeOut(clamp01((t - 1.6) / 0.8)) * 0.8;
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.9)';
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 9]);
    ctx.lineDashOffset = marchDash(t);
    ctx.beginPath();
    ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.stroke();
    ctx.setLineDash([]);
    flowPackets(ctx, pts, t, { count: 2, speed: 0.2, color: '216, 180, 254' });
    ctx.restore();
  }

  if (s.caption) {
    const { a } = appear(t, n + 4, 1.6, 0, 0.6);
    captionText(ctx, s.caption, M, areaY + areaH + 120, a);
  }
}

/* -------------------------------- scene: drill ----------------------------- */

function renderDrill(
  ctx: SKRSContext2D,
  s: Extract<SceneSpec, { kind: 'drill' }>,
  t: number,
): void {
  head(ctx, t, s.kicker ?? 'interview drill', s.title);
  const y = CONTENT_TOP + 80;

  // Question card.
  const { a, dy } = appear(t, 1, 0.35, 0, 0.6);
  ctx.save();
  ctx.globalAlpha = a;
  panel(ctx, M, y + dy, W - 2 * M, 140, {
    fill: 'rgba(167, 139, 250, 0.08)',
    stroke: 'rgba(167, 139, 250, 0.45)',
    r: 18,
  });
  ctx.font = `bold 21px ${T.mono}`;
  ctx.fillStyle = T.violet;
  ctx.textAlign = 'left';
  ctx.fillText('QUESTION', M + 34, y + dy + 42);
  ctx.font = `bold 34px ${T.font}`;
  ctx.fillStyle = T.text;
  const qlines = wrapPara(ctx, s.question, W - 2 * M - 240, `bold 34px ${T.font}`);
  let qy = y + dy + 88;
  for (const line of qlines.slice(0, 2)) {
    ctx.fillText(line, M + 34, qy);
    qy += 42;
  }
  ctx.restore();

  // Countdown ring on the right — a real interview clock, always animating.
  const ringX = W - M - 96;
  const ringY = y + 150;
  const dur = s.dur;
  const remain = clamp01(1 - (t - 1.2) / (dur - 2));
  ctx.save();
  ctx.translate(ringX, ringY);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = remain > 0.35 ? T.accent : T.warn;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, 56, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * remain);
  ctx.stroke();
  ctx.font = `bold 26px ${T.mono}`;
  ctx.fillStyle = T.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${Math.max(0, Math.ceil(remain * 45))}s`, 0, 2);
  ctx.textBaseline = 'alphabetic';
  ctx.restore();

  // Hints (staggered), then the answer panel slides up at ~45% through.
  let hy = y + 220;
  s.hints.forEach((hint, i) => {
    const hi = appear(t, i + 3, 1.0 + i * 0.7, 0, 0.5);
    ctx.save();
    ctx.globalAlpha = hi.a;
    ctx.font = `500 27px ${T.font}`;
    ctx.fillStyle = T.dim;
    ctx.textAlign = 'left';
    ctx.fillStyle = T.violet;
    ctx.fillText('▸', M + 6, hy + hi.dy);
    ctx.fillStyle = T.dim;
    ctx.fillText(hint, M + 40, hy + hi.dy);
    ctx.restore();
    hy += 46;
  });

  const ansP = easeOut(clamp01((t - dur * 0.45) / 0.9));
  if (ansP > 0) {
    const panelY = H - 318 + (1 - ansP) * 60;
    ctx.save();
    ctx.globalAlpha = ansP;
    panel(ctx, M, panelY, W - 2 * M, 252, {
      fill: 'rgba(94, 234, 212, 0.08)',
      stroke: 'rgba(94, 234, 212, 0.45)',
      r: 18,
    });
    ctx.font = `bold 21px ${T.mono}`;
    ctx.fillStyle = T.accent;
    ctx.textAlign = 'left';
    ctx.fillText('INTERVIEWER PLAYBOOK', M + 34, panelY + 42);
    let ay = panelY + 86;
    s.answer.forEach((line, i) => {
      const la = easeOut(clamp01((t - dur * 0.45 - i * 0.35) / 0.5));
      ctx.save();
      ctx.globalAlpha = ansP * la;
      ctx.font = `600 27px ${T.font}`;
      ctx.fillStyle = T.text;
      ctx.fillText(`✓  ${line}`, M + 34, ay + (1 - la) * 14);
      ctx.restore();
      ay += 42;
    });
    ctx.restore();
  }
}

/* -------------------------------- assembly --------------------------------- */

export function drawScene(ctx: SKRSContext2D, s: SceneSpec, t: number): void {
  ctx.drawImage(background(), 0, 0);
  motionLayer(ctx, t);
  ctx.save();
  switch (s.kind) {
    case 'chapter': renderChapter(ctx, s, t); break;
    case 'quote': renderQuote(ctx, s, t); break;
    case 'bullets': renderBullets(ctx, s, t); break;
    case 'flow': renderFlow(ctx, s, t); break;
    case 'compare': renderCompare(ctx, s, t); break;
    case 'diagram': renderDiagram(ctx, s, t); break;
    case 'code': renderCode(ctx, s, t); break;
    case 'stats': renderStats(ctx, s, t); break;
    case 'table': renderTable(ctx, s, t); break;
    case 'timeline': renderTimeline(ctx, s, t); break;
    case 'chart': renderChart(ctx, s, t); break;
    case 'drill': renderDrill(ctx, s, t); break;
  }
  ctx.restore();
}

/** Offscreen canvases reused for crossfade compositing. */
export const fadeBuffers = {
  a: new Canvas(W, H),
  b: new Canvas(W, H),
};

export function chapterLabel(chapter: Chapter): string {
  return `CH ${String(chapter.id).padStart(2, '0')} · ${chapter.name.toUpperCase()}`;
}

export { chrome, easeInOut };
