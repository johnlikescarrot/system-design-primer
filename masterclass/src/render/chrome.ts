/**
 * Scene chrome: persistent background layers, header metadata, caption band,
 * footer chrome and progress. Mirrors OpenDesign's house-style requirement
 * that every scene carries background depth (glow, grid, ghost type) and
 * anchors content to edges.
 */
import { createCanvas, type Canvas } from '@napi-rs/canvas';
import { COLOR, FONT, H, LAYOUT, W, rgba } from './theme.js';
import { type Ctx, clamp01, drawText, hairline, setFont, wrapLines } from './draw.js';

export interface ChromeState {
  /** Global time across the whole part (seconds). */
  globalT: number;
  /** Part duration for progress bar. */
  total: number;
  /** Scene-local time. */
  t: number;
  /** Scene duration. */
  duration: number;
  partNo: number;
  chapter: string;
  title: string;
  deck?: string;
  sceneIndexLabel: string;
  sceneKind: 'lesson' | 'chapter' | 'cover';
  /** Crossfade alpha for the scene's content layer (0..1). */
  contentAlpha: number;
  /** Caption sentences with scene-local times. */
  captions: { start: number; end: number; text: string }[];
  keyIdea?: string;
  chapterNo?: string;
  /** Show the standard scene header (title/deck). Hidden on chapter/cover cards. */
  showHeader: boolean;
}

/** Deterministic grid pattern cached on an offscreen canvas. */
let gridCanvas: Canvas | null = null;
function getGrid(): Canvas {
  if (!gridCanvas) {
    const c = createCanvas(W, H);
    const g = c.getContext('2d');
    g.strokeStyle = 'rgba(243,240,234,0.028)';
    g.lineWidth = 1;
    for (let x = 0; x <= W; x += 80) {
      g.beginPath();
      g.moveTo(x + 0.5, 0);
      g.lineTo(x + 0.5, H);
      g.stroke();
    }
    for (let y = 0; y <= H; y += 80) {
      g.beginPath();
      g.moveTo(0, y + 0.5);
      g.lineTo(W, y + 0.5);
      g.stroke();
    }
    // dotted intersections every 320px for rhythm
    g.fillStyle = 'rgba(243,240,234,0.10)';
    for (let x = 0; x <= W; x += 320) {
      for (let y = 0; y <= H; y += 320) {
        g.beginPath();
        g.arc(x, y, 1.6, 0, Math.PI * 2);
        g.fill();
      }
    }
    gridCanvas = c;
  }
  return gridCanvas;
}

/**
 * The whole backdrop (base fill + grid + ambient glows + ghost chapter type +
 * vignette) moves imperceptibly slowly, so it is composited into an offscreen
 * canvas at most ~4 times per second and then blitted as a single image.
 * That turns ~20 ms of gradients and large text rasterization per frame into
 * one ~12 ms blit, while keeping the ambient motion (revealed every 0.25 s).
 */
const BG_REFRESH_INTERVAL = 0.25;
let bgCanvas: Canvas | null = null;
let bgVignette: Canvas | null = null;
let bgGrid: Canvas | null = null;
let bgGlow: Canvas | null = null;
let bgLastKey = '';
let bgLastT = -1e9;

const GLOW_SCALE = 0.25;

function getBgVignette(): Canvas {
  if (!bgVignette) {
    const c = createCanvas(W, H);
    const g = c.getContext('2d');
    const vig = g.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05);
    vig.addColorStop(0, 'rgba(5,7,10,0)');
    vig.addColorStop(1, 'rgba(5,7,10,0.42)');
    g.fillStyle = vig;
    g.fillRect(0, 0, W, H);
    bgVignette = c;
  }
  return bgVignette;
}

function paintBackdrop(bg: Ctx, chr: ChromeState): void {
  // Base
  bg.fillStyle = COLOR.bg;
  bg.fillRect(0, 0, W, H);
  // Grid
  bg.save();
  bg.globalAlpha = 0.9;
  bg.drawImage(getGrid(), 0, 0);
  bg.restore();

  // Ambient glows at quarter resolution, upscaled
  if (!bgGlow) bgGlow = createCanvas(Math.round(W * GLOW_SCALE), Math.round(H * GLOW_SCALE));
  const gw = Math.round(W * GLOW_SCALE);
  const gh = Math.round(H * GLOW_SCALE);
  const g = bgGlow.getContext('2d');
  g.clearRect(0, 0, gw, gh);
  g.save();
  g.scale(GLOW_SCALE, GLOW_SCALE);
  const breathe = 0.5 + 0.5 * Math.sin((chr.globalT / 11) * Math.PI * 2 - Math.PI / 2);
  const radius = 560 + breathe * 70;
  const cx = 1640 + Math.sin(chr.globalT / 17) * 22;
  const cy = 120 + Math.cos(chr.globalT / 19) * 16;
  const glow = g.createRadialGradient(cx, cy, 0, cx, cy, radius);
  glow.addColorStop(0, rgba(COLOR.amber, 0.135 + breathe * 0.035));
  glow.addColorStop(0.55, rgba(COLOR.amber, 0.04));
  glow.addColorStop(1, rgba(COLOR.amber, 0));
  g.fillStyle = glow;
  g.fillRect(0, 0, W, H);
  const radius2 = 620;
  const gx = 140 + Math.sin(chr.globalT / 23) * 26;
  const gy = 980 + Math.cos(chr.globalT / 21) * 14;
  const glow2 = g.createRadialGradient(gx, gy, 0, gx, gy, radius2);
  glow2.addColorStop(0, rgba(COLOR.ice, 0.085));
  glow2.addColorStop(0.6, rgba(COLOR.ice, 0.025));
  glow2.addColorStop(1, rgba(COLOR.ice, 0));
  g.fillStyle = glow2;
  g.fillRect(0, 0, W, H);
  g.restore();
  bg.save();
  bg.imageSmoothingEnabled = true;
  bg.drawImage(bgGlow, 0, 0, W, H);
  bg.restore();

  // Ghost chapter number / label (slow drift)
  if (chr.chapterNo) {
    bg.save();
    bg.globalAlpha = 0.05;
    const drift = Math.sin(chr.globalT / 13) * 10;
    setFont(bg, FONT.displayBlack, 620, -10);
    bg.fillStyle = COLOR.text;
    bg.textAlign = 'right';
    bg.textBaseline = 'alphabetic';
    bg.fillText(chr.chapterNo, W - 40 + drift, H - 40);
    bg.restore();
  } else {
    bg.save();
    bg.globalAlpha = 0.022;
    setFont(bg, FONT.displayBlack, 220, -4);
    bg.fillStyle = COLOR.text;
    bg.textAlign = 'left';
    bg.textBaseline = 'top';
    const drift = Math.sin(chr.globalT / 15) * 12;
    const label = (chr.chapter || '').toUpperCase().replace('PART ', 'P');
    bg.fillText(label, 1180 + drift, 640);
    bg.restore();
  }

  // Vignette on top
  bg.drawImage(getBgVignette(), 0, 0);
}

export function drawBackground(ctx: Ctx, chr: ChromeState): void {
  if (!bgCanvas) bgCanvas = createCanvas(W, H);
  const key = `${chr.chapterNo ?? ''}|${chr.chapter}`;
  if (key !== bgLastKey || chr.globalT - bgLastT >= BG_REFRESH_INTERVAL || chr.globalT < bgLastT) {
    paintBackdrop(bgCanvas.getContext('2d') as unknown as Ctx, chr);
    bgLastKey = key;
    bgLastT = chr.globalT;
  }
  ctx.drawImage(bgCanvas, 0, 0);
}

/** Brand row + chapter tag at top-left; part tag top-right. */
export function drawTopBar(ctx: Ctx, chr: ChromeState, intro: number): void {
  const alpha = 0.85 * intro;
  ctx.save();
  ctx.globalAlpha = alpha;

  // Brand mark: small amber square with notch + wordmark
  const bx = LAYOUT.margin;
  const by = 52;
  ctx.fillStyle = COLOR.amber;
  ctx.beginPath();
  ctx.roundRect(bx, by, 16, 16, 4);
  ctx.fill();
  ctx.fillStyle = COLOR.bg;
  ctx.fillRect(bx + 5, by + 5, 6, 6);

  setFont(ctx, FONT.monoSemi, 19, 3);
  ctx.fillStyle = COLOR.muted;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('SYSTEM DESIGN PRIMER', bx + 30, by + 9);

  // Part tag top-right
  setFont(ctx, FONT.monoSemi, 19, 2.5);
  ctx.fillStyle = COLOR.muted;
  ctx.textAlign = 'right';
  ctx.fillText(`PART ${String(chr.partNo).padStart(2, '0')} / 14`, W - LAYOUT.margin, by + 9);
  ctx.restore();

  // Amber accent hairline at top edge (grows in on scene start)
  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = COLOR.amber;
  ctx.fillRect(0, 0, W * clamp01(chr.globalT / 1.4), 4);
  ctx.restore();
}

/** Lesson scene header: chapter tag, title, deck and hairline. */
export function drawHeader(ctx: Ctx, chr: ChromeState): void {
  if (!chr.showHeader) return;
  const a = chr.contentAlpha;
  if (a <= 0.001) return;
  const x = LAYOUT.margin;

  ctx.save();
  ctx.globalAlpha = a;

  // Chapter eyebrow with amber rule
  setFont(ctx, FONT.monoSemi, 21, 3.2);
  ctx.fillStyle = COLOR.amber;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(chr.chapter.toUpperCase(), x + 26, 138);
  hairline(ctx, x, 130, x + 18, 130, COLOR.amber, 3);

  // Title (up to 2 lines)
  setFont(ctx, FONT.display, LAYOUT.titleSize, -1.6);
  ctx.fillStyle = COLOR.text;
  const titleLines = wrapLines(ctx, chr.title, FONT.display, LAYOUT.titleSize, W - LAYOUT.margin * 2, -1.6).slice(0, 2);
  let ty = 212;
  for (const line of titleLines) {
    ctx.fillText(line, x, ty);
    ty += Math.round(LAYOUT.titleSize * 1.06);
  }

  // Deck line
  if (chr.deck) {
    const deckY = titleLines.length > 1 ? 292 : 262;
    setFont(ctx, FONT.body, 30, 0);
    ctx.fillStyle = COLOR.muted;
    ctx.fillText(chr.deck, x, deckY);
  }

  // Hairline separating header from stage
  hairline(ctx, LAYOUT.margin, 300, W - LAYOUT.margin, 300, COLOR.border, 2, 0.9);
  ctx.restore();
}

/** Key-idea pull line pinned above the caption band. */
export function drawKeyIdea(ctx: Ctx, chr: ChromeState): void {
  if (!chr.keyIdea) return;
  const y = 884;
  const x = LAYOUT.margin;
  ctx.save();
  ctx.globalAlpha = chr.contentAlpha * 0.95;
  // Amber tick + italic serif line
  ctx.fillStyle = COLOR.amber;
  ctx.fillRect(x, y - 24, 4, 34);
  setFont(ctx, FONT.serifItalic, 30, 0);
  ctx.fillStyle = COLOR.amberHi;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(chr.keyIdea, x + 20, y + 2, W - LAYOUT.margin * 2 - 20);
  ctx.restore();
}

/** Caption band: active sentence in cream, the next sentence dimmed below. */
export function drawCaptions(ctx: Ctx, chr: ChromeState): void {
  const bandTop = 900;
  const bandH = 112;
  ctx.save();
  // translucent deep band
  ctx.fillStyle = 'rgba(9,12,17,0.82)';
  ctx.fillRect(0, bandTop, W, bandH);
  hairline(ctx, 0, bandTop, W, bandTop, COLOR.border, 1.5, 0.8);

  // Find active sentence
  let activeIdx = -1;
  for (let i = 0; i < chr.captions.length; i++) {
    const c = chr.captions[i]!;
    if (chr.t >= c.start && chr.t < c.end) { activeIdx = i; break; }
  }
  if (activeIdx < 0) {
    // Between sentences: keep the last finished one visible, dimmed
    for (let i = chr.captions.length - 1; i >= 0; i--) {
      if (chr.t >= chr.captions[i]!.end) { activeIdx = i; break; }
    }
  }
  if (activeIdx < 0) {
    ctx.restore();
    return;
  }
  const active = chr.captions[activeIdx]!;
  const age = chr.t - active.start;
  const fadeIn = clamp01(age / 0.16);
  const isDone = chr.t >= active.end;
  const dim = isDone ? 0.72 : 1;
  const prev = activeIdx > 0 ? chr.captions[activeIdx - 1]! : null;
  const next = activeIdx < chr.captions.length - 1 ? chr.captions[activeIdx + 1]! : null;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // Active line (split into at most two lines around 1500 px, centered)
  setFont(ctx, FONT.bodyMed, LAYOUT.captionSize, 0);
  const maxW = 1560;
  const lines = wrapLines(ctx, active.text, FONT.bodyMed, LAYOUT.captionSize, maxW).slice(0, 2);
  const lineH = 42;
  const blockH = lines.length * lineH;
  const startY = bandTop + bandH / 2 - blockH / 2 + lineH / 2;
  ctx.globalAlpha = fadeIn * dim;
  ctx.fillStyle = COLOR.text;
  lines.forEach((line, i) => {
    ctx.fillText(line, W / 2, startY + i * lineH);
  });
  ctx.globalAlpha = 1;

  // If the active sentence fits one line, show the neighbor sentences dimmed above/below
  // inside the band for continuity — but only when there's room.
  if (lines.length === 1) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, bandTop + 2, W, bandH - 4);
    ctx.clip();
    setFont(ctx, FONT.body, 24, 0);
    ctx.fillStyle = COLOR.dim;
    ctx.globalAlpha = 0.55;
    if (next && next.text.length < 96) {
      ctx.fillText(next.text, W / 2, startY + 30);
    }
    if (prev && prev.text.length < 96) {
      ctx.fillText(prev.text, W / 2, startY - 30);
    }
    ctx.restore();
  }

  // Amber progress hairline across the top of the band for the active sentence
  if (!isDone) {
    const p = clamp01((chr.t - active.start) / Math.max(0.01, active.end - active.start));
    const totalW = Math.min(maxW, W - 240);
    ctx.fillStyle = 'rgba(245,165,36,0.25)';
    ctx.fillRect(W / 2 - totalW / 2, bandTop - 2, totalW, 3);
    ctx.fillStyle = COLOR.amber;
    ctx.fillRect(W / 2 - totalW / 2, bandTop - 2, totalW * p, 3);
  }
  ctx.restore();
}

/** Bottom chrome: scene counter, series label, total runtime, and progress bar. */
export function drawFooter(ctx: Ctx, chr: ChromeState): void {
  const y = 1046;
  ctx.save();
  setFont(ctx, FONT.monoMed, 18, 2);
  ctx.fillStyle = COLOR.dim;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(chr.sceneIndexLabel.toUpperCase(), LAYOUT.margin, y);

  ctx.textAlign = 'center';
  ctx.fillText('THE SYSTEM DESIGN PRIMER · MASTERCLASS', W / 2, y);

  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  ctx.textAlign = 'right';
  ctx.fillText(`${fmt(chr.globalT)} / ${fmt(chr.total)}`, W - LAYOUT.margin, y);
  ctx.restore();

  // Progress bar at the very bottom
  ctx.fillStyle = 'rgba(243,240,234,0.10)';
  ctx.fillRect(0, H - 8, W, 8);
  const p = clamp01(chr.globalT / Math.max(1, chr.total));
  ctx.fillStyle = COLOR.amber;
  ctx.fillRect(0, H - 8, W * p, 8);
  // scene tick marks along the bar
  ctx.fillStyle = 'rgba(9,12,17,0.9)';
  // (ticks omitted for cleanliness)
}

/** Dim the whole frame slightly during a crossfade; returns alpha for content. */
export function drawFrameVignette(ctx: Ctx): void {
  ctx.save();
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.52, W / 2, H / 2, H * 1.02);
  v.addColorStop(0, 'rgba(5,7,10,0)');
  v.addColorStop(1, 'rgba(5,7,10,0.30)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

/** Draw the deck line helper used by both header and chapter cards. */
export function drawDeck(ctx: Ctx, text: string, x: number, y: number, maxWidth = 1400, size = 32, alpha = 1): void {
  drawText(ctx, text, x, y, { font: FONT.body, size, color: COLOR.muted, maxWidth, lineHeight: Math.round(size * 1.35), alpha });
}
