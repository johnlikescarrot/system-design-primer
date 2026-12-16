/**
 * Design system for the System Design Masterclass.
 *
 * Follows OpenDesign's (nexu-io/open-design) Visual Identity Gate and
 * house-style rules: one declared palette, one accent family, serif + sans +
 * mono register switching, no stock AI-default fonts (Inter, Roboto, Poppins
 * are intentionally avoided), tinted neutrals and 60px+ display type.
 *
 * Full rationale is in design/DESIGN.md.
 */
import { GlobalFonts } from '@napi-rs/canvas';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const FONTS = path.join(ROOT, 'node_modules/@expo-google-fonts');

const faces: [string, string][] = [
  ['Fraunces600', 'fraunces/600SemiBold/Fraunces_600SemiBold.ttf'],
  ['Fraunces700', 'fraunces/700Bold/Fraunces_700Bold.ttf'],
  ['Fraunces900', 'fraunces/900Black/Fraunces_900Black.ttf'],
  ['Fraunces400i', 'fraunces/400Regular_Italic/Fraunces_400Regular_Italic.ttf'],
  ['Fraunces600i', 'fraunces/600SemiBold_Italic/Fraunces_600SemiBold_Italic.ttf'],
  ['SG400', 'space-grotesk/400Regular/SpaceGrotesk_400Regular.ttf'],
  ['SG500', 'space-grotesk/500Medium/SpaceGrotesk_500Medium.ttf'],
  ['SG600', 'space-grotesk/600SemiBold/SpaceGrotesk_600SemiBold.ttf'],
  ['SG700', 'space-grotesk/700Bold/SpaceGrotesk_700Bold.ttf'],
  ['Mono400', 'jetbrains-mono/400Regular/JetBrainsMono_400Regular.ttf'],
  ['Mono500', 'jetbrains-mono/500Medium/JetBrainsMono_500Medium.ttf'],
  ['Mono600', 'jetbrains-mono/600SemiBold/JetBrainsMono_600SemiBold.ttf'],
  ['Mono700', 'jetbrains-mono/700Bold/JetBrainsMono_700Bold.ttf'],
];

let registered = false;
export function registerFonts(): void {
  if (registered) return;
  for (const [name, rel] of faces) {
    const ok = GlobalFonts.registerFromPath(path.join(FONTS, rel), name);
    if (!ok) throw new Error(`Failed to register font ${rel}`);
  }
  registered = true;
}

export const FONT = {
  display: 'Fraunces700',
  displayBlack: 'Fraunces900',
  displaySemi: 'Fraunces600',
  displayItalic: 'Fraunces600i',
  serifItalic: 'Fraunces400i',
  body: 'SG400',
  bodyMed: 'SG500',
  bodySemi: 'SG600',
  bodyBold: 'SG700',
  mono: 'Mono400',
  monoMed: 'Mono500',
  monoSemi: 'Mono600',
  monoBold: 'Mono700',
} as const;

export const W = 1920;
export const H = 1080;
export const FPS = 30;

export const COLOR = {
  bg: '#0E1116',
  bgDeep: '#090C11',
  panel: '#151A22',
  panelHi: '#1B222D',
  border: '#2B3442',
  borderHi: '#3A4658',
  text: '#F3F0EA',
  muted: '#A7B1BF',
  dim: '#75808F',
  amber: '#F5A524',
  amberHi: '#FFC65C',
  ice: '#8FB8FF',
  mint: '#5EE0B5',
  rose: '#F47C7C',
  violet: '#B79CFF',
  codeBg: '#080B10',
  codeText: '#DDE4EE',
  codeComment: '#6B7787',
} as const;

export const TONE: Record<string, { main: string; soft: string; contrast: string }> = {
  amber: { main: COLOR.amber, soft: 'rgba(245,165,36,0.13)', contrast: '#1A1206' },
  ice: { main: COLOR.ice, soft: 'rgba(143,184,255,0.13)', contrast: '#0A1220' },
  mint: { main: COLOR.mint, soft: 'rgba(94,224,181,0.12)', contrast: '#06170F' },
  rose: { main: COLOR.rose, soft: 'rgba(244,124,124,0.12)', contrast: '#1F0A0A' },
  violet: { main: COLOR.violet, soft: 'rgba(183,156,255,0.12)', contrast: '#120C22' },
  neutral: { main: COLOR.muted, soft: 'rgba(167,177,191,0.10)', contrast: '#0E1116' },
};

/** Layout constants shared by scene chrome and visual components. */
export const LAYOUT = {
  margin: 96,
  contentTop: 322,
  contentBottom: 842,
  captionTop: 900,
  captionHeight: 96,
  barY: H - 10,
  titleSize: 72,
  captionSize: 33,
} as const;

export function rgba(hex: string, alpha: number): string {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export function tone(name?: string): { main: string; soft: string; contrast: string } {
  return TONE[name ?? 'amber'] ?? TONE.amber!;
}
