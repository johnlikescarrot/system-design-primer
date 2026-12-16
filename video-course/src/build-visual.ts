/**
 * Build CLI: compiles a chapter module into a HyperFrames project.
 *
 *   node --experimental-strip-types src/build.ts ch01
 *
 * Output: compositions/<id>/ { index.html, hyperframes.json, meta.json,
 *                              gsap.min.js, fonts/*.woff2 }
 */

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { renderChapter } from "./render-visual.ts";
import type { Chapter } from "./types.ts";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const vendor = join(root, "vendor");

const id = process.argv[2];
if (!id) {
  console.error("usage: build.ts <chapter-id>   e.g. ch01");
  process.exit(1);
}

const mod = await import(join(here, "chapters", `${id}.ts`)) as { chapter: Chapter };
const ch = mod.chapter;

const { html, total } = renderChapter(ch);
const out = join(root, "compositions", ch.id);
mkdirSync(join(out, "fonts"), { recursive: true });

writeFileSync(join(out, "index.html"), html);
writeFileSync(
  join(out, "hyperframes.json"),
  JSON.stringify(
    {
      $schema: "https://hyperframes.heygen.com/schema/hyperframes.json",
      paths: { blocks: ".", components: ".", assets: "." },
      media: { autoProxy: true },
    },
    null,
    2
  )
);
writeFileSync(
  join(out, "meta.json"),
  JSON.stringify({ id: ch.id, name: `system-design-primer-${ch.id}-${ch.slug}` }, null, 2)
);

cpSync(join(vendor, "gsap.min.js"), join(out, "gsap.min.js"));
for (const f of ["inter-400.woff2", "inter-600.woff2", "inter-700.woff2", "inter-800.woff2", "jbm-400.woff2", "jbm-700.woff2"]) {
  cpSync(join(vendor, "fonts", f), join(out, "fonts", f));
}

const sceneCount = ch.scenes.length;
console.log(`built ${ch.id} (${ch.slug}): ${sceneCount} scenes, ${total}s -> ${out}`);
if (!existsSync(join(out, "index.html"))) process.exit(1);
