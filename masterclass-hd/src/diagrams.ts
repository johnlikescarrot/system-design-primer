import { COL, type Ctx, arrow, box, clamp, glowDot, lerp, rgba, rng, rr, text } from './draw.js';

export type DiagramKind = 'flow' | 'fanout' | 'ring' | 'cache' | 'queue' | 'replicas' | 'cap' | 'timeline' | 'grid';

const PALETTE = [COL.cyan, COL.violet, COL.green, COL.amber, COL.pink, '#5fb4ff'];

function hashUnit(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Every diagram animates continuously: packets flow, rings rotate, meters breathe. */
export function drawDiagram(ctx: Ctx, kind: DiagramKind, x: number, y: number, w: number, h: number, labels: string[], t: number): void {
  switch (kind) {
    case 'flow':
      return flow(ctx, x, y, w, h, labels, t);
    case 'fanout':
      return fanout(ctx, x, y, w, h, labels, t);
    case 'ring':
      return ring(ctx, x, y, w, h, labels, t);
    case 'cache':
      return cache(ctx, x, y, w, h, labels, t);
    case 'queue':
      return queue(ctx, x, y, w, h, labels, t);
    case 'replicas':
      return replicas(ctx, x, y, w, h, labels, t);
    case 'cap':
      return cap(ctx, x, y, w, h, labels, t);
    case 'timeline':
      return timeline(ctx, x, y, w, h, labels, t);
    case 'grid':
      return grid(ctx, x, y, w, h, labels, t);
  }
}

function packetAt(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, p: number, color: string): void {
  glowDot(ctx, lerp(x1, x2, p), lerp(y1, y2, p), 7, color, 1);
}

function flow(ctx: Ctx, x: number, y: number, w: number, h: number, labels: string[], t: number): void {
  const n = labels.length;
  const gap = 34;
  const bw = (w - 40 - gap * (n - 1)) / n;
  const bh = Math.min(170, h * 0.36);
  const cy = y + h / 2 + Math.sin(t * 0.8) * 10;
  const cx = (i: number) => x + 20 + bw / 2 + i * (bw + gap);
  const head = (t * 0.45 * (n - 1)) % (n - 1);
  for (let i = 0; i < n - 1; i++) arrow(ctx, cx(i) + bw / 2 + 4, cy, cx(i + 1) - bw / 2 - 4, cy, PALETTE[i % PALETTE.length], 0.45);
  for (let k = 0; k < 2; k++) {
    const hd = (head + k * ((n - 1) / 2)) % (n - 1);
    const i = Math.min(n - 2, Math.floor(hd));
    const f = hd - i;
    glowDot(ctx, lerp(cx(i) + bw / 2, cx(i + 1) - bw / 2, f), cy, 9, COL.green, 1);
  }
  labels.forEach((lab, i) => {
    const glow = clamp(1 - Math.abs(head - i) * 1.4);
    box(ctx, cx(i), cy, bw, bh, lab, PALETTE[i % PALETTE.length], glow, n >= 6 ? 18 : n > 4 ? 21 : 24);
  });
  text(ctx, 'request path: each hop adds latency and failure risk', x + w / 2, y + 16, 22, COL.muted, { align: 'center', alpha: 0.9 });
}

function fanout(ctx: Ctx, x: number, y: number, w: number, h: number, labels: string[], t: number): void {
  const src = labels[0] ?? 'Source';
  const targets = labels.slice(1);
  const m = Math.max(1, targets.length);
  const sx = x + 150;
  const sy = y + h / 2;
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
  const tx = x + w - 170;
  for (let j = 0; j < m; j++) {
    const ty = y + (h * (j + 0.5)) / m;
    arrow(ctx, sx + 105, sy, tx - 105, ty, PALETTE[(j + 1) % PALETTE.length], 0.4);
    for (let k = 0; k < 2; k++) {
      const p = (t * 0.35 + j / m + k * 0.5) % 1;
      packetAt(ctx, sx + 105, sy, tx - 105, ty, p, PALETTE[(j + 1) % PALETTE.length]);
    }
  }
  box(ctx, sx, sy, 210, 120, src, COL.cyan, 0.4 + 0.5 * pulse, 24);
  targets.forEach((lab, j) => {
    const ty = y + (h * (j + 0.5)) / m;
    const arrived = clamp(1 - Math.abs(((t * 0.35 + j / m) % 1) - 0.92) * 9);
    box(ctx, tx, ty, 220, Math.min(96, (h / m) * 0.7), lab, PALETTE[(j + 1) % PALETTE.length], arrived, 22);
  });
}

function ring(ctx: Ctx, x: number, y: number, w: number, h: number, labels: string[], t: number): void {
  const cx = x + w / 2;
  const cy = y + h / 2 + 10;
  const R = Math.min(w, h) * 0.36;
  const m = labels.length;
  const joining = Math.sin(t * 0.5) > 0;
  const nodes: { a: number; label: string; color: string; alive: boolean }[] = labels.map((lab, i) => ({
    a: -Math.PI / 2 + (i * Math.PI * 2) / m,
    label: lab,
    color: PALETTE[i % PALETTE.length],
    alive: true,
  }));
  if (joining) nodes.push({ a: -Math.PI / 2 + Math.PI / m + Math.PI * 0.17, label: 'new node', color: COL.green, alive: true });
  nodes.sort((p, q) => ((p.a % (Math.PI * 2)) + Math.PI * 4) % (Math.PI * 2) - ((q.a % (Math.PI * 2)) + Math.PI * 4) % (Math.PI * 2));

  ctx.save();
  ctx.strokeStyle = rgba(COL.muted, 0.35);
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 10]);
  ctx.lineDashOffset = -t * 30;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const keys = 14;
  const ang = (a: number) => ((a % (Math.PI * 2)) + Math.PI * 4) % (Math.PI * 2);
  for (let k = 0; k < keys; k++) {
    const ka = ang((k / keys) * Math.PI * 2 + t * 0.12);
    // owner = first node clockwise from key position
    let owner = nodes[0];
    for (const nd of nodes) {
      if (ang(nd.a) >= ka) {
        owner = nd;
        break;
      }
    }
    const kx = cx + Math.cos(ka) * R * 0.62;
    const ky = cy + Math.sin(ka) * R * 0.62;
    const ox = cx + Math.cos(owner.a) * R;
    const oy = cy + Math.sin(owner.a) * R;
    ctx.strokeStyle = rgba(owner.color, 0.22);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(kx, ky);
    ctx.lineTo(ox, oy);
    ctx.stroke();
    glowDot(ctx, kx, ky, 5, owner.color, 1);
  }
  for (const nd of nodes) {
    const nx = cx + Math.cos(nd.a) * R;
    const ny = cy + Math.sin(nd.a) * R;
    box(ctx, nx, ny, 150, 62, nd.label, nd.color, 0.6, 21);
  }
  text(ctx, 'keys flow clockwise to the next node', cx, y + 12, 22, COL.muted, { align: 'center', alpha: 0.9 });
}

function cache(ctx: Ctx, x: number, y: number, w: number, h: number, labels: string[], t: number): void {
  const [client = 'Client', store = 'Cache', db = 'Database'] = labels;
  const cy = y + h * 0.42;
  const cl = x + 150;
  const cc = x + w / 2;
  const cd = x + w - 150;
  const hit = 0.82 + 0.08 * Math.sin(t * 0.5);
  arrow(ctx, cl + 105, cy, cc - 110, cy, COL.cyan, 0.4);
  arrow(ctx, cc + 110, cy, cd - 105, cy, COL.amber, 0.35);
  for (let k = 0; k < 3; k++) {
    const cycle = t * 0.5 + k / 3;
    const id = Math.floor(cycle);
    const p = cycle % 1;
    const isHit = hashUnit(id + 1) < hit;
    if (p < 0.4) {
      packetAt(ctx, cl + 105, cy, cc - 110, cy, p / 0.4, COL.cyan);
    } else if (isHit) {
      packetAt(ctx, cc - 110, cy, cl + 105, cy, (p - 0.4) / 0.6, COL.green);
    } else if (p < 0.7) {
      packetAt(ctx, cc + 110, cy, cd - 105, cy, (p - 0.4) / 0.3, COL.amber);
    } else {
      packetAt(ctx, cd - 105, cy, cc + 110, cy, (p - 0.7) / 0.3, COL.amber);
    }
  }
  box(ctx, cl, cy, 200, 110, client, COL.cyan, 0.3, 22);
  box(ctx, cc, cy, 220, 120, store, COL.green, 0.4 + 0.4 * hit, 22);
  box(ctx, cd, cy, 200, 110, db, COL.amber, 0.3, 22);

  const bx = x + 90;
  const bw = w - 180;
  const by = y + h * 0.78;
  text(ctx, 'cache hit ratio', bx, by - 42, 24, COL.muted);
  rr(ctx, bx, by, bw, 26, 13);
  ctx.fillStyle = rgba(COL.panel, 0.9);
  ctx.fill();
  rr(ctx, bx, by, bw * hit, 26, 13);
  ctx.fillStyle = rgba(COL.green, 0.85);
  ctx.fill();
  text(ctx, `${Math.round(hit * 100)}%`, bx + bw, by - 42, 26, COL.green, { align: 'right', bold: true });
}

function queue(ctx: Ctx, x: number, y: number, w: number, h: number, labels: string[], t: number): void {
  const [prod = 'Producer', q = 'Queue', ca = 'Consumer A', cb = 'Consumer B'] = labels;
  const cy = y + h / 2;
  const px = x + 120;
  const qx = x + w * 0.5;
  const qw = w * 0.32;
  const cxr = x + w - 130;
  box(ctx, px, cy, 200, 120, prod, COL.cyan, 0.4, 22);
  rr(ctx, qx - qw / 2, cy - 90, qw, 180, 18);
  ctx.fillStyle = rgba(COL.panel, 0.9);
  ctx.fill();
  ctx.strokeStyle = rgba(COL.violet, 0.6);
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, q, qx, cy - 112, 24, COL.violet, { align: 'center', bold: true });
  box(ctx, cxr, cy - 105, 210, 100, ca, COL.green, 0.5 + 0.4 * Math.sin(t * 3), 22);
  box(ctx, cxr, cy + 105, 210, 100, cb, COL.green, 0.5 + 0.4 * Math.cos(t * 2.5), 22);
  arrow(ctx, px + 105, cy, qx - qw / 2 - 6, cy, COL.cyan, 0.4);
  arrow(ctx, qx + qw / 2 + 6, cy - 50, cxr - 110, cy - 105, COL.green, 0.4);
  arrow(ctx, qx + qw / 2 + 6, cy + 50, cxr - 110, cy + 105, COL.green, 0.4);
  const rnd = rng(7);
  for (let j = 0; j < 12; j++) {
    const p = (j / 12 + t * 0.09) % 1;
    const mx = lerp(px + 110, qx - qw / 2 + 10, p * 0.6) + (p > 0.6 ? lerp(0, qw * 0.5, (p - 0.6) / 0.4) : 0);
    const my = cy + (rnd() - 0.5) * 60;
    if (p < 0.6) {
      rr(ctx, mx, my - 12, 24, 24, 6);
      ctx.fillStyle = rgba(COL.cyan, 0.95);
      ctx.fill();
    } else {
      rr(ctx, mx, my - 12, 24, 24, 6);
      ctx.fillStyle = rgba(COL.violet, 0.9);
      ctx.fill();
    }
  }
  text(ctx, 'buffer absorbs bursts; consumers drain at their own pace', x + w / 2, y + h - 36, 22, COL.muted, { align: 'center', alpha: 0.9 });
}

function replicas(ctx: Ctx, x: number, y: number, w: number, h: number, labels: string[], t: number): void {
  const [leader = 'Leader', ...followers] = labels;
  const lx = x + w / 2;
  const ly = y + h * 0.24;
  const m = Math.max(1, followers.length);
  const fy = y + h * 0.74;
  const fx = (j: number) => x + (w * (j + 0.5)) / m;
  for (let j = 0; j < m; j++) {
    arrow(ctx, lx, ly + 60, fx(j), fy - 62, COL.muted, 0.35);
    const phase = (t * 0.5 + j * 0.17) % 1;
    if (phase < 0.5) packetAt(ctx, lx, ly + 60, fx(j), fy - 62, phase * 2, COL.pink);
    else packetAt(ctx, fx(j), fy - 62, lx, ly + 60, (phase - 0.5) * 2, COL.green);
  }
  box(ctx, lx, ly, 240, 120, leader, COL.cyan, 0.5 + 0.3 * Math.sin(t * 2), 24);
  followers.forEach((f, j) => {
    const ack = (t * 0.5 + j * 0.17) % 1 > 0.5;
    box(ctx, fx(j), fy, 200, 124, f, PALETTE[(j + 2) % PALETTE.length], ack ? 0.9 : 0.25, 21);
  });
  const acks = 1 + Math.floor(((t * 0.5) % 1) * (m + 1));
  text(ctx, `write quorum: ${Math.min(acks, m)} of ${m} followers acknowledged`, x + w / 2, y + h - 30, 22, COL.muted, { align: 'center' });
}

function cap(ctx: Ctx, x: number, y: number, w: number, h: number, labels: string[], t: number): void {
  const [c = 'Consistency', a = 'Availability', p = 'Partition tolerance'] = labels;
  const cx = x + w / 2;
  const top = { x: cx, y: y + 90 };
  const bl = { x: x + 150, y: y + h - 120 };
  const br = { x: x + w - 150, y: y + h - 120 };
  ctx.strokeStyle = rgba(COL.violet, 0.6);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(top.x, top.y);
  ctx.lineTo(bl.x, bl.y);
  ctx.lineTo(br.x, br.y);
  ctx.closePath();
  ctx.stroke();
  const s = (t * 0.15) % 3;
  const seg = Math.floor(s);
  const f = s - seg;
  const pts = [top, bl, br];
  const A = pts[seg];
  const B = pts[(seg + 1) % 3];
  glowDot(ctx, lerp(A.x, B.x, f), lerp(A.y, B.y, f), 10, COL.green, 1);
  box(ctx, top.x, top.y - 36, 260, 58, c, COL.cyan, 0.4, 22);
  box(ctx, bl.x - 20, bl.y + 52, 260, 58, a, COL.green, 0.4, 22);
  box(ctx, br.x + 20, br.y + 52, 260, 58, p, COL.amber, 0.4, 22);
  const variants = ['CP: refuse requests until consistent', 'AP: serve possibly stale data, reconcile later', 'CA: only possible without partitions'];
  const idx = Math.floor(t / 6) % variants.length;
  text(ctx, variants[idx], cx, y + h * 0.56, 26, COL.ink, { align: 'center', alpha: 0.5 + 0.5 * Math.sin(t * 2) ** 2 });
}

function timeline(ctx: Ctx, x: number, y: number, w: number, h: number, labels: string[], t: number): void {
  const n = labels.length;
  const axisY = y + h * 0.55;
  const x0 = x + 60;
  const x1 = x + w - 60;
  ctx.strokeStyle = rgba(COL.muted, 0.6);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x0, axisY);
  ctx.lineTo(x1, axisY);
  ctx.stroke();
  const playhead = x0 + ((t * 0.12) % 1) * (x1 - x0);
  ctx.fillStyle = rgba(COL.green, 0.12);
  ctx.fillRect(x0, axisY - 120, playhead - x0, 240);
  labels.forEach((lab, i) => {
    const px = n === 1 ? (x0 + x1) / 2 : lerp(x0, x1, i / (n - 1));
    const bh = 60 + 160 * (0.5 + 0.5 * Math.sin(t * 0.9 + i * 1.3));
    const col = PALETTE[i % PALETTE.length];
    rr(ctx, px - 22, axisY - bh, 44, bh, 10);
    ctx.fillStyle = rgba(col, 0.55);
    ctx.fill();
    glowDot(ctx, px, axisY, 8, col, 1);
    const above = i % 2 === 0;
    text(ctx, lab, px, above ? axisY + 36 : axisY - 110 - 0, 24, COL.ink, { align: 'center', bold: true });
  });
  text(ctx, 'each stage builds on the previous one', x + w / 2, y + 16, 22, COL.muted, { align: 'center', alpha: 0.9 });
}

function grid(ctx: Ctx, x: number, y: number, w: number, h: number, labels: string[], t: number): void {
  const n = labels.length;
  const cols = n <= 2 ? n : 2;
  const rows = Math.ceil(n / cols);
  const cw = (w - 120) / cols;
  const ch = (h - 120) / rows;
  const cellCenter = (i: number) => ({
    x: x + 60 + (i % cols) * cw + cw / 2,
    y: y + 90 + Math.floor(i / cols) * ch + ch / 2,
  });
  labels.forEach((lab, i) => {
    const c = cellCenter(i);
    const hot = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 1.5 + i));
    box(ctx, c.x, c.y, cw - 50, ch - 50, lab, PALETTE[i % PALETTE.length], hot, 26);
  });
  for (let k = 0; k < 40; k++) {
    const p = (t * 0.32 + k * 0.037) % 1;
    const target = cellCenter(Math.floor(hashUnit(k * 3.1) * n));
    const sx = x + 60 + hashUnit(k * 7.7) * (w - 120);
    const sy = y + 20;
    const kx = lerp(sx, target.x, p);
    const ky = lerp(sy, target.y - ch / 2 + 20, p * p);
    if (p < 0.95) glowDot(ctx, kx, ky, 4, COL.amber, 1);
  }
  text(ctx, 'keys hash to shards', x + w / 2, y + h - 26, 22, COL.muted, { align: 'center', alpha: 0.9 });
}
