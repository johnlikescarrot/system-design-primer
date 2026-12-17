import { createCanvas } from '@napi-rs/canvas';
import { alpha, clamp, dottedGrid, easeInOutCubic, easeOutCubic, hash, line, panel, rng, roundRect, text, wrapText, type Ctx } from './draw.js';
import { FONT, H, INK, W, toneOf } from './theme.js';
import type { PlacedScene } from './types.js';

// Cached surfaces: gradients, aurora, grain and the vignette are expensive to
// rasterise per pixel per frame, so they are pre-baked or rendered small.
let grainTiles: any[] = [];
let baseLayer: any = null;
let auroraCanvas: any = null;
let auroraCtx: any = null;
let dotPattern: any = null;

function buildCaches(): void {
  if (grainTiles.length) return;
  // Full-resolution grain tiles: six variants, blitted without scaling.
  for (let k = 0; k < 6; k++) {
    const cv = createCanvas(W, H);
    const g = cv.getContext('2d');
    const img = g.createImageData(W, H);
    const r = rng(9001 + k);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 118 + (r() - 0.5) * 160;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    grainTiles.push(cv);
  }

  // Base: vertical gradient, horizon glow and vignette, baked once.
  baseLayer = createCanvas(W, H);
  const b = baseLayer.getContext('2d');
  const g = b.createLinearGradient(0, 0, W * 0.7, H);
  g.addColorStop(0, '#050a14');
  g.addColorStop(0.45, '#070d1b');
  g.addColorStop(1, '#04070e');
  b.fillStyle = g;
  b.fillRect(0, 0, W, H);
  const vg = b.createRadialGradient(W / 2, H / 2, H * 0.26, W / 2, H / 2, H * 0.96);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(0.65, 'rgba(0,0,0,0.22)');
  vg.addColorStop(1, 'rgba(0,0,0,0.66)');
  b.fillStyle = vg;
  b.fillRect(0, 0, W, H);
  // Static dot lattice + a whisper of grain, baked so the per-frame cost is zero.
  b.fillStyle = 'rgba(152,186,238,0.5)';
  b.globalAlpha = 0.16;
  for (let y = 0; y < H; y += 80) for (let x = 0; x < W; x += 80) b.fillRect(x, y, 1.7, 1.7);
  b.globalAlpha = 0.05;
  b.drawImage(grainTiles[0] as any, 0, 0);
  b.globalAlpha = 1;

  // Aurora is rendered at quarter resolution and scaled up: 16x cheaper.
  auroraCanvas = createCanvas(Math.round(W / 4), Math.round(H / 4));
  auroraCtx = auroraCanvas.getContext('2d');

  // Repeating dot tile.
  const dotTile = createCanvas(320, 320);
  const d = dotTile.getContext('2d');
  d.fillStyle = 'rgba(152,186,238,0.5)';
  for (let y = 0; y < 320; y += 80) for (let x = 0; x < 320; x += 80) d.fillRect(x, y, 1.7, 1.7);
  dotPattern = dotTile;
}

/**
 * Ambient background: layered aurora, scrolling topology grid, drifting dust,
 * a slow light sweep and film grain. Every layer is time-driven so there is
 * never a static frame anywhere in the film.
 */
export function background(c: Ctx, t: number, accent: string, motion = 1): void {
  buildCaches();
  c.drawImage(baseLayer as any, 0, 0);

  // Aurora: three large slow orbits, drawn small then upscaled.
  const aw = W / 4;
  const ah = H / 4;
  auroraCtx.clearRect(0, 0, aw, ah);
  const blobs: [number, number, number, string, number][] = [
    [aw * 0.18 + Math.sin(t * 0.22) * 38, ah * 0.2 + Math.cos(t * 0.18) * 24, 180, accent, 0.3],
    [aw * 0.86 + Math.cos(t * 0.15) * 48, ah * 0.28 + Math.sin(t * 0.26) * 30, 165, '#3a5cff', 0.2],
    [aw * 0.55 + Math.sin(t * 0.11 + 2) * 60, ah * 0.95 + Math.cos(t * 0.16) * 20, 195, accent, 0.16],
  ];
  for (const [bx, by, br, col, a] of blobs) {
    const rg = auroraCtx.createRadialGradient(bx, by, 0, bx, by, br);
    rg.addColorStop(0, alpha(col, a * motion));
    rg.addColorStop(0.5, alpha(col, a * 0.35 * motion));
    rg.addColorStop(1, alpha(col, 0));
    auroraCtx.fillStyle = rg;
    auroraCtx.fillRect(0, 0, aw, ah);
  }
  c.drawImage(auroraCanvas as any, 0, 0, W, H);

  // Perspective floor grid.
  c.save();
  c.strokeStyle = 'rgba(96,132,196,0.085)';
  c.lineWidth = 1;
  const horizon = H * 0.62;
  for (let i = 0; i < 12; i++) {
    const p = ((i / 12 + (t * 0.06) % (1 / 12)) % 1);
    const y = horizon + Math.pow(p, 2.1) * (H - horizon) * 1.25;
    c.globalAlpha = 0.45 * p;
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(W, y);
    c.stroke();
  }
  for (let i = -10; i <= 10; i++) {
    c.globalAlpha = 0.2;
    c.beginPath();
    c.moveTo(W / 2 + i * 40, horizon);
    c.lineTo(W / 2 + i * 260, H + 40);
    c.stroke();
  }
  c.restore();

  // Drifting contour lines: continuous, low-cost motion that reads as "alive".
  c.save();
  c.lineWidth = 1.3;
  for (let k = 0; k < 6; k++) {
    c.strokeStyle = alpha(accent, 0.045 + 0.03 * k);
    c.beginPath();
    for (let i = 0; i <= 32; i++) {
      const x = (i / 32) * W;
      const base = H * (0.32 + k * 0.1);
      const y = base + Math.sin(i * 0.3 + t * (1.0 + k * 0.2) + k) * 26 + Math.sin(i * 0.1 - t * 0.6) * 40;
      if (i === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.stroke();
  }
  c.restore();

  // Floating dust motes.
  c.save();
  for (let i = 0; i < 54; i++) {
    const seedX = ((i * 137) % 997) / 997, seedY = ((i * 311) % 991) / 991, seedS = ((i * 53) % 97) / 97, seedP = ((i * 17) % 89) / 89;
    const x = (seedX * W + Math.sin(t * 0.2 + seedP * 9) * 60 + t * (14 + seedS * 26)) % W;
    const y = (seedY * H - t * (18 + seedS * 34)) % H;
    const yy = y < 0 ? y + H : y;
    c.globalAlpha = 0.14 + 0.3 * Math.abs(Math.sin(t * 0.7 + seedP * 12));
    c.fillStyle = i % 5 === 0 ? accent : '#cfe0ff';
    c.beginPath();
    c.arc(x, yy, 1.1 + seedS * 2.4, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();

  // Light sweep every 9 seconds.
  const sweep = (t % 9) / 9;
  if (sweep < 0.55) {
    const p = easeInOutCubic(sweep / 0.55);
    const x = -400 + p * (W + 800);
    const sg = c.createLinearGradient(x - 260, 0, x + 260, H * 0.4);
    sg.addColorStop(0, alpha(accent, 0));
    sg.addColorStop(0.5, alpha(accent, 0.05));
    sg.addColorStop(1, alpha(accent, 0));
    c.fillStyle = sg;
    c.beginPath();
    c.moveTo(x - 260, 0);
    c.lineTo(x + 60, 0);
    c.lineTo(x + 320, H);
    c.lineTo(x, H);
    c.closePath();
    c.fill();
  }

}

function clockFmt(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export interface ChromeOpts {
  scene: PlacedScene;
  t: number;
  scenes: PlacedScene[];
  total: number;
  chapterAccent: string;
}

/** Fixed camera chrome: brand, chapter capsule, live clock, caption bar, progress. */
export function chrome(c: Ctx, o: ChromeOpts): void {
  const { scene, t, scenes, total, chapterAccent } = o;
  const acc = toneOf(scene.accent);
  const accent = chapterAccent || acc.base;
  const local = t - scene.start;
  const p = clamp(local / scene.seconds);

  // ---- top bar -----------------------------------------------------------
  c.save();
  const topG = c.createLinearGradient(0, 0, W, 0);
  topG.addColorStop(0, 'rgba(4,8,16,0.9)');
  topG.addColorStop(0.75, 'rgba(4,8,16,0.45)');
  topG.addColorStop(1, 'rgba(4,8,16,0.9)');
  c.fillStyle = topG;
  c.fillRect(0, 0, W, 84);
  c.fillStyle = alpha(accent, 0.18);
  c.fillRect(0, 84, W, 1.5);
  c.restore();

  // Monogram.
  const mx = 56, my = 42;
  c.save();
  c.translate(mx, my);
  c.rotate(Math.sin(t * 0.6) * 0.06);
  c.strokeStyle = alpha(accent, 0.85);
  c.lineWidth = 2;
  c.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    const px = Math.cos(a) * 17, py = Math.sin(a) * 17;
    if (i === 0) c.moveTo(px, py);
    else c.lineTo(px, py);
  }
  c.closePath();
  c.stroke();
  c.fillStyle = alpha(accent, 0.16 + 0.1 * Math.sin(t * 2));
  c.fill();
  c.restore();
  text(c, 'SD', mx + 0, my + 1, { size: 15, family: FONT.monoBold, color: '#ffffff', align: 'center', baseline: 'middle' });

  text(c, 'THE DEFINITIVE SYSTEM DESIGN MASTERCLASS', 100, 38, {
    size: 17,
    family: FONT.monoBold,
    color: INK.textSoft,
    letter: 1.6,
  });
  text(c, 'design any large-scale system  ·  pass every system design interview', 100, 62, {
    size: 15,
    family: FONT.body,
    color: INK.textMute,
  });

  // Chapter capsule (right).
  const cw = 372;
  const cx = W - 56 - cw;
  panel(c, cx, 18, cw, 48, { r: 24, tone: scene.accent, alpha: 0.9 });
  const pulse = 0.55 + 0.45 * Math.sin(t * 2.4);
  c.save();
  c.fillStyle = alpha(accent, pulse);
  c.beginPath();
  c.arc(cx + 26, 42, 5, 0, Math.PI * 2);
  c.fill();
  c.restore();
  text(c, `CH ${String(scene.chapterNumber).padStart(2, '0')}`, cx + 44, 48, {
    size: 16,
    family: FONT.monoBold,
    color: accent,
  });
  text(c, scene.chapterTitle.toUpperCase().slice(0, 26), cx + 108, 48, {
    size: 15,
    family: FONT.bodySemi,
    color: INK.text,
  });

  // ---- left rail: scene dots -------------------------------------------------
  const railX = 36;
  const railTop = 150, railBot = H - 210;
  const dots = Math.min(scene.chapterSceneCount, 14);
  for (let i = 0; i < dots; i++) {
    const yy = railTop + (i / Math.max(1, dots - 1)) * (railBot - railTop);
    const active = Math.round(((scene.indexInChapter) / Math.max(1, scene.chapterSceneCount - 1)) * (dots - 1)) === i;
    c.save();
    c.fillStyle = active ? accent : alpha('#8fa6c8', 0.28);
    c.beginPath();
    c.arc(railX, yy, active ? 4.5 : 2.6, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  c.save();
  c.strokeStyle = alpha(accent, 0.5);
  c.lineWidth = 2;
  const railProg = (railBot - railTop) * clamp((scene.indexInChapter + p) / Math.max(1, scene.chapterSceneCount));
  c.beginPath();
  c.moveTo(railX, railTop);
  c.lineTo(railX, railTop + railProg);
  c.stroke();
  c.restore();

  // ---- caption bar ----------------------------------------------------------
  const capY = 858, capH = 148, capX = 104, capW = W - 208;
  panel(c, capX, capY, capW, capH, { r: 20, tone: scene.accent, alpha: 0.96 });
  // Accent rail.
  const railH = capH - 36;
  const rg = c.createLinearGradient(capX + 16, capY + 18, capX + 16, capY + 18 + railH);
  rg.addColorStop(0, alpha(accent, 1));
  rg.addColorStop(1, alpha(accent, 0.15));
  c.fillStyle = rg;
  roundRect(c, capX + 16, capY + 18, 5, railH, 3);
  c.fill();

  // A slow sheen travels across the caption glass: a large, continuous,
  // unmistakable animation that also lifts the panel off the background.
  c.save();
  roundRect(c, capX, capY, capW, capH, 20);
  c.clip();
  const sheenX = capX - 400 + (((t * 260) % (capW + 800)));
  const sh = c.createLinearGradient(sheenX - 220, 0, sheenX + 220, capH);
  sh.addColorStop(0, alpha(accent, 0));
  sh.addColorStop(0.5, alpha(accent, 0.11));
  sh.addColorStop(1, alpha(accent, 0));
  c.fillStyle = sh;
  c.fillRect(capX, capY, capW, capH);
  c.restore();

  text(c, `${scene.chapter}.${String(scene.indexInChapter + 1).padStart(2, '0')}  ·  ${scene.section.toUpperCase()}`, capX + 42, capY + 34, {
    size: 14,
    family: FONT.monoBold,
    color: accent,
    letter: 1.2,
  });

  // Word-by-word reveal keeps text kinetic without hurting legibility.
  const words = scene.caption.split(' ');
  const reveal = clamp(local / Math.min(5.2, scene.seconds * 0.5));
  const shown = Math.max(1, Math.ceil(words.length * reveal));
  const captionShown = words.slice(0, shown).join(' ');
  const lines = wrapText(c, captionShown, capW - 84, { size: 27, family: FONT.body, lineHeight: 36, maxLines: 2 });
  lines.forEach((ln, i) => {
    text(c, ln, capX + 42, capY + 72 + i * 36, { size: 27, family: FONT.body, color: INK.text });
  });

  // Source tag + title.
  text(c, scene.title.toUpperCase().slice(0, 58), capX + capW - 30, capY + 34, {
    size: 14,
    family: FONT.monoBold,
    color: alpha('#cfe0ff', 0.85),
    align: 'right',
    letter: 1,
  });
  text(c, scene.source.slice(0, 92), capX + capW - 30, capY + 128, {
    size: 13,
    family: FONT.mono,
    color: INK.textMute,
    align: 'right',
  });

  // ---- progress -------------------------------------------------------------
  const progY = H - 26;
  c.save();
  c.fillStyle = 'rgba(120,152,205,0.18)';
  c.fillRect(0, progY, W, 3);
  const pg = c.createLinearGradient(0, 0, W * (t / total), 0);
  pg.addColorStop(0, alpha(accent, 0.35));
  pg.addColorStop(1, alpha(accent, 1));
  c.fillStyle = pg;
  c.fillRect(0, progY, W * clamp(t / total), 3);
  for (const s of scenes) {
    const x = (s.start / total) * W;
    c.fillStyle = 'rgba(160,190,235,0.35)';
    c.fillRect(x, progY - 3, 1, 9);
  }
  c.restore();

  const remaining = Math.max(0, total - t);
  text(c, `${clockFmt(t)} / ${clockFmt(total)}`, W - 34, H - 40, {
    size: 15,
    family: FONT.mono,
    color: INK.textSoft,
    align: 'right',
  });
  text(c, `SCENE ${String(scenes.indexOf(scene) + 1).padStart(3, '0')}/${scenes.length}  ·  −${clockFmt(remaining)}`, 34, H - 40, {
    size: 15,
    family: FONT.mono,
    color: INK.textMute,
  });

  // ---- scene transition wipe -----------------------------------------------
  const inP = clamp(local / 0.75);
  if (inP < 1) {
    const w = easeOutCubic(inP) * W;
    c.save();
    c.fillStyle = 'rgba(4,8,16,0.92)';
    c.fillRect(W - w, 0, w, H);
    c.fillStyle = alpha(accent, 0.9);
    c.fillRect(W - w - 3, 0, 3, H);
    c.restore();
  }
  const outP = clamp((scene.seconds - local) / 0.55);
  if (outP < 1) {
    const w = easeOutCubic(1 - outP) * W;
    c.save();
    c.fillStyle = alpha(accent, 0.10);
    c.fillRect(0, 0, w, H);
    c.restore();
  }
}

/** Left-aligned scene heading used by most visual kinds. */
export function heading(c: Ctx, scene: PlacedScene, t: number, opts: { y?: number; maxWidth?: number; size?: number; kicker?: boolean } = {}): number {
  const y = opts.y ?? 122;
  const acc = toneOf(scene.accent);
  const p = clamp((t - scene.start) / 0.9);
  const e = easeOutCubic(p);
  c.save();
  c.globalAlpha = e;
  const dx = (1 - e) * 46;
  const kicker = `${scene.section.toUpperCase()}`;
  if (opts.kicker !== false) {
    c.save();
    c.fillStyle = alpha(acc.base, 0.9);
    c.fillRect(104 + dx, y - 18, 26 * e, 3);
    c.restore();
    text(c, kicker.slice(0, 52), 142 + dx, y - 12, { size: 15, family: FONT.monoBold, color: acc.soft, letter: 1.6 });
  }
  const size = opts.size ?? 46;
  const lines = wrapText(c, scene.title, opts.maxWidth ?? 1220, { size, family: FONT.display, lineHeight: size * 1.12, maxLines: 2 });
  lines.forEach((ln, i) => {
    text(c, ln, 104 + dx, y + 40 + i * size * 1.12, { size, family: FONT.display, color: INK.text });
  });
  c.restore();
  return y + 40 + lines.length * size * 1.12;
}

export { clockFmt };
