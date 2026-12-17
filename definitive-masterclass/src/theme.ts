import { GlobalFonts } from '@napi-rs/canvas';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Tone } from './types.js';

const HERE = dirname(fileURLToPath(import.meta.url));
export const FONT_DIR = resolve(HERE, '..', 'assets', 'fonts');

let registered = false;
export function registerFonts(): void {
  if (registered) return;
  GlobalFonts.registerFromPath(resolve(FONT_DIR, 'Inter-400.ttf'), 'Inter');
  GlobalFonts.registerFromPath(resolve(FONT_DIR, 'Inter-600.ttf'), 'Inter SemiBold');
  GlobalFonts.registerFromPath(resolve(FONT_DIR, 'Inter-700.ttf'), 'Inter Bold');
  GlobalFonts.registerFromPath(resolve(FONT_DIR, 'Inter-800.ttf'), 'Inter Black');
  GlobalFonts.registerFromPath(resolve(FONT_DIR, 'JBM-400.ttf'), 'JetBrains Mono');
  GlobalFonts.registerFromPath(resolve(FONT_DIR, 'JBM-700.ttf'), 'JetBrains Mono Bold');
  GlobalFonts.registerFromPath(resolve(FONT_DIR, 'Grotesk-500.ttf'), 'Grotesk Medium');
  GlobalFonts.registerFromPath(resolve(FONT_DIR, 'Grotesk-700.ttf'), 'Grotesk Bold');
  registered = true;
}

export const W = 1920;
export const H = 1080;
export const FPS = 30;

export const TONES: Record<Tone, { base: string; soft: string; deep: string; glow: string }> = {
  blue: { base: '#5aa2ff', soft: '#a9ccff', deep: '#12294d', glow: 'rgba(90,162,255,0.55)' },
  cyan: { base: '#37e0d8', soft: '#a6f6f1', deep: '#0c2f34', glow: 'rgba(55,224,216,0.5)' },
  violet: { base: '#a68bff', soft: '#d3c6ff', deep: '#1d1740', glow: 'rgba(166,139,255,0.5)' },
  amber: { base: '#ffb454', soft: '#ffd9a4', deep: '#3a2409', glow: 'rgba(255,180,84,0.5)' },
  emerald: { base: '#43e08a', soft: '#a9f4c8', deep: '#0c2f20', glow: 'rgba(67,224,138,0.48)' },
  rose: { base: '#ff6f91', soft: '#ffb8c8', deep: '#3a1220', glow: 'rgba(255,111,145,0.48)' },
  slate: { base: '#93a7c4', soft: '#cfdaea', deep: '#161f31', glow: 'rgba(147,167,196,0.4)' },
};

export const INK = {
  bg0: '#04070f',
  bg1: '#070c18',
  panel: 'rgba(13,21,38,0.86)',
  panelHi: 'rgba(23,35,60,0.92)',
  line: 'rgba(120,152,205,0.22)',
  lineHi: 'rgba(140,178,240,0.42)',
  text: '#f2f6ff',
  textSoft: '#c2cfe4',
  textMute: '#8298b8',
  mono: '#9db4d6',
};

export const FONT = {
  display: 'Grotesk Bold, Inter Black, sans-serif',
  displayMid: 'Grotesk Medium, Inter SemiBold, sans-serif',
  body: 'Inter, sans-serif',
  bodySemi: 'Inter SemiBold, sans-serif',
  bodyBold: 'Inter Bold, sans-serif',
  mono: 'JetBrains Mono, monospace',
  monoBold: 'JetBrains Mono Bold, monospace',
};

export function toneOf(t: Tone | undefined): (typeof TONES)[Tone] {
  return TONES[t ?? 'blue'];
}
