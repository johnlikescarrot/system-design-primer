/**
 * Scene composition: turns a Scene + timing into a deterministic frame.
 *
 * Layer order (bottom → top):
 *   1. Background (canvas, grid, breathing glows, ghost chapter type, vignette)
 *   2. Content layer (header + visual + key idea), crossfaded per scene
 *   3. Chrome (top brand bar, captions, footer, progress bar)
 *   4. Transition wash between scenes
 */
import { COLOR, FONT, H, LAYOUT, W, rgba, tone } from './theme.js';
import { type Ctx, clamp01, drawText, hairline, panel, prog, setFont, wrapLines } from './draw.js';
import {
  type ChromeState,
  drawBackground,
  drawCaptions,
  drawFooter,
  drawHeader,
  drawKeyIdea,
  drawTopBar,
} from './chrome.js';
import { type Reveal, drawVisual } from './visuals.js';
import type { Scene, SentenceTiming } from '../content/types.js';

export const LEAD_IN = 0.45;
export const TAIL_HOLD = 1.0;
export const SCENE_FADE = 0.45;

export interface SceneRenderInput {
  scene: Scene;
  sceneIndex: number;
  sceneCount: number;
  partNo: number;
  partTotal: number;
  /** Global start time of this scene. */
  start: number;
  duration: number;
  /** Sentence timings in scene-local seconds. */
  sentences: SentenceTiming[];
  /** True for static preview (no animation, full content). */
  preview?: boolean;
}

/** Draw a chapter-card scene (big chapter number + title + deck). */
function drawChapterCard(ctx: Ctx, input: SceneRenderInput, t: number, alpha: number): void {
  const { scene } = input;
  const x = LAYOUT.margin + 24;
  ctx.save();
  ctx.globalAlpha = alpha;

  // Big chapter number
  const num = scene.chapterNo ?? '00';
  const p1 = prog(t, 0.12, 0.8, 'expo.out');
  setFont(ctx, FONT.displayBlack, 300, -8);
  ctx.fillStyle = COLOR.amber;
  ctx.globalAlpha = alpha * clamp01(p1);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(num, x - 10, 420 + (1 - p1) * 40);

  // Eyebrow
  const p2 = prog(t, 0.32, 0.6, 'power3.out');
  ctx.globalAlpha = alpha * clamp01(p2);
  setFont(ctx, FONT.monoSemi, 23, 3.4);
  ctx.fillStyle = COLOR.muted;
  ctx.fillText(`CHAPTER ${num}`, x + 4, 486);

  // Title
  const p3 = prog(t, 0.46, 0.72, 'power3.out');
  ctx.globalAlpha = alpha * clamp01(p3);
  setFont(ctx, FONT.display, 92, -2.2);
  ctx.fillStyle = COLOR.text;
  const titleLines = wrapLines(ctx, scene.title, FONT.display, 92, 1480, -2.2).slice(0, 2);
  let ty = 592 + (1 - p3) * 34;
  for (const line of titleLines) {
    ctx.fillText(line, x, ty);
    ty += 100;
  }

  // Deck
  if (scene.deck) {
    const p4 = prog(t, 0.7, 0.65, 'power3.out');
    ctx.globalAlpha = alpha * clamp01(p4);
    setFont(ctx, FONT.body, 32, 0);
    ctx.fillStyle = COLOR.muted;
    const deckLines = wrapLines(ctx, scene.deck, FONT.body, 32, 1360).slice(0, 2);
    deckLines.forEach((line, i) => ctx.fillText(line, x + 4, ty + 18 + i * 42));
  }

  // Amber rule at left of eyebrow
  const p5 = prog(t, 0.2, 0.6, 'power2.out');
  ctx.globalAlpha = alpha * clamp01(p5);
  ctx.fillStyle = COLOR.amber;
  ctx.fillRect(x - 42, 506, 6, 300 * clamp01(p5 + 0.2));

  ctx.restore();
}

/** Draw the cover scene. */
function drawCover(ctx: Ctx, input: SceneRenderInput, t: number, alpha: number): void {
  const { scene } = input;
  ctx.save();
  ctx.globalAlpha = alpha;
  const cx = W / 2;

  // Eyebrow chips
  const p0 = prog(t, 0.15, 0.6, 'power2.out');
  ctx.globalAlpha = alpha * clamp01(p0);
  setFont(ctx, FONT.monoSemi, 25, 5);
  ctx.fillStyle = COLOR.amber;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText((scene.chapter ?? '').toUpperCase(), cx, 300);

  // Title — split on '|' for two-tone lines
  const parts = scene.title.split('|');
  const p1 = prog(t, 0.3, 0.9, 'expo.out');
  ctx.globalAlpha = alpha * clamp01(p1);
  setFont(ctx, FONT.displayBlack, 148, -4);
  ctx.fillStyle = COLOR.text;
  const y1 = 470 + (1 - p1) * 42;
  ctx.fillText(parts[0]!.trim(), cx, y1);
  if (parts[1]) {
    setFont(ctx, FONT.displayItalic, 148, -3);
    ctx.fillStyle = COLOR.amberHi;
    ctx.fillText(parts[1]!.trim(), cx, y1 + 158);
  }

  // Deck
  if (scene.deck) {
    const p2 = prog(t, 0.66, 0.8, 'power3.out');
    ctx.globalAlpha = alpha * clamp01(p2);
    setFont(ctx, FONT.body, 38, 0);
    ctx.fillStyle = COLOR.muted;
    const lines = wrapLines(ctx, scene.deck, FONT.body, 38, 1320);
    lines.slice(0, 2).forEach((line, i) => ctx.fillText(line, cx, 730 + i * 50));
  }

  // Bottom rule + meta
  const p3 = prog(t, 0.9, 0.7, 'power2.out');
  ctx.globalAlpha = alpha * clamp01(p3);
  hairline(ctx, cx - 360 * clamp01(p3), 816, cx + 360 * clamp01(p3), 816, rgba(COLOR.amber, 0.75), 2.5);
  setFont(ctx, FONT.monoSemi, 23, 3.2);
  ctx.fillStyle = COLOR.muted;
  ctx.fillText('THE COMPLETE FIELD GUIDE · 14 PARTS · NARRATED', cx, 862);
  ctx.restore();
}

export function renderSceneAt(ctx: Ctx, input: SceneRenderInput, t: number, globalT: number, partDuration: number): void {
  const { scene, sentences, duration, start, sceneIndex, sceneCount } = input;
  const preview = !!input.preview;
  const kind = scene.kind ?? 'lesson';

  // --- 1. Background -------------------------------------------------------
  const chapterNo = kind === 'chapter' ? scene.chapterNo : undefined;
  drawBackground(ctx, {
    globalT,
    total: partDuration,
    t,
    duration,
    partNo: input.partNo,
    chapter: scene.chapter,
    title: scene.title,
    sceneIndexLabel: '',
    sceneKind: kind,
    contentAlpha: 1,
    captions: [],
    chapterNo,
    showHeader: kind === 'lesson',
  });

  // --- 2. Content layer (crossfade in/out) ---------------------------------
  const fadeIn = preview ? 1 : prog(t, 0, SCENE_FADE, 'power1.out');
  const fadeOut = preview ? 1 : 1 - prog(t, duration - SCENE_FADE, SCENE_FADE, 'power1.in');
  const contentAlpha = clamp01(Math.min(fadeIn, fadeOut));

  const marks = sentences.map((s) => s.start);
  const reveal: Reveal = { marks, t0: LEAD_IN, end: duration, preview };

  const chrome: ChromeState = {
    globalT,
    total: partDuration,
    t,
    duration,
    partNo: input.partNo,
    chapter: scene.chapter,
    title: scene.title,
    deck: scene.deck,
    sceneIndexLabel: `${pad2(sceneIndex + 1)} / ${pad2(sceneCount)} · PART ${pad2(input.partNo)}`,
    sceneKind: kind,
    contentAlpha,
    captions: sentences.map((s) => ({ start: s.start, end: s.end, text: s.text })),
    keyIdea: scene.keyIdea,
    chapterNo,
    showHeader: kind === 'lesson',
  };

  if (kind === 'cover') {
    drawCover(ctx, input, preview ? 999 : t, contentAlpha);
  } else if (kind === 'chapter') {
    drawChapterCard(ctx, input, preview ? 999 : t, contentAlpha);
  } else {
    // Header + visual inside the crossfaded layer
    ctx.save();
    ctx.globalAlpha = 1;
    drawHeader(ctx, { ...chrome, contentAlpha });
    if (scene.visual) {
      ctx.save();
      ctx.globalAlpha = contentAlpha;
      drawVisual(ctx, scene.visual, preview ? 999 : t, reveal);
      ctx.restore();
    }
    drawKeyIdea(ctx, chrome);
    ctx.restore();
  }

  // --- 3. Chrome -----------------------------------------------------------
  drawTopBar(ctx, chrome, preview ? 1 : prog(t, 0.05, 0.7, 'power2.out'));
  if (!preview) {
    drawCaptions(ctx, chrome);
  } else if (sentences[0]) {
    // Static preview shows the first caption for layout inspection
    drawCaptions(ctx, { ...chrome, t: sentences[0].start + 0.5 });
  }
  drawFooter(ctx, {
    ...chrome,
    globalT: preview ? globalT : globalT,
    t: preview ? Math.min(duration - 0.1, 1) : t,
  });

  // --- 4. Transition wash --------------------------------------------------
  if (!preview) {
    if (t < SCENE_FADE * 0.5) {
      const a = 1 - t / (SCENE_FADE * 0.5);
      ctx.fillStyle = `rgba(9,12,17,${0.5 * clamp01(a)})`;
      ctx.fillRect(0, 0, W, H);
    }
    const outStart = duration - SCENE_FADE * 0.5;
    if (t > outStart) {
      const a = (t - outStart) / (SCENE_FADE * 0.5);
      ctx.fillStyle = `rgba(9,12,17,${0.5 * clamp01(a)})`;
      ctx.fillRect(0, 0, W, H);
    }
  }
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/** Build a static "hero frame" preview at a given scene-local time. */
export function previewScene(ctx: Ctx, input: SceneRenderInput, atT: number, partDuration = 600): void {
  renderSceneAt(ctx, { ...input, preview: true }, atT, input.start + atT, partDuration);
}
