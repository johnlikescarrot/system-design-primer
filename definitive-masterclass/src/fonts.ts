/**
 * Converts the OFL woff2 sources shipped by @fontsource into TTFs that Skia can
 * register. Run with `npm run fonts` after `npm install`.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { decompress } from 'wawoff2';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const JOBS: [string, string][] = [
  ['@fontsource/inter/files/inter-latin-400-normal.woff2', 'Inter-400.ttf'],
  ['@fontsource/inter/files/inter-latin-600-normal.woff2', 'Inter-600.ttf'],
  ['@fontsource/inter/files/inter-latin-700-normal.woff2', 'Inter-700.ttf'],
  ['@fontsource/inter/files/inter-latin-800-normal.woff2', 'Inter-800.ttf'],
  ['@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2', 'JBM-400.ttf'],
  ['@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2', 'JBM-700.ttf'],
  ['@fontsource/space-grotesk/files/space-grotesk-latin-500-normal.woff2', 'Grotesk-500.ttf'],
  ['@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff2', 'Grotesk-700.ttf'],
];

mkdirSync(resolve(ROOT, 'assets/fonts'), { recursive: true });
for (const [src, out] of JOBS) {
  const ttf = await decompress(readFileSync(resolve(ROOT, 'node_modules', src)));
  writeFileSync(resolve(ROOT, 'assets/fonts', out), ttf);
  console.log(`${out.padEnd(16)} ${ttf.length.toLocaleString()} bytes`);
}
