/**
 * Generates the Definitive Edition's adapted curriculum (Parts 01-12)
 * from the OpenDesign course in `../../opendesign-video/src/content/`.
 *
 * Why generation instead of hand-copying: the OpenDesign scenes already
 * carry the Primer's complete on-screen curriculum. This script
 *   1. derives a concise spoken `say` narration per scene (the spoken
 *      gist — on-screen text remains the detailed reference while the
 *      voice walks through it, so picture and voice never fight),
 *   2. splits each original part into two halves (each half becomes one
 *      rendered MP4 part, sized to stay well under Git's 100 MB file
 *      limit at CRF 18), inserting a generated chapter scene at the
 *      head of every second half,
 *   3. writes standalone `src/content/partNN.ts` files.
 *
 * Re-running this script regenerates the same files deterministically.
 * The generated files are the committed source of truth afterwards —
 * edit them, not this script's output, if a line needs hand-polishing.
 *
 * Provenance: Primer-derived content is CC BY 4.0 (Donne Martin and
 * contributors); the OpenDesign course it adapts lives in this same
 * repository at `../opendesign-video/`.
 */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

type AnyScene = Record<string, any>;

function tidy(s: string): string {
  return s.replace(/\s+/g, ' ').replace(/\.\./g, '.').replace(/ \./g, '.').replace(/,(?=\s*\.)/g, '').trim();
}

function sentences(parts: Array<string | undefined>): string {
  const bits = parts.filter((b): b is string => !!b && b.trim().length > 0).map((b) => {
    const t = b.replace(/\n/g, ' ').trim();
    return /[.!?]$/.test(t) ? t : `${t}.`;
  });
  return tidy(bits.join(' '));
}

/** Concise spoken gist per scene kind (see header). */
export function deriveSay(scene: AnyScene): string {
  switch (scene.kind) {
    case 'chapter':
      return sentences([`Part ${scene.part}: ${scene.title}`, ...(scene.contents as string[])]);
    case 'quote':
      return sentences([scene.text, scene.attrib]);
    case 'bullets': {
      const texts = (scene.bullets as any[]).map((b) => b.text);
      const lastSub = scene.bullets[scene.bullets.length - 1]?.sub as string | undefined;
      const body = sentences([scene.title, ...texts]);
      const words = body.split(/\s+/).length;
      return lastSub && words < 58 ? tidy(`${body} ${/\.?$/.test(lastSub) ? lastSub : lastSub + '.'}`) : body;
    }
    case 'flow':
      return sentences([scene.title, `The steps are`, ...(scene.steps as string[]), scene.caption]);
    case 'compare':
      return sentences([
        scene.title,
        `${scene.left.head}: ${(scene.left.items as string[]).join('. ')}`,
        `${scene.right.head}: ${(scene.right.items as string[]).join('. ')}`,
        scene.caption,
      ]);
    case 'diagram':
      return sentences([
        scene.title,
        ...(scene.nodes as any[]).map((n) => String(n.label).replace(/\n/g, ' ')),
        scene.caption,
      ]);
    case 'code':
      return sentences([
        scene.title,
        scene.caption ?? 'The code is on screen.',
        'Follow the highlighted line as it sweeps through the code',
      ]);
    case 'stats':
      return sentences([
        scene.title,
        ...(scene.stats as any[]).map((s) => `${s.value}: ${s.label}`),
        scene.caption,
      ]);
    case 'table':
      return sentences([
        scene.title,
        scene.caption,
        ...(scene.rows as string[][]).map((r) => r.join(', ')),
      ]);
    case 'timeline':
      return sentences([
        scene.title,
        ...(scene.items as any[]).map((i) => `${i.when}: ${i.what}`),
      ]);
    default:
      return sentences([(scene.title as string) ?? 'Scene', scene.caption]);
  }
}

function sceneTitle(scene: AnyScene): string {
  return (scene.title as string) ?? (scene.text as string) ?? scene.kind;
}

async function main(): Promise<void> {
  const contentDir = resolve(import.meta.dirname, 'content');
  let nextId = 1;
  const index: string[] = [];

  for (let srcPart = 1; srcPart <= 6; srcPart++) {
    const srcPath = resolve(import.meta.dirname, '..', '..', 'opendesign-video', 'src', 'content', `part0${srcPart}.ts`);
    const mod = await import(`file://${srcPath}`);
    const orig = mod[`part0${srcPart}`];
    const scenes: AnyScene[] = orig.scenes.map((s: AnyScene) => ({ ...s, say: deriveSay(s) }));

    const splitAt = Math.ceil(scenes.length / 2);
    const halves = [
      { suffix: 'a', label: '', list: scenes.slice(0, splitAt) },
      {
        suffix: 'b', label: ' (continued)',
        list: [
          {
            kind: 'chapter',
            part: `${String(srcPart).padStart(2, '0')}B`,
            title: `${orig.name} — continued`,
            contents: scenes.slice(splitAt, splitAt + 6).map(sceneTitle),
            dur: 9,
          },
          ...scenes.slice(splitAt),
        ],
      },
    ];

    for (const half of halves) {
      const id = nextId++;
      const halfScenes = half.list.map((s: AnyScene) => (s.say ? s : { ...s, say: deriveSay(s) }));
      const part = {
        id,
        slug: `${orig.slug}-${half.suffix}`,
        name: `${orig.name}${half.label}`,
        filename: `part-${String(id).padStart(2, '0')}-${orig.slug}-${half.suffix}.mp4`,
        scenes: halfScenes,
      };
      const varName = `part${String(id).padStart(2, '0')}`;
      const header = [
        `import type { Part } from '../types.js';`,
        ``,
        `/**`,
        ` * Definitive Edition Part ${String(id).padStart(2, '0')} — ${part.name}.`,
        ` * Generated by src/adapt-content.ts from`,
        ` * ../opendesign-video/src/content/part0${srcPart}.ts (OpenDesign course,`,
        ` * CC BY 4.0 Primer source) with per-scene narration \`say\` derived from`,
        ` * the on-screen text, split to a <100 MB renderable half. Edit freely;`,
        ` * regenerating with adapt-content.ts would overwrite hand edits.`,
        ` */`,
        `export const ${varName}: Part = ${JSON.stringify(part, null, 2)};`,
        ``,
      ].join('\n');
      writeFileSync(resolve(contentDir, `${varName}.ts`), header);
      index.push(`  { id: ${id}, file: 'content/${varName}.ts', scenes: ${halfScenes.length} }`);
      console.log(`wrote content/${varName}.ts — ${part.name} (${halfScenes.length} scenes, ${halfScenes.reduce((n: number, s: AnyScene) => n + s.say.split(/\s+/).length, 0)} narration words)`);
    }
  }
  console.log(`\n${nextId - 1} adapted parts generated. Wire them into curriculum.ts PARTS in id order.`);
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.dirname, 'adapt-content.ts')) {
  await main();
}
