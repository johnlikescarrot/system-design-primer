import { copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { assetsDir, nodeModules } from './paths.js';

await mkdir(assetsDir, { recursive: true });
const files = [
  ['gsap/dist/gsap.min.js', 'gsap.min.js'],
  ['@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2', 'space-grotesk.woff2'],
  ['@fontsource-variable/inter/files/inter-latin-wght-normal.woff2', 'inter.woff2'],
  ['@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2', 'ibm-plex-mono.woff2'],
];
for (const [source, destination] of files) await copyFile(path.join(nodeModules, source), path.join(assetsDir, destination));
console.log(`Copied ${files.length} offline HyperFrames/typography assets.`);
