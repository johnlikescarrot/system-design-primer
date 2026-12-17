import {
  alpha,
  arrow,
  chip,
  clamp,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  easeOutExpo,
  easeOutQuint,
  glowDot,
  hash,
  line,
  panel,
  quadraticPoint,
  rng,
  roundRect,
  scanRule,
  sparkline,
  text,
  wrapText,
  type Ctx,
} from './draw.js';
import { FONT, H, INK, W, toneOf } from './theme.js';
import type { DiagramEdge, DiagramNode, PlacedScene, Tone, Visual } from './types.js';

const AREA = { x: 104, y: 268, w: W - 208, h: 552 };

function reveal(scene: PlacedScene, t: number, delay = 0.0, dur = 0.85): number {
  return easeOutCubic(clamp((t - scene.start - delay) / dur));
}

function slideY(scene: PlacedScene, t: number, delay = 0, dist = 34): number {
  return (1 - reveal(scene, t, delay)) * dist;
}

/** Small animated glyph used in bullet tiles. */
function glyph(c: Ctx, kind: number, x: number, y: number, color: string, t: number, size = 18): void {
  c.save();
  c.strokeStyle = color;
  c.fillStyle = color;
  c.lineWidth = 2;
  c.lineCap = 'round';
  const s = size;
  const mode = kind % 6;
  if (mode === 0) {
    // orbiting atom
    c.beginPath();
    c.ellipse(x, y, s, s * 0.42, t * 0.9, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.ellipse(x, y, s, s * 0.42, t * 0.9 + Math.PI / 2, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.arc(x, y, 3.2, 0, Math.PI * 2);
    c.fill();
  } else if (mode === 1) {
    // stacked layers
    for (let i = 0; i < 3; i++) {
      const yy = y - 7 + i * 6 + Math.sin(t * 2 + i) * 1.2;
      c.beginPath();
      c.moveTo(x - s * 0.85, yy);
      c.lineTo(x, yy - 6);
      c.lineTo(x + s * 0.85, yy);
      c.stroke();
    }
  } else if (mode === 2) {
    // pulse waveform
    c.beginPath();
    for (let i = 0; i <= 24; i++) {
      const px = x - s + (i / 24) * s * 2;
      const py = y + Math.sin(i * 0.7 + t * 4) * 5 * Math.sin((i / 24) * Math.PI);
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.stroke();
  } else if (mode === 3) {
    // node graph
    const pts = [[-s * 0.8, s * 0.4], [0, -s * 0.6], [s * 0.8, s * 0.3]] as const;
    c.beginPath();
    c.moveTo(x + pts[0][0], y + pts[0][1]);
    c.lineTo(x + pts[1][0], y + pts[1][1]);
    c.lineTo(x + pts[2][0], y + pts[2][1]);
    c.stroke();
    pts.forEach(([dx, dy], i) => {
      c.beginPath();
      c.arc(x + dx, y + dy, 3.2 + Math.sin(t * 3 + i) * 0.5, 0, Math.PI * 2);
      c.fill();
    });
  } else if (mode === 4) {
    // shield / check
    c.beginPath();
    c.moveTo(x, y - s * 0.9);
    c.lineTo(x + s * 0.8, y - s * 0.5);
    c.lineTo(x + s * 0.6, y + s * 0.6);
    c.lineTo(x, y + s * 0.95);
    c.lineTo(x - s * 0.6, y + s * 0.6);
    c.lineTo(x - s * 0.8, y - s * 0.5);
    c.closePath();
    c.stroke();
  } else {
    // clock / timer
    c.beginPath();
    c.arc(x, y, s * 0.85, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(t * 1.4) * s * 0.55, y + Math.sin(t * 1.4) * s * 0.55);
    c.stroke();
  }
  c.restore();
}

function hero(c: Ctx, scene: PlacedScene, t: number, v: Extract<Visual, { kind: 'hero' }>): void {
  const acc = toneOf(scene.accent);
  const local = t - scene.start;
  const e = easeOutCubic(clamp(local / 1.2));

  // Rotating orbital rings behind the type.
  const cx = W / 2, cy = 520;
  c.save();
  for (let ring = 0; ring < 3; ring++) {
    const rr = 300 + ring * 96 + Math.sin(t * 0.8 + ring) * 14;
    c.strokeStyle = alpha(acc.base, 0.1 + 0.05 * Math.sin(t * 1.1 + ring));
    c.lineWidth = 1.4;
    c.setLineDash(ring === 1 ? [10, 14] : []);
    c.beginPath();
    c.arc(cx, cy, rr, t * (0.12 + ring * 0.05), t * (0.12 + ring * 0.05) + Math.PI * 1.7);
    c.stroke();
  }
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 + t * 0.1;
    const rr = 300 + (i % 3) * 96;
    c.fillStyle = alpha(i % 4 === 0 ? acc.base : '#7f9bc4', 0.35);
    c.beginPath();
    c.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, i % 4 === 0 ? 3.4 : 1.8, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();

  const kx = W / 2;
  c.save();
  c.globalAlpha = easeOutCubic(clamp(local / 0.8));
  chip(c, v.kicker.toUpperCase(), kx, 300 + (1 - easeOutCubic(clamp(local / 0.8))) * 12, {
    tone: scene.accent,
    size: 16,
    mono: true,
    align: 'center',
  });
  c.restore();

  const size = 92;
  const lines = wrapText(c, v.title, 1450, { size, family: FONT.display, lineHeight: size * 1.08, maxLines: 2 });
  lines.forEach((ln, i) => {
    const r = easeOutExpo(clamp((local - 0.15 - i * 0.14) / 1.1));
    c.save();
    c.globalAlpha = r;
    c.translate(0, (1 - r) * 40);
    const g = c.createLinearGradient(0, 380, 0, 380 + size);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, alpha(acc.soft, 0.92));
    text(c, ln, W / 2, 430 + i * size * 1.08, {
      size,
      family: FONT.display,
      color: '#ffffff',
      align: 'center',
      shadow: true,
    });
    c.restore();
  });

  const subE = easeOutCubic(clamp((local - 0.7) / 1.1));
  c.save();
  c.globalAlpha = subE;
  text(c, v.subtitle, W / 2, 588 + (1 - subE) * 18, {
    size: 30,
    family: FONT.body,
    color: INK.textSoft,
    align: 'center',
    maxWidth: 1280,
    lineHeight: 42,
    maxLines: 2,
  });
  c.restore();

  if (v.meta?.length) {
    const totalW = v.meta.reduce((s, m) => s + m.length * 9.4 + 44, 0);
    let x = W / 2 - totalW / 2;
    v.meta.forEach((m, i) => {
      const show = easeOutBack(clamp((local - 1.1 - i * 0.12) / 0.7));
      if (show > 0.01) {
        c.save();
        c.globalAlpha = clamp(show);
        const w = chip(c, m, x, 668, { tone: i % 2 ? 'violet' : scene.accent, size: 16, mono: true });
        c.restore();
        x += w + 14;
      }
    });
  }

  // Animated baseline equalizer.
  c.save();
  const bars = 64;
  const bw = 6;
  const gap = 12;
  const startX = W / 2 - ((bw + gap) * bars) / 2;
  for (let i = 0; i < bars; i++) {
    const a = Math.sin(t * 1.6 + i * 0.34) * 0.5 + 0.5;
    const h = 6 + a * 26 * (0.4 + 0.6 * Math.sin((i / bars) * Math.PI));
    c.fillStyle = alpha(acc.base, 0.25 + 0.45 * a);
    roundRect(c, startX + i * (bw + gap), 790 - h, bw, h, 3);
    c.fill();
  }
  c.restore();
}

function bullets(c: Ctx, scene: PlacedScene, t: number, v: Extract<Visual, { kind: 'bullets' }>): void {
  const n = v.items.length;
  const cols = n <= 3 ? 1 : 2;
  const rows = Math.ceil(n / cols);
  const gx = 26, gy = 22;
  const cw = (AREA.w - (cols - 1) * gx) / cols;
  const ch = Math.min(cols === 1 ? 176 : 196, (AREA.h - (rows - 1) * gy) / rows);
  const blockH = rows * ch + (rows - 1) * gy;
  const topY = AREA.y + Math.max(0, (AREA.h - blockH) / 2);
  const acc = toneOf(scene.accent);
  v.items.forEach((item, i) => {
    const r = reveal(scene, t, 0.15 + i * 0.13, 0.8);
    if (r <= 0.01) return;
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = AREA.x + col * (cw + gx);
    const y = topY + row * (ch + gy) + (1 - r) * 40;
    c.save();
    c.globalAlpha = r;
    panel(c, x, y, cw, ch, { r: 18, tone: i % 3 === 0 ? scene.accent : 'slate', alpha: 0.95 });
    // accent corner bracket
    c.strokeStyle = alpha(acc.base, 0.75);
    c.lineWidth = 2.4;
    const bl = 22 * r;
    c.beginPath();
    c.moveTo(x + 16, y + 16 + bl);
    c.lineTo(x + 16, y + 16);
    c.lineTo(x + 16 + bl, y + 16);
    c.stroke();
    glyph(c, i + hash(scene.id) % 6, x + 66, y + 58, acc.base, t, 17);
    text(c, String(i + 1).padStart(2, '0'), x + 50, y + 112, {
      size: 15,
      family: FONT.monoBold,
      color: alpha(acc.base, 0.85),
    });
    const headSize = cols === 1 ? 31 : 28;
    text(c, item.head, x + 112, y + 60, {
      size: headSize,
      family: FONT.bodyBold,
      color: INK.text,
      maxWidth: cw - 150,
      maxLines: 1,
    });
    const bodyLines = wrapText(c, item.body, cw - 150, { size: cols === 1 ? 22 : 20.5, family: FONT.body, lineHeight: 30, maxLines: 3 });
    bodyLines.forEach((ln, k) =>
      text(c, ln, x + 112, y + 100 + k * (cols === 1 ? 30 : 28), {
        size: cols === 1 ? 22 : 20.5,
        family: FONT.body,
        color: INK.textSoft,
      }),
    );
    // progress shimmer along bottom
    const sg = c.createLinearGradient(x, y + ch - 4, x + cw, y + ch - 4);
    sg.addColorStop(0, alpha(acc.base, 0));
    sg.addColorStop(clamp(((t * 0.22 + i * 0.18) % 1)), alpha(acc.base, 0.9));
    sg.addColorStop(1, alpha(acc.base, 0));
    c.fillStyle = sg;
    c.fillRect(x + 14, y + ch - 4, cw - 28, 2);
    c.restore();
  });
}

interface Box {
  node: DiagramNode;
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
}

function diagram(c: Ctx, scene: PlacedScene, t: number, v: Extract<Visual, { kind: 'diagram' }>): void {
  const acc = toneOf(scene.accent);
  const colKeys = [...new Set(v.nodes.map((n) => n.col))].sort((a, b) => a - b);
  const rowKeys = [...new Set(v.nodes.map((n) => n.row))].sort((a, b) => a - b);
  const cols = Math.max(colKeys.length, 1);
  const rows = Math.max(rowKeys.length, 1);
  const gx = 46, gy = 36;
  const useW = Math.min(AREA.w, 1660);
  const startX = AREA.x + (AREA.w - useW) / 2;
  const cw = (useW - (cols - 1) * gx) / cols;
  const chh = Math.min(138, (AREA.h - 24 - (rows - 1) * gy) / rows);
  const blockH = rows * chh + (rows - 1) * gy;
  const y0 = AREA.y + (AREA.h - blockH) / 2;
  const boxes = new Map<string, Box>();
  v.nodes.forEach((n) => {
    const x = startX + colKeys.indexOf(n.col) * (cw + gx);
    const y = y0 + rowKeys.indexOf(n.row) * (chh + gy);
    boxes.set(n.id, { node: n, x, y, w: cw, h: chh, cx: x + cw / 2, cy: y + chh / 2 });
  });

  const inside = (px: number, py: number, pad = 10) =>
    [...boxes.values()].some((b) => px > b.x - pad && px < b.x + b.w + pad && py > b.y - pad && py < b.y + b.h + pad);

  const anchor = (b: Box, tx: number, ty: number): [number, number] => {
    const dx = tx - b.cx, dy = ty - b.cy;
    const sx = Math.abs(dx) > 1e-3 ? b.w / 2 / Math.abs(dx) : Infinity;
    const sy = Math.abs(dy) > 1e-3 ? b.h / 2 / Math.abs(dy) : Infinity;
    const s = Math.min(sx, sy);
    return [b.cx + dx * s, b.cy + dy * s];
  };

  const labels: { x: number; y: number; label: string; tone: { base: string; soft: string }; appear: number }[] = [];

  // Edges first, with flowing packets.
  v.edges.forEach((e, i) => {
    const a = boxes.get(e.from), b = boxes.get(e.to);
    if (!a || !b) return;
    const tone = toneOf(e.tone ?? scene.accent);
    const appear = reveal(scene, t, 0.35 + i * 0.05, 0.6);
    if (appear <= 0.01) return;
    const vertical = Math.abs(b.cy - a.cy) > Math.abs(b.cx - a.cx) * 1.6;
    const bend = vertical ? 0.08 : Math.abs(b.cy - a.cy) < 6 ? 0.18 : 0.1;
    // Control point pulled perpendicular from the midpoint keeps edges legible.
    const mx0 = (a.cx + b.cx) / 2 - (b.cy - a.cy) * bend;
    const my0 = (a.cy + b.cy) / 2 + (b.cx - a.cx) * bend;
    const [x1, y1] = anchor(a, mx0, my0);
    const [x2, y2] = anchor(b, mx0, my0);
    c.save();
    c.globalAlpha = appear;
    c.strokeStyle = alpha(tone.base, e.dashed ? 0.55 : 0.7);
    c.lineWidth = 2.2;
    if (e.dashed) c.setLineDash([9, 10]);
    c.beginPath();
    c.moveTo(x1, y1);
    c.quadraticCurveTo(mx0, my0, x2, y2);
    c.stroke();
    c.restore();
    const ang = Math.atan2(y2 - my0, x2 - mx0);
    c.save();
    c.globalAlpha = appear;
    c.fillStyle = alpha(tone.base, 0.95);
    c.beginPath();
    c.moveTo(x2, y2);
    c.lineTo(x2 - Math.cos(ang) * 13 - Math.sin(ang) * 7, y2 - Math.sin(ang) * 13 + Math.cos(ang) * 7);
    c.lineTo(x2 - Math.cos(ang) * 13 + Math.sin(ang) * 7, y2 - Math.sin(ang) * 13 - Math.cos(ang) * 7);
    c.closePath();
    c.fill();
    c.restore();
    for (let k = 0; k < 2; k++) {
      const ph = (t * 0.34 + i * 0.19 + k * 0.5) % 1;
      const [px, py] = quadraticPoint(x1, y1, mx0, my0, x2, y2, ph);
      c.save();
      c.globalAlpha = Math.sin(ph * Math.PI) * 0.9;
      glowDot(c, px, py, 3.1, tone.base, 0.65);
      c.restore();
    }
    if (e.label) {
      const cands = [0.5, 0.34, 0.66, 0.24, 0.76];
      let placed: [number, number] = quadraticPoint(x1, y1, mx0, my0, x2, y2, 0.5);
      for (const tt of cands) {
        const pt = quadraticPoint(x1, y1, mx0, my0, x2, y2, tt);
        if (!inside(pt[0], pt[1], 14)) { placed = pt; break; }
      }
      labels.push({ x: placed[0], y: placed[1], label: e.label, tone, appear: reveal(scene, t, 0.95 + i * 0.05, 0.5) });
    }
  });

  v.nodes.forEach((n, i) => {
    const b = boxes.get(n.id)!;
    const r = reveal(scene, t, 0.12 + i * 0.06, 0.75);
    if (r <= 0.01) return;
    const tone = toneOf(n.tone ?? scene.accent);
    const pulse = 0.5 + 0.5 * Math.sin(t * 1.8 + i * 0.9);
    c.save();
    c.globalAlpha = r;
    c.translate(b.cx, b.cy);
    const sc = 0.94 + 0.06 * easeOutBack(r);
    c.scale(sc, sc);
    c.translate(-b.cx, -b.cy);
    panel(c, b.x, b.y, b.w, b.h, { r: 16, tone: n.tone ?? scene.accent, glow: true, alpha: 0.98 });
    c.restore();
    c.save();
    c.globalAlpha = r;
    c.fillStyle = alpha(tone.base, 0.2 + 0.16 * pulse);
    roundRect(c, b.x + 1, b.y + 1, 5, b.h - 2, 3);
    c.fill();
    c.restore();

    const labelSize = b.w < 170 ? 19 : Math.min(23, 15 + b.w / 34);
    const lines = wrapText(c, n.label, b.w - 42, { size: labelSize, family: FONT.bodyBold, lineHeight: labelSize * 1.18, maxLines: 2 });
    c.save();
    c.globalAlpha = r;
    const textTop = n.sub ? b.y + 30 : b.cy - ((lines.length - 1) * labelSize * 1.16) / 2 + labelSize * 0.34;
    lines.forEach((ln, k) =>
      text(c, ln, b.cx, textTop + k * labelSize * 1.18, { size: labelSize, family: FONT.bodyBold, color: INK.text, align: 'center' }),
    );
    if (n.sub)
      text(c, n.sub, b.cx, b.y + b.h - 18, {
        size: 14.5,
        family: FONT.mono,
        color: alpha(tone.soft, 0.9),
        align: 'center',
        maxWidth: b.w - 24,
        maxLines: 1,
      });
    c.restore();
  });

  // Edge labels sit above the nodes so they are never swallowed by a box.
  for (const l of labels) {
    if (l.appear <= 0.01) continue;
    const lw = Math.max(44, l.label.length * 8.4 + 24);
    c.save();
    c.globalAlpha = l.appear;
    c.fillStyle = 'rgba(5,10,19,0.94)';
    roundRect(c, l.x - lw / 2, l.y - 16, lw, 30, 15);
    c.fill();
    c.strokeStyle = alpha(l.tone.base, 0.45);
    c.lineWidth = 1.2;
    roundRect(c, l.x - lw / 2, l.y - 16, lw, 30, 15);
    c.stroke();
    c.restore();
    text(c, l.label, l.x, l.y + 6, { size: 14.5, family: FONT.mono, color: l.tone.soft, align: 'center' });
  }

  if (v.note) {
    const r = reveal(scene, t, 1.1, 0.7);
    c.save();
    c.globalAlpha = r;
    text(c, v.note, AREA.x, AREA.y + AREA.h + 4, { size: 19.5, family: FONT.body, color: alpha(acc.soft, 0.92), maxWidth: AREA.w, maxLines: 1 });
    c.restore();
  }
}

function layers(c: Ctx, scene: PlacedScene, t: number, v: Extract<Visual, { kind: 'layers' }>): void {
  const n = v.layers.length;
  const rowH = Math.min(96, (AREA.h - 20) / n) - 12;
  const gap = 12;
  const acc = toneOf(scene.accent);
  v.layers.forEach((l, i) => {
    const r = reveal(scene, t, 0.15 + i * 0.1, 0.8);
    const y = AREA.y + 10 + i * (rowH + gap);
    const inset = (1 - r) * (60 + i * 18);
    const x = AREA.x + inset;
    const w = AREA.w - inset * 2;
    const tone = toneOf(l.tone ?? scene.accent);
    c.save();
    c.globalAlpha = Math.max(0.001, r);
    panel(c, x, y, w, rowH, { r: 14, tone: l.tone ?? scene.accent, alpha: 0.96 });
    c.fillStyle = alpha(tone.base, 0.16);
    roundRect(c, x, y, 6, rowH, 3);
    c.fill();
    // animated hatch on the right edge
    c.save();
    c.beginPath();
    roundRect(c, x + w - 150, y + 10, 130, rowH - 20, 10);
    c.clip();
    for (let k = 0; k < 8; k++) {
      const off = ((t * 26 + k * 18) % 160) - 30;
      c.strokeStyle = alpha(tone.base, 0.16);
      c.lineWidth = 8;
      c.beginPath();
      c.moveTo(x + w - 160 + off, y + rowH - 8);
      c.lineTo(x + w - 120 + off, y + 8);
      c.stroke();
    }
    c.restore();
    text(c, l.name, x + 26, y + 36, { size: 25, family: FONT.bodyBold, color: INK.text, maxWidth: w - 330, maxLines: 1 });
    text(c, l.detail, x + 26, y + rowH - 16, { size: 18, family: FONT.body, color: INK.textSoft, maxWidth: w - 340, maxLines: 1 });
    text(c, String(i + 1).padStart(2, '0'), x + w - 44, y + rowH / 2 + 7, { size: 16, family: FONT.monoBold, color: alpha(tone.soft, 0.7), align: 'right' });
    c.restore();
    // vertical connector pulse
    if (i < n - 1) {
      const ph = (t * 0.5 + i * 0.3) % 1;
      c.save();
      c.globalAlpha = Math.sin(ph * Math.PI) * 0.8;
      glowDot(c, x + 26, y + rowH + ph * gap, 2.6, acc.base, 0.6);
      c.restore();
    }
  });
  if (v.note) {
    c.save();
    c.globalAlpha = reveal(scene, t, 1.2, 0.7);
    text(c, v.note, AREA.x, AREA.y + AREA.h + 6, { size: 19, family: FONT.body, color: alpha(acc.soft, 0.9), maxWidth: AREA.w, maxLines: 1 });
    c.restore();
  }
}

function bars(c: Ctx, scene: PlacedScene, t: number, v: Extract<Visual, { kind: 'bars' }>): void {
  const n = v.series.length;
  const max = Math.max(...v.series.map((s) => s.value));
  const min = Math.min(...v.series.filter((s) => s.value > 0).map((s) => s.value));
  const logScale = max / Math.max(min, 0.0001) >= 50;
  const frac = (value: number) => {
    if (!logScale) return value / max;
    const lo = Math.log10(Math.max(min, 0.001) * 0.6);
    const hi = Math.log10(max);
    return Math.max(0.06, (Math.log10(Math.max(value, 0.001)) - lo) / (hi - lo));
  };
  const rowH = Math.min(106, (AREA.h - 40) / n);
  const barX = AREA.x + 360;
  const barW = AREA.w - 520;
  const acc = toneOf(scene.accent);
  v.series.forEach((s, i) => {
    const r = reveal(scene, t, 0.2 + i * 0.12, 0.9);
    const y = AREA.y + 20 + i * rowH;
    const tone = toneOf(s.tone ?? (i === 0 ? scene.accent : i % 2 ? 'violet' : 'cyan'));
    c.save();
    c.globalAlpha = r;
    text(c, s.label, AREA.x, y + 30, { size: 22, family: FONT.bodySemi, color: INK.text, maxWidth: 330, maxLines: 1 });
    // track
    c.fillStyle = 'rgba(120,152,205,0.12)';
    roundRect(c, barX, y + 10, barW, 26, 13);
    c.fill();
    const f = frac(s.value) * r;
    const g = c.createLinearGradient(barX, 0, barX + barW * f, 0);
    g.addColorStop(0, alpha(tone.base, 0.5));
    g.addColorStop(1, alpha(tone.base, 1));
    c.fillStyle = g;
    roundRect(c, barX, y + 10, Math.max(18, barW * f), 26, 13);
    c.fill();
    // animated leading glow
    c.save();
    c.shadowColor = tone.base;
    c.shadowBlur = 22;
    c.fillStyle = '#ffffff';
    c.globalAlpha = 0.8 * r;
    c.beginPath();
    c.arc(barX + Math.max(18, barW * f) - 12, y + 23, 5, 0, Math.PI * 2);
    c.fill();
    c.restore();
    const value = s.value * r;
    const shown = v.unit === '%' ? value.toFixed(0) + '%' : value >= 1000 ? Math.round(value).toLocaleString('en-US') : value.toFixed(value < 10 ? 1 : 0);
    text(c, shown + (v.unit && v.unit !== '%' ? ` ${v.unit}` : ''), barX + barW * f + 22, y + 30, {
      size: 22,
      family: FONT.monoBold,
      color: tone.soft,
    });
    if (s.note) text(c, s.note, barX, y + 62, { size: 15, family: FONT.mono, color: INK.textMute, maxWidth: barW, maxLines: 1 });
    c.restore();
    // gridline
    c.save();
    c.globalAlpha = 0.35;
    line(c, barX, y + rowH - 6, barX + barW, y + rowH - 6, 'rgba(120,152,205,0.25)', 1, [4, 8]);
    c.restore();
  });
  if (logScale) {
    c.save();
    c.globalAlpha = reveal(scene, t, 0.6, 0.6);
    chip(c, 'log scale', AREA.x + AREA.w - 112, AREA.y - 38, { tone: 'slate', size: 13, mono: true });
    c.restore();
  }
  if (v.note) {
    c.save();
    c.globalAlpha = reveal(scene, t, 1.2, 0.7);
    text(c, v.note, AREA.x, AREA.y + AREA.h + 6, { size: 19, family: FONT.body, color: alpha(acc.soft, 0.9), maxWidth: AREA.w, maxLines: 1 });
    c.restore();
  }
}

function compare(c: Ctx, scene: PlacedScene, t: number, v: Extract<Visual, { kind: 'compare' }>): void {
  const gap = 30;
  const cw = (AREA.w - gap) / 2;
  const chh = v.verdict ? AREA.h - 84 : AREA.h;
  const sides = [v.left, v.right];
  sides.forEach((side, si) => {
    const r = reveal(scene, t, 0.15 + si * 0.12, 0.8);
    const x = AREA.x + si * (cw + gap) + (si === 0 ? -(1 - r) * 40 : (1 - r) * 40);
    const tone = toneOf(side.tone ?? (si === 0 ? 'cyan' : 'rose'));
    c.save();
    c.globalAlpha = Math.max(0.001, r);
    panel(c, x, AREA.y, cw, chh, { r: 20, tone: side.tone ?? (si === 0 ? 'cyan' : 'rose'), alpha: 0.96 });
    c.fillStyle = alpha(tone.base, 0.14);
    roundRect(c, x, AREA.y, cw, 62, 20);
    c.fill();
    c.fillStyle = alpha(tone.base, 0.85);
    c.fillRect(x + 24, AREA.y + 58, cw - 48, 2);
    text(c, side.title.toUpperCase(), x + 28, AREA.y + 40, { size: 22, family: FONT.monoBold, color: tone.soft, letter: 1.2, maxWidth: cw - 56, maxLines: 1 });
    c.restore();
    side.items.forEach((item, i) => {
      const ir = reveal(scene, t, 0.5 + si * 0.1 + i * 0.08, 0.6);
      if (ir <= 0.01) return;
      const y = AREA.y + 96 + i * 54;
      c.save();
      c.globalAlpha = ir;
      // tick / cross marker
      c.strokeStyle = alpha(tone.base, 0.95);
      c.lineWidth = 2.4;
      c.beginPath();
      c.arc(x + 40, y - 8, 10, 0, Math.PI * 2);
      c.stroke();
      if (si === 0) {
        c.beginPath();
        c.moveTo(x + 35, y - 8);
        c.lineTo(x + 38.5, y - 4.4);
        c.lineTo(x + 45, y - 12);
        c.stroke();
      } else {
        line(c, x + 36, y - 12, x + 44, y - 4, alpha(tone.base, 0.95), 2.2);
        line(c, x + 44, y - 12, x + 36, y - 4, alpha(tone.base, 0.95), 2.2);
      }
      text(c, item, x + 64, y, { size: 20, family: FONT.body, color: INK.textSoft, maxWidth: cw - 96, maxLines: 2 });
      c.restore();
    });
  });
  if (v.verdict) {
    const r = reveal(scene, t, 1.0, 0.8);
    c.save();
    c.globalAlpha = r;
    panel(c, AREA.x, AREA.y + chh + 20, AREA.w, 60, { r: 30, tone: scene.accent, alpha: 0.9 });
    const pulse = 0.6 + 0.4 * Math.sin(t * 2);
    c.fillStyle = alpha(toneOf(scene.accent).base, pulse);
    c.beginPath();
    c.arc(AREA.x + 34, AREA.y + chh + 50, 6, 0, Math.PI * 2);
    c.fill();
    text(c, v.verdict, AREA.x + 56, AREA.y + chh + 57, { size: 21, family: FONT.bodySemi, color: INK.text, maxWidth: AREA.w - 90, maxLines: 1 });
    c.restore();
  }
}

function steps(c: Ctx, scene: PlacedScene, t: number, v: Extract<Visual, { kind: 'steps' }>): void {
  const n = v.steps.length;
  const gap = 20;
  const cw = (AREA.w - (n - 1) * gap) / n;
  const acc = toneOf(scene.accent);
  const cardH = Math.min(304, AREA.h - 74);
  const top = AREA.y + (AREA.h - cardH - (v.note ? 54 : 0)) / 2;
  const ly = top + 58;
  const prog = easeInOutCubic(clamp((t - scene.start - 0.3) / (n * 0.26)));
  c.save();
  line(c, AREA.x + cw / 2, ly, AREA.x + cw / 2 + (AREA.w - cw) * prog, ly, alpha(acc.base, 0.3), 2, [7, 11]);
  c.restore();
  v.steps.forEach((s, i) => {
    const r = reveal(scene, t, 0.2 + i * 0.15, 0.75);
    const x = AREA.x + i * (cw + gap);
    const last = i === v.steps.length - 1;
    const tone = toneOf(last ? scene.accent : 'slate');
    c.save();
    c.globalAlpha = Math.max(0.001, r);
    c.translate(0, (1 - r) * 46);
    panel(c, x, top, cw, cardH, { r: 20, tone: last ? scene.accent : 'slate', alpha: 0.95 });
    // step number medallion
    c.save();
    c.shadowColor = tone.base;
    c.shadowBlur = last ? 26 : 12;
    c.fillStyle = alpha(tone.base, last ? 0.95 : 0.28);
    c.beginPath();
    c.arc(x + cw / 2, top, 30, 0, Math.PI * 2);
    c.fill();
    c.restore();
    c.strokeStyle = alpha(tone.base, 0.9);
    c.lineWidth = 2;
    c.beginPath();
    c.arc(x + cw / 2, top, 30, 0, Math.PI * 2);
    c.stroke();
    text(c, String(i + 1), x + cw / 2, top + 10, {
      size: 25, family: FONT.monoBold, color: last ? '#06101f' : '#e8f1ff', align: 'center',
    });
    text(c, s.label, x + cw / 2, top + 92, {
      size: 29, family: FONT.bodyBold, color: INK.text, align: 'center', maxWidth: cw - 30, maxLines: 2, lineHeight: 34,
    });
    // animated divider
    const dw = (cw - 72) * easeOutCubic(clamp((t - scene.start - 0.4 - i * 0.12) / 0.8));
    c.fillStyle = alpha(tone.base, 0.55);
    roundRect(c, x + cw / 2 - dw / 2, top + 122, dw, 2, 1);
    c.fill();
    text(c, s.detail, x + cw / 2, top + 158, {
      size: 19.5, family: FONT.body, color: INK.textSoft, align: 'center', maxWidth: cw - 40, maxLines: 5, lineHeight: 26,
    });
    // footer pulse
    const ph = (t * 0.5 + i * 0.3) % 1;
    c.fillStyle = alpha(tone.base, 0.10 + 0.16 * Math.sin(ph * Math.PI));
    roundRect(c, x + 18, top + cardH - 22, cw - 36, 4, 2);
    c.fill();
    c.restore();
    if (i < n - 1) {
      const ph = (t * 0.45 + i * 0.4) % 1;
      glowDot(c, x + cw + ph * gap, ly, 2.6, acc.base, 0.6);
    }
  });
  if (v.note) {
    c.save();
    c.globalAlpha = reveal(scene, t, 0.9, 0.7);
    text(c, v.note, AREA.x + 8, top + cardH + 42, { size: 20, family: FONT.body, color: alpha(acc.soft, 0.92), maxWidth: AREA.w - 16, maxLines: 2, lineHeight: 27 });
    c.restore();
  }
}

function code(c: Ctx, scene: PlacedScene, t: number, v: Extract<Visual, { kind: 'code' }>): void {
  const acc = toneOf(scene.accent);
  const x = AREA.x + 20, y = AREA.y, w = AREA.w - 40, h = AREA.h - 10;
  const r = reveal(scene, t, 0.1, 0.7);
  c.save();
  c.globalAlpha = r;
  panel(c, x, y, w, h, { r: 16, tone: scene.accent, alpha: 0.97 });
  c.fillStyle = 'rgba(8,14,26,0.9)';
  roundRect(c, x, y, w, 46, 16);
  c.fill();
  ['#ff6f91', '#ffb454', '#43e08a'].forEach((col, i) => {
    c.fillStyle = alpha(col, 0.85);
    c.beginPath();
    c.arc(x + 26 + i * 20, y + 23, 6, 0, Math.PI * 2);
    c.fill();
  });
  text(c, v.lang.toUpperCase(), x + 96, y + 29, { size: 14, family: FONT.monoBold, color: acc.soft, letter: 1.4 });
  text(c, 'reference implementation', x + w - 24, y + 29, { size: 13, family: FONT.mono, color: INK.textMute, align: 'right' });
  c.restore();

  const lineH = Math.min(38, Math.max(24, (h - 118) / Math.max(1, v.lines.length)));
  const startAt = 0.35;
  const perLine = Math.min(0.32, Math.max(0.08, (scene.seconds * 0.62) / Math.max(1, v.lines.length)));
  let cursorY = 0, cursorX = 0;
  v.lines.forEach((ln, i) => {
    const lineStart = startAt + i * perLine;
    const appear = clamp((t - scene.start - lineStart) / (perLine * 0.9));
    if (appear <= 0) return;
    const yy = y + 82 + i * lineH;
    const isHi = v.highlight?.includes(i);
    c.save();
    if (isHi) {
      c.fillStyle = alpha(acc.base, 0.1);
      c.fillRect(x + 12, yy - lineH + 8, w - 24, lineH);
      c.fillStyle = alpha(acc.base, 0.85);
      c.fillRect(x + 12, yy - lineH + 8, 3, lineH);
    }
    text(c, String(i + 1).padStart(2, '0'), x + 30, yy, { size: 15, family: FONT.mono, color: alpha('#6f86a6', 0.9) });
    // Simple syntax colouring.
    const shown = ln.slice(0, Math.ceil(ln.length * appear));
    const comment = shown.indexOf('//');
    const baseColor = isHi ? '#e9f2ff' : '#cfe0f6';
    if (comment >= 0) {
      text(c, shown.slice(0, comment), x + 74, yy, { size: 20, family: FONT.mono, color: baseColor });
      text(c, shown.slice(comment), x + 74 + c.measureText(shown.slice(0, comment)).width, yy, { size: 20, family: FONT.mono, color: alpha('#7d94b4', 0.95) });
    } else {
      text(c, shown, x + 74, yy, { size: 20, family: FONT.mono, color: baseColor });
    }
    c.restore();
    cursorY = yy;
    cursorX = x + 74 + c.measureText(shown).width;
  });
  // blinking block cursor
  if (Math.sin(t * 6) > -0.2 && cursorY) {
    c.save();
    c.fillStyle = alpha(acc.base, 0.85);
    c.fillRect(cursorX + 4, cursorY - 16, 10, 20);
    c.restore();
  }
  if (v.note) {
    c.save();
    c.globalAlpha = reveal(scene, t, 1.4, 0.7);
    text(c, v.note, x + 24, y + h - 18, { size: 17, family: FONT.mono, color: alpha(acc.soft, 0.9), maxWidth: w - 48, maxLines: 1 });
    c.restore();
  }
}

function timeline(c: Ctx, scene: PlacedScene, t: number, v: Extract<Visual, { kind: 'timeline' }>): void {
  const acc = toneOf(scene.accent);
  const n = v.items.length;
  const y = AREA.y + 200;
  const prog = easeOutQuint(clamp((t - scene.start - 0.25) / 1.4));
  c.save();
  c.fillStyle = 'rgba(120,152,205,0.16)';
  c.fillRect(AREA.x, y - 2, AREA.w, 4);
  const g = c.createLinearGradient(AREA.x, 0, AREA.x + AREA.w * prog, 0);
  g.addColorStop(0, alpha(acc.base, 0.4));
  g.addColorStop(1, alpha(acc.base, 1));
  c.fillStyle = g;
  c.fillRect(AREA.x, y - 2, AREA.w * prog, 4);
  c.restore();
  v.items.forEach((it, i) => {
    const frac = n === 1 ? 0.5 : i / (n - 1);
    const x = AREA.x + 60 + frac * (AREA.w - 120);
    const r = reveal(scene, t, 0.3 + i * 0.12, 0.7);
    if (r <= 0.01) return;
    const tone = toneOf(it.tone ?? scene.accent);
    const up = i % 2 === 0;
    c.save();
    c.globalAlpha = r;
    // stalk
    line(c, x, y, x, up ? y - 62 - (1 - r) * 20 : y + 62 + (1 - r) * 20, alpha(tone.base, 0.5), 2);
    c.save();
    c.shadowColor = tone.base;
    c.shadowBlur = 24;
    c.fillStyle = tone.base;
    c.beginPath();
    c.arc(x, y, 9, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#050b16';
    c.beginPath();
    c.arc(x, y, 4, 0, Math.PI * 2);
    c.fill();
    c.restore();
    const ty = up ? y - 78 : y + 96;
    const lines = wrapText(c, it.what, 290, { size: 17.5, family: FONT.body, lineHeight: 23, maxLines: 3 });
    if (up) {
      lines.forEach((ln, k) => text(c, ln, x, ty - (lines.length - 1 - k) * 23, { size: 18, family: FONT.body, color: INK.textSoft, align: 'center' }));
      text(c, it.when, x, ty - lines.length * 23 - 12, { size: 17, family: FONT.monoBold, color: tone.soft, align: 'center' });
    } else {
      text(c, it.when, x, ty, { size: 17, family: FONT.monoBold, color: tone.soft, align: 'center' });
      lines.forEach((ln, k) => text(c, ln, x, ty + 24 + k * 23, { size: 18, family: FONT.body, color: INK.textSoft, align: 'center' }));
    }
    c.restore();
  });
  if (v.note) {
    c.save();
    c.globalAlpha = reveal(scene, t, 1.3, 0.7);
    text(c, v.note, AREA.x, AREA.y + AREA.h - 6, { size: 20, family: FONT.body, color: alpha(acc.soft, 0.9), maxWidth: AREA.w, maxLines: 2, lineHeight: 27 });
    c.restore();
  }
}

function stats(c: Ctx, scene: PlacedScene, t: number, v: Extract<Visual, { kind: 'stats' }>): void {
  const n = v.stats.length;
  const gap = 24;
  const cw = (AREA.w - (n - 1) * gap) / n;
  const acc = toneOf(scene.accent);
  v.stats.forEach((s, i) => {
    const r = reveal(scene, t, 0.2 + i * 0.14, 0.9);
    if (r <= 0.01) return;
    const x = AREA.x + i * (cw + gap);
    const tone = toneOf(s.tone ?? (i % 2 ? 'violet' : scene.accent));
    const y = AREA.y + 40 + (1 - r) * 30;
    c.save();
    c.globalAlpha = r;
    panel(c, x, y, cw, 250, { r: 20, tone: s.tone ?? (i % 2 ? 'violet' : scene.accent), alpha: 0.96 });
    // counter line
    c.save();
    c.strokeStyle = alpha(tone.base, 0.4);
    c.lineWidth = 2;
    const ph = (t * 0.8 + i * 0.25) % 1;
    c.beginPath();
    c.moveTo(x + 20, y + 236);
    c.lineTo(x + 20 + (cw - 40) * ph, y + 236);
    c.stroke();
    c.restore();
    text(c, s.value, x + cw / 2, y + 120, {
      size: 62,
      family: FONT.display,
      color: '#ffffff',
      align: 'center',
      maxWidth: cw - 40,
      maxLines: 1,
    });
    text(c, s.label, x + cw / 2, y + 166, {
      size: 21,
      family: FONT.bodySemi,
      color: tone.soft,
      align: 'center',
      maxWidth: cw - 36,
      maxLines: 2,
      lineHeight: 26,
    });
    if (s.detail)
      text(c, s.detail, x + cw / 2, y + 208, {
        size: 16,
        family: FONT.body,
        color: INK.textMute,
        align: 'center',
        maxWidth: cw - 36,
        maxLines: 2,
        lineHeight: 21,
      });
    c.restore();
  });
  // Animated sparkline band beneath.
  const r = reveal(scene, t, 0.9, 0.8);
  c.save();
  c.globalAlpha = r;
  const pts = Array.from({ length: 48 }, (_, i) => Math.sin(i * 0.35 + t * 0.8) * 0.5 + Math.sin(i * 0.12 + t * 0.4) * 0.5);
  sparkline(c, pts, AREA.x, AREA.y + 340, AREA.w, 90, alpha(acc.base, 0.6), 2.4, clamp((t - scene.start - 0.9) / 2.2));
  c.restore();
  if (v.note) {
    c.save();
    c.globalAlpha = reveal(scene, t, 1.4, 0.7);
    text(c, v.note, AREA.x, AREA.y + AREA.h - 4, { size: 19, family: FONT.body, color: alpha(acc.soft, 0.9), maxWidth: AREA.w, maxLines: 2, lineHeight: 26 });
    c.restore();
  }
}

function matrix(c: Ctx, scene: PlacedScene, t: number, v: Extract<Visual, { kind: 'matrix' }>): void {
  const acc = toneOf(scene.accent);
  const noteH = v.note ? 62 : 0;
  const size = Math.min(AREA.w * 0.5, AREA.h - noteH - 40, 470);
  const half = size / 2;
  const x0 = AREA.x + (AREA.w - size) / 2;
  const y0 = AREA.y + 40;
  v.cells.forEach((cell, i) => {
    const r = reveal(scene, t, 0.2 + i * 0.11, 0.8);
    const cx = x0 + (cell.x === 0 ? 0 : half), cy = y0 + (cell.y === 0 ? 0 : half);
    const tone = toneOf(cell.tone ?? scene.accent);
    c.save();
    c.globalAlpha = Math.max(0.001, r);
    c.translate(x0 + half, y0 + half);
    c.scale(0.9 + 0.1 * easeOutBack(r), 0.9 + 0.1 * easeOutBack(r));
    c.translate(-(x0 + half), -(y0 + half));
    const pad = 7;
    panel(c, cx + pad, cy + pad, half - pad * 2, half - pad * 2, { r: 18, tone: cell.tone ?? scene.accent, alpha: 0.94 });
    if (cell.glyph)
      text(c, cell.glyph, cx + half / 2, cy + half / 2 - 8, {
        size: 40,
        family: FONT.display,
        color: alpha(tone.base, 0.92),
        align: 'center',
      });
    text(c, cell.label, cx + half / 2, cy + half / 2 + (cell.glyph ? 38 : 6), {
      size: 19.5,
      family: FONT.bodySemi,
      color: INK.text,
      align: 'center',
      maxWidth: half - 46,
      maxLines: 3,
      lineHeight: 25,
    });
    c.restore();
  });
  const axisR = reveal(scene, t, 0.15, 0.7);
  c.save();
  c.globalAlpha = axisR;
  c.strokeStyle = alpha(acc.base, 0.55);
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x0, y0 + size + 26);
  c.lineTo(x0 + size + 26, y0 + size + 26);
  c.moveTo(x0 - 26, y0 + size);
  c.lineTo(x0 - 26, y0 - 26);
  c.stroke();
  arrow(c, x0 + size - 40, y0 + size + 26, x0 + size + 30, y0 + size + 26, alpha(acc.base, 0.85), 2, 12);
  arrow(c, x0 - 26, y0 + 44, x0 - 26, y0 - 30, alpha(acc.base, 0.85), 2, 12);
  text(c, v.axisX[0], x0, y0 + size + 56, { size: 16, family: FONT.monoBold, color: acc.soft });
  text(c, v.axisX[1], x0 + size, y0 + size + 56, { size: 16, family: FONT.monoBold, color: acc.soft, align: 'right' });
  c.restore();
  // Vertical axis labels are rotated so they never collide with the quadrants.
  c.save();
  c.globalAlpha = axisR;
  c.translate(x0 - 46, y0 + size / 2);
  c.rotate(-Math.PI / 2);
  text(c, v.axisY[1], -size / 2, 0, { size: 16, family: FONT.monoBold, color: acc.soft });
  text(c, v.axisY[0], size / 2, 0, { size: 16, family: FONT.monoBold, color: acc.soft, align: 'right' });
  c.restore();
  if (v.note) {
    c.save();
    c.globalAlpha = reveal(scene, t, 1.0, 0.7);
    text(c, v.note, AREA.x, y0 + size + 96, { size: 19.5, family: FONT.body, color: alpha(acc.soft, 0.94), maxWidth: AREA.w, maxLines: 2, lineHeight: 27 });
    c.restore();
  }
}

function sequence(c: Ctx, scene: PlacedScene, t: number, v: Extract<Visual, { kind: 'sequence' }>): void {
  const acc = toneOf(scene.accent);
  const n = v.actors.length;
  const x0 = AREA.x + 128;
  const usable = AREA.w - 256;
  const step = n === 1 ? 0 : usable / (n - 1);
  const actorW = Math.min(238, step * 0.9);
  const topY = AREA.y + 14;
  const bottomY = AREA.y + AREA.h - 34;
  const xs = v.actors.map((_, i) => x0 + i * step);
  v.actors.forEach((a, i) => {
    const r = reveal(scene, t, 0.1 + i * 0.08, 0.7);
    c.save();
    c.globalAlpha = r;
    panel(c, xs[i] - actorW / 2, topY, actorW, 62, { r: 14, tone: i === 0 ? scene.accent : 'slate', alpha: 0.97 });
    text(c, a, xs[i], topY + 38, {
      size: 19,
      family: FONT.bodySemi,
      color: INK.text,
      align: 'center',
      maxWidth: actorW - 20,
      maxLines: 1,
    });
    // lifeline
    c.strokeStyle = alpha('#8fa6c8', 0.28);
    c.lineWidth = 1.6;
    c.setLineDash([6, 8]);
    c.beginPath();
    c.moveTo(xs[i], topY + 62);
    c.lineTo(xs[i], bottomY);
    c.stroke();
    c.restore();
  });
  const rowH = Math.min(72, (bottomY - topY - 96) / Math.max(1, v.messages.length));
  v.messages.forEach((m, i) => {
    const y = topY + 104 + i * rowH;
    const r = reveal(scene, t, 0.4 + i * 0.11, 0.7);
    if (r <= 0.01) return;
    const x1 = xs[m.from], x2 = xs[m.to];
    c.save();
    c.globalAlpha = r;
    const dir = Math.sign(x2 - x1) || 1;
    const len = Math.abs(x2 - x1) * easeOutCubic(r);
    const xe = x1 + dir * len;
    c.strokeStyle = alpha(acc.base, 0.75);
    c.lineWidth = 2;
    if (m.dashed) c.setLineDash([8, 7]);
    c.beginPath();
    c.moveTo(x1, y);
    c.lineTo(xe, y);
    c.stroke();
    c.setLineDash([]);
    if (len > 26) arrow(c, xe - dir * 18, y, xe, y, alpha(acc.base, 0.95), 2, 11);
    const mid = (x1 + xe) / 2;
    text(c, m.label, mid, y - 12, { size: 16, family: FONT.mono, color: INK.textSoft, align: 'center', maxWidth: Math.abs(x2 - x1) - 16, maxLines: 2, lineHeight: 19 });
    c.restore();
    if (len > 30) {
      const ph = (t * 0.5 + i * 0.3) % 1;
      glowDot(c, x1 + dir * len * ph, y, 2.2, acc.base, 0.5);
    }
  });
  if (v.note) {
    c.save();
    c.globalAlpha = reveal(scene, t, 1.2, 0.7);
    text(c, v.note, AREA.x, bottomY + 8, { size: 18, family: FONT.body, color: alpha(acc.soft, 0.9), maxWidth: AREA.w, maxLines: 1 });
    c.restore();
  }
}

function ladder(c: Ctx, scene: PlacedScene, t: number, v: Extract<Visual, { kind: 'ladder' }>): void {
  const acc = toneOf(scene.accent);
  const n = v.rows.length;
  const rowH = Math.min(74, (AREA.h - 40) / n);
  const meterX = AREA.x + 760;
  const meterW = AREA.w - 900;
  v.rows.forEach((row, i) => {
    const r = reveal(scene, t, 0.18 + i * 0.1, 0.8);
    const y = AREA.y + 22 + i * rowH;
    const tone = toneOf(row.tone ?? scene.accent);
    c.save();
    c.globalAlpha = r;
    text(c, row.op, AREA.x + (1 - r) * -20, y + 30, { size: 22, family: FONT.bodySemi, color: INK.text, maxWidth: 520, maxLines: 1 });
    // dot leader
    c.strokeStyle = 'rgba(130,160,200,0.28)';
    c.lineWidth = 1.4;
    c.setLineDash([2, 6]);
    c.beginPath();
    c.moveTo(AREA.x + 540, y + 24);
    c.lineTo(meterX - 20, y + 24);
    c.stroke();
    c.setLineDash([]);
    text(c, row.ms, meterX - 34, y + 30, { size: 22, family: FONT.monoBold, color: tone.soft, align: 'right' });
    // meter: log-ish scale
    const frac = clamp(row.meter) * r;
    c.fillStyle = 'rgba(120,152,205,0.14)';
    roundRect(c, meterX, y + 12, meterW, 22, 11);
    c.fill();
    const g = c.createLinearGradient(meterX, 0, meterX + meterW, 0);
    g.addColorStop(0, alpha(tone.base, 0.55));
    g.addColorStop(1, alpha(tone.base, 1));
    c.fillStyle = g;
    roundRect(c, meterX, y + 12, Math.max(14, meterW * frac), 22, 11);
    c.fill();
    c.restore();
    const ph = (t * 0.4 + i * 0.2) % 1;
    if (frac > 0.02) glowDot(c, meterX + meterW * frac * ph, y + 23, 1.8, tone.base, 0.4);
  });
  if (v.note) {
    c.save();
    c.globalAlpha = reveal(scene, t, 1.2, 0.7);
    text(c, v.note, AREA.x, AREA.y + AREA.h - 2, { size: 19, family: FONT.body, color: alpha(acc.soft, 0.9), maxWidth: AREA.w, maxLines: 1 });
    c.restore();
  }
}

export function drawVisual(c: Ctx, scene: PlacedScene, t: number): void {
  const v = scene.visual;
  switch (v.kind) {
    case 'hero':
      return hero(c, scene, t, v);
    case 'bullets':
      return bullets(c, scene, t, v);
    case 'diagram':
      return diagram(c, scene, t, v);
    case 'layers':
      return layers(c, scene, t, v);
    case 'bars':
      return bars(c, scene, t, v);
    case 'compare':
      return compare(c, scene, t, v);
    case 'steps':
      return steps(c, scene, t, v);
    case 'code':
      return code(c, scene, t, v);
    case 'timeline':
      return timeline(c, scene, t, v);
    case 'stats':
      return stats(c, scene, t, v);
    case 'matrix':
      return matrix(c, scene, t, v);
    case 'sequence':
      return sequence(c, scene, t, v);
    case 'ladder':
      return ladder(c, scene, t, v);
    default:
      return;
  }
}

/** Ambient scan line shared by all scenes to guarantee motion even on sparse frames. */
export function ambientAccents(c: Ctx, t: number, accent: string): void {
  const y = ((t * 74) % (H + 200)) - 100;
  const g = c.createLinearGradient(0, y - 40, 0, y + 40);
  g.addColorStop(0, alpha(accent, 0));
  g.addColorStop(0.5, alpha(accent, 0.05));
  g.addColorStop(1, alpha(accent, 0));
  c.fillStyle = g;
  c.fillRect(0, y - 40, W, 80);
}
