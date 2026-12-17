/**
 * Frame chrome — persistent HUD: act label + scene counter, timecode, act
 * progress rail with scene ticks, film progress, and a live soundtrack
 * indicator. All elements animate continuously (progress sweep, glowing play
 * head, dancing EQ).
 */
import { T, W, H, fmtTime, type Ctx } from './theme.js';
import type { MusicLevel } from './background.js';

export interface ChromeState {
  actKicker: string;
  sceneIdx: number;      // 0-based current scene
  sceneTotal: number;
  actProgress: number;   // 0..1 within act
  filmProgress: number;  // 0..1 within whole film
  actTime: number;       // seconds within act
  actDur: number;
  sceneTicks: number[];  // scene boundary positions 0..1 within act
}

export function drawChrome(ctx: Ctx, s: ChromeState, lv: MusicLevel, t: number): void {
  // Top-left: act kicker + scene counter
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.font = `bold 24px ${T.mono}`;
  ctx.fillStyle = T.accent;
  ctx.fillText(s.actKicker, 48, 40);
  ctx.font = `22px ${T.mono}`;
  ctx.fillStyle = T.faint;
  ctx.fillText(`SCENE ${s.sceneIdx + 1}/${s.sceneTotal}`, 48, 72);

  // Top-right: timecode + soundtrack indicator
  const tc = `${fmtTime(s.actTime)} / ${fmtTime(s.actDur)}`;
  ctx.font = `bold 26px ${T.mono}`;
  ctx.fillStyle = T.text;
  ctx.textAlign = 'right';
  ctx.fillText(tc, W - 48, 38);
  // mini EQ (soundtrack live indicator)
  const eqX = W - 48; const eqY = 74;
  for (let i = 0; i < 12; i++) {
    const h = 4 + 16 * (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * (5 + i * 0.7) + i * 1.7)) * (0.35 + lv.pump));
    ctx.fillStyle = `rgba(94,234,212,${0.35 + 0.45 * (h / 20)})`;
    ctx.fillRect(eqX - 12 * 9 + i * 9, eqY + 18 - h, 6, h);
  }
  ctx.font = `20px ${T.mono}`;
  ctx.fillStyle = T.faint;
  ctx.fillText('♪ ORIGINAL SCORE', eqX - 12 * 9 - 14, eqY + 2);
  ctx.textAlign = 'left';

  // Bottom: act progress rail with scene ticks + glowing head
  const ry = H - 56;
  const rx = 48; const rw = W - 96;
  ctx.fillStyle = 'rgba(148,184,255,0.14)';
  ctx.fillRect(rx, ry, rw, 6);
  for (const tick of s.sceneTicks) {
    ctx.fillStyle = 'rgba(148,184,255,0.30)';
    ctx.fillRect(rx + tick * rw - 1, ry - 5, 2, 16);
  }
  const px = rx + s.actProgress * rw;
  const grad = ctx.createLinearGradient(rx, 0, px, 0);
  grad.addColorStop(0, 'rgba(94,234,212,0.55)');
  grad.addColorStop(1, '#5EEAD4');
  ctx.fillStyle = grad;
  ctx.fillRect(rx, ry, Math.max(0, px - rx), 6);
  // glowing play head
  ctx.fillStyle = 'rgba(94,234,212,0.30)';
  ctx.beginPath(); ctx.arc(px, ry + 3, 12 + lv.pump * 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#F0FDFA';
  ctx.beginPath(); ctx.arc(px, ry + 3, 5 + lv.pump * 2, 0, Math.PI * 2); ctx.fill();

  // Film progress hairline (very bottom)
  ctx.fillStyle = 'rgba(251,191,36,0.75)';
  ctx.fillRect(0, H - 8, W * s.filmProgress, 4);

  // Bottom-left: brand
  ctx.font = `20px ${T.mono}`;
  ctx.fillStyle = 'rgba(94,107,140,0.8)';
  ctx.fillText('SYSTEM DESIGN · ULTIMATE MASTERCLASS', 48, H - 44);
}
