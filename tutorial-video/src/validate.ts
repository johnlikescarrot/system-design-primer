#!/usr/bin/env -S npx tsx
/**
 * Content + artifact validator for the tutorial film.
 *   tsx src/validate.ts                validate scenes and (if present) dist/tutorial.mp4
 *   tsx src/validate.ts --json         print the summary as JSON
 * Exit code 1 on any failure.
 */
import { spawnSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SECTIONS } from './sections';
import { MIN_HOLD, CPS, pace, sceneDuration } from './schedule';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const REPO = path.resolve(ROOT, '..');

const failures: string[] = [];
const warnings: string[] = [];

/* ---------- 1. structural checks ---------- */
const allCaptions: string[] = [];
const sceneIds = new Set<string>();
let total = 0;
let sceneCount = 0;
const sectionStats: { id: string; section: string; scenes: number; seconds: number }[] = [];

for (const sec of SECTIONS) {
  let secDur = 0;
  for (const sc of sec.scenes) {
    if (sceneIds.has(sc.id)) failures.push(`duplicate scene id: ${sc.id}`);
    sceneIds.add(sc.id);
    if (!sc.title || !sc.title.trim()) failures.push(`scene ${sc.id} has no title`);
    if (typeof sc.draw !== 'function') failures.push(`scene ${sc.id} has no draw()`);
    const dur = sceneDuration(sc);
    const authored = sc.captions ?? [];
    const paced = pace(sc.captions, sc.duration ?? 6);
    const caps = paced.caps;
    if (dur < 4) failures.push(`scene ${sc.id} too short (${dur}s)`);
    if (dur > 55) warnings.push(`scene ${sc.id} long (${dur}s)`);
    if (!caps.length) warnings.push(`scene ${sc.id} has no captions`);
    for (let i = 0; i < caps.length; i++) {
      const c = authored[i];
      const eff = caps[i];
      if (!c.text.trim()) failures.push(`scene ${sc.id} empty caption at ${c.t}`);
      if (c.t < 0) failures.push(`scene ${sc.id} caption at ${c.t}s has negative start`);
      if (i > 0 && c.t < authored[i - 1].t) failures.push(`scene ${sc.id} authored captions out of order at ${c.t}s`);
      if (c.text.length > 320) warnings.push(`scene ${sc.id} caption very long (${c.text.length} chars)`);
      // effective hold must be readable: >= len/CPS (or MIN_HOLD for short lines)
      const end = i + 1 < caps.length ? caps[i + 1].t : dur - 0.4;
      const shown = end - eff.t;
      const need = Math.max(MIN_HOLD, c.text.length / CPS) - 0.05;
      if (shown < need) {
        failures.push(
          `scene ${sc.id} caption at ${eff.t.toFixed(1)}s shown ${shown.toFixed(1)}s < ${need.toFixed(1)}s required: "${c.text.slice(0, 50)}…"`
        );
      }
      allCaptions.push(c.text);
    }
    secDur += dur;
    sceneCount++;
  }
  total += secDur;
  sectionStats.push({ id: sec.id, section: sec.section, scenes: sec.scenes.length, seconds: Math.round(secDur) });
}

/* ---------- 2. coverage checks: every Primer topic named in the README index ---------- */
const coverage: [string, string[]][] = [
  ['performance vs scalability', ['performance', 'scalab']],
  ['latency vs throughput', ['latency', 'throughput']],
  ['CAP theorem', ['cap theorem']],
  ['consistency patterns', ['weak consistency', 'eventual']],
  ['availability patterns', ['fail-over', 'active-passive', 'active-active']],
  ['availability in numbers', ['nines', 'in parallel', 'in sequence']],
  ['DNS', ['domain name system', 'ns record', 'cname']],
  ['CDN', ['push cdn', 'pull cdn']],
  ['load balancer', ['layer 4', 'layer 7', 'round robin']],
  ['reverse proxy', ['reverse proxy']],
  ['application layer', ['microservice', 'service discovery']],
  ['RDBMS / ACID', ['atomicity', 'isolation', 'durability']],
  ['master-slave replication', ['master–slave']],
  ['master-master replication', ['master–master']],
  ['federation', ['federation']],
  ['sharding', ['sharding']],
  ['denormalization', ['denormalization']],
  ['SQL tuning', ['sql tuning', 'index']],
  ['key-value store', ['key-value']],
  ['document store', ['document']],
  ['wide column store', ['wide column']],
  ['graph database', ['graph database']],
  ['SQL or NoSQL', ['sql or nosql']],
  ['client caching', ['client']],
  ['CDN caching', ['cdn']],
  ['web server caching', ['varnish', 'web server']],
  ['database caching', ['database']],
  ['application caching', ['redis', 'memcached']],
  ['cache-aside', ['cache-aside']],
  ['write-through', ['write-through']],
  ['write-behind', ['write-behind']],
  ['refresh-ahead', ['refresh-ahead']],
  ['message queues', ['message queue']],
  ['task queues', ['task queue', 'celery']],
  ['back pressure', ['back pressure']],
  ['HTTP', ['http']],
  ['TCP', ['tcp']],
  ['UDP', ['udp']],
  ['RPC', ['rpc']],
  ['REST', ['rest']],
  ['security', ['encrypt in transit', 'parameterized', 'least privilege']],
  ['powers of two', ['powers of two']],
  ['latency numbers', ['latency numbers', 'latency ladder', 'nine orders of magnitude']],
  ['Pastebin', ['pastebin']],
  ['Twitter timeline & search', ['fanout']],
  ['web crawler', ['crawler']],
  ['Mint.com', ['mint']],
  ['social graph', ['social graph', 'shortest path']],
  ['key-value cache', ['key-value cache']],
  ['Amazon sales rank', ['sales rank']],
  ['scaling on AWS', ['scaling_aws', 'scaling to millions', 'route 53', 'ec2']],
  ['real-world architectures', ['real-world architectures']],
  ['company engineering blogs', ['engineering blog']],
  ['object-oriented design', ['object-oriented design']],
  ['powers of two (estimation tables)', ['powers of two']],
  ['back-of-the-envelope (estimation)', ['back-of-the-envelope']],
  ['scale from a single box', ['single ec2 box', 'users+++++']],
  ['core components deep dives (8 cases)', ['fanout on write', 'short link', 'master–slave replication']],
];

const haystack = allCaptions.join('\n').toLowerCase();
// Also search scene/section titles (many topics are shown as titles, not captions)
const titles = SECTIONS.flatMap((s) => s.scenes.map((sc) => `${sc.title} ${sc.section} ${sc.kicker}`))
  .join('\n')
  .toLowerCase();
const fullText = haystack + '\n' + titles;
const missing: string[] = [];
for (const [name, keys] of coverage) {
  const ok = keys.some((k) => fullText.includes(k));
  if (!ok) missing.push(name);
}
for (const m of missing) failures.push(`topic not covered in captions/titles: ${m}`);

/* ---------- 2b. subtitle track check (written by src/srt.ts) ---------- */
const srtPath = path.join(ROOT, 'dist', 'tutorial.srt');
if (fs.existsSync(srtPath)) {
  const srt = fs.readFileSync(srtPath, 'utf8');
  const cues = srt.split(/\n\n+/).filter((b) => b.trim());
  const texts = cues.map((c) => c.split('\n').slice(2).join(' ').trim());
  if (cues.length !== allCaptions.length) {
    failures.push(`tutorial.srt has ${cues.length} cues but the film has ${allCaptions.length} captions`);
  }
  for (let i = 0; i < Math.min(cues.length, allCaptions.length); i++) {
    if (texts[i] !== allCaptions[i]) {
      failures.push(`tutorial.srt cue ${i + 1} text differs from caption ${i + 1}`);
      break;
    }
  }
} else {
  warnings.push('dist/tutorial.srt not generated yet (run npm run srt)');
}

/* ---------- 3. artifact checks ---------- */
const out = path.join(ROOT, 'dist', 'tutorial.mp4');
let artifact: Record<string, unknown> | null = null;
if (fs.existsSync(out)) {
  const size = fs.statSync(out).size;
  const ffmpeg = [
    process.env.FFMPEG,
    path.join(ROOT, 'node_modules', '@ffmpeg-installer', 'linux-x64', 'ffmpeg'),
    'ffmpeg',
  ].find((p): p is string => !!p && (p === 'ffmpeg' || fs.existsSync(p)));
  if (!ffmpeg) {
    warnings.push('ffmpeg not found; skipped artifact probe');
  } else {
    const probe = spawnSync(ffmpeg, ['-hide_banner', '-i', out], { encoding: 'utf8' });
    const txt = (probe.stderr ?? '') + (probe.stdout ?? '');
    const durM = /Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(txt);
    const vidM = /Video:\s*([a-z0-9]+)[^\n]*?(\d{3,5})x(\d{3,5})[^\n]*?([\d.]+)\s*fps/.exec(txt);
    const durSec = durM ? Number(durM[1]) * 3600 + Number(durM[2]) * 60 + Number(durM[3]) : 0;
    artifact = {
      bytes: size,
      mb: Math.round((size / 1048576) * 100) / 100,
      durationSec: Math.round(durSec * 10) / 10,
      codec: vidM?.[1] ?? null,
      width: vidM ? Number(vidM[2]) : null,
      height: vidM ? Number(vidM[3]) : null,
      fps: vidM ? Number(vidM[4]) : null,
    };
    if (Math.abs(durSec - total) > 4) failures.push(`artifact duration ${durSec}s differs from timeline ${total}s by more than 4s`);
    if (vidM && (Number(vidM[2]) !== 1920 || Number(vidM[3]) !== 1080)) failures.push(`artifact not 1920x1080: ${vidM[2]}x${vidM[3]}`);
    if (vidM && vidM[1] !== 'h264') failures.push(`artifact codec not h264: ${vidM[1]}`);
    // full decode check (fast for h264 with -f null)
    const dec = spawnSync(ffmpeg, ['-v', 'error', '-i', out, '-f', 'null', '-'], { encoding: 'utf8' });
    if (dec.status !== 0 || (dec.stderr ?? '').trim().length) {
      failures.push(`artifact failed full decode: ${(dec.stderr ?? '').slice(0, 300)}`);
    }
  }
} else {
  warnings.push('dist/tutorial.mp4 not present yet (run npm run render && npm run concat)');
}

/* ---------- 4. report ---------- */
const summary = {
  ok: failures.length === 0,
  sections: sectionStats,
  scenes: sceneCount,
  runtimeSec: Math.round(total),
  runtime: `${Math.floor(total / 60)}:${String(Math.round(total % 60)).padStart(2, '0')}`,
  captions: allCaptions.length,
  captionWords: allCaptions.join(' ').split(/\s+/).filter(Boolean).length,
  coverage: { checked: coverage.length, missing },
  artifact,
  failures,
  warnings,
};

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(summary, null, 2));
} else {
  console.log(`sections: ${SECTIONS.length}`);
  for (const s of sectionStats) {
    console.log(`  ${s.id}  ${String(Math.floor(s.seconds / 60)).padStart(2, '0')}:${String(s.seconds % 60).padStart(2, '0')}  ${String(s.scenes).padStart(2)} scenes  ${s.section}`);
  }
  console.log(`scenes: ${sceneCount}   runtime: ${summary.runtime} (${summary.runtimeSec}s)`);
  console.log(`captions: ${summary.captions} (${summary.captionWords} words)`);
  console.log(`coverage: ${coverage.length - missing.length}/${coverage.length} Primer topics present`);
  if (missing.length) console.log('  missing:', missing.join(', '));
  if (artifact) console.log('artifact:', JSON.stringify(artifact));
  for (const w of warnings) console.log('warning:', w);
  for (const f of failures) console.log('FAIL:', f);
  console.log(failures.length ? `\n${failures.length} failure(s)` : '\nall checks passed');
}

// write a machine-readable report next to dist when available
try {
  fs.mkdirSync(path.join(ROOT, 'dist'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'dist', 'validation.json'), JSON.stringify(summary, null, 2) + '\n');
} catch {
  /* ignore */
}
if (!summary.ok) process.exit(1);
void REPO;
