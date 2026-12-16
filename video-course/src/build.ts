import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { lintHyperframeHtml } from '@hyperframes/core/lint';
import { modules, scenes, sceneModule } from './course/index.js';
import { sceneHtml } from './design.js';
import { assetsDir, compositionsDir, templatesDir, workDir } from './paths.js';
import './sources.js';

await mkdir(compositionsDir, { recursive: true });
await mkdir(templatesDir, { recursive: true });
await mkdir(assetsDir, { recursive: true });
await mkdir(path.join(compositionsDir, 'assets'), { recursive: true });
for (const name of ['gsap.min.js', 'space-grotesk.woff2', 'inter.woff2', 'ibm-plex-mono.woff2']) await copyFile(path.join(assetsDir, name), path.join(compositionsDir, 'assets', name));
let errors = 0;
for (const [index, scene] of scenes.entries()) {
  const module = sceneModule.get(scene.id)!;
  const html = sceneHtml(scene, module, index, scenes.length);
  const template = sceneHtml(scene, module, index, scenes.length, 'assets', true);
  await writeFile(path.join(compositionsDir, `${scene.id}.html`), html);
  await writeFile(path.join(templatesDir, `${scene.id}.html`), template);
  const lint = await lintHyperframeHtml(html, { filePath: path.join(compositionsDir, `${scene.id}.html`), host: 'cli' });
  if (lint.errorCount) { errors += lint.errorCount; console.error(scene.id, lint.findings.filter(f => f.severity === 'error')); }
}
let total = 0;
let timings: Array<{ id: string; duration: number }> = [];
try { timings = JSON.parse(await readFile(path.join(workDir, 'timings.json'), 'utf8')); } catch {}
const timing = new Map(timings.map(value => [value.id, value.duration]));
const clips = scenes.map((scene, index) => {
  const duration = timing.get(scene.id) ?? 48;
  const start = total; total += duration;
  return `  <div id="mount-${scene.id}" data-composition-id="${scene.id}" data-composition-src="templates/${scene.id}.html" data-start="${start.toFixed(3)}" data-duration="${duration.toFixed(3)}" data-track-index="${index}" data-width="1920" data-height="1080"></div>`;
}).join('\n');
const index = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=1920,height=1080"><title>System Design / Field Manual</title><script src="assets/gsap.min.js"></script><style>html,body{margin:0;width:1920px;height:1080px;overflow:hidden;background:#0b1220}</style></head><body><div id="root" data-composition-id="main" data-start="0" data-duration="${total.toFixed(3)}" data-width="1920" data-height="1080">\n${clips}\n</div><script>window.__timelines=window.__timelines||{};window.__timelines.main=gsap.timeline({paused:true});</script></body></html>`;
await writeFile(path.join(workDir, 'index.html'), index);
await writeFile(path.join(workDir, 'hyperframes.json'), JSON.stringify({ $schema: 'https://hyperframes.heygen.com/schema/hyperframes.json', registry: 'https://raw.githubusercontent.com/heygen-com/hyperframes/main/registry', paths: { blocks: 'templates', components: 'templates/components', assets: 'assets' }, media: { autoProxy: true } }, null, 2));
await writeFile(path.join(workDir, 'meta.json'), JSON.stringify({ id: 'system-design-field-manual', name: 'System Design / Field Manual', createdAt: '2026-12-16T00:00:00.000Z', modules: modules.length, scenes: scenes.length }, null, 2));
await writeFile(path.join(workDir, 'manifest.json'), JSON.stringify({ modules, scenes: scenes.map((scene, index) => ({ ...scene, module: sceneModule.get(scene.id)!.id, index, duration: timing.get(scene.id) ?? 48 })) }, null, 2));
if (errors) process.exit(1);
console.log(`Built ${scenes.length} TypeScript-authored OpenDesign/HyperFrames scenes and a ${total.toFixed(1)}s project timeline; no lint errors.`);
