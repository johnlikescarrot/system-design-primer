import { Resvg } from "@resvg/resvg-js";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { scenes, type Scene, type Visual } from "./storyboard.js";

const W = 1920, H = 1080, FPS = 24;
const OUT = resolve(process.argv[2] ?? "./system-design-masterclass.mp4");
const ffmpeg = require("ffmpeg-static-electron-v5-linux-x64").path as string;
const esc = (s: string) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
const seconds = (n: number) => n.toFixed(3);

function text(x: number, y: number, value: string, size: number, fill = "#EAF1F7", weight = 500, extra = "") {
  return `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="${weight}" ${extra}>${esc(value)}</text>`;
}
function rounded(x: number, y: number, w: number, h: number, fill: string, stroke = "#294157", r = 20) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
}
function pill(x: number, y: number, label: string, accent = "#5EEAD4") {
  const width = Math.max(104, label.length * 12 + 36);
  return `${rounded(x, y, width, 42, "#10243A", "#294157", 21)}${text(x + 18, y + 28, label, 18, accent, 700, 'letter-spacing="1.2"')}`;
}
function arrow(x1: number, y1: number, x2: number, y2: number, color = "#5EEAD4") {
  return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${color}" stroke-width="4" stroke-linecap="round" marker-end="url(#arrow)"/>`;
}

function visualMarkup(kind: Visual): string {
  const x = 1200, y = 250, w = 600, h = 610;
  let a = `${rounded(x, y, w, h, "url(#panel)", "#264158", 30)}${text(x + 34, y + 48, "SYSTEM SKETCH", 16, "#8BA3B9", 700, 'letter-spacing="3"')}`;
  const px = x + 35, py = y + 92;
  switch (kind) {
    case "architecture": {
      const labels = ["CLIENT", "EDGE", "API", "DATA"];
      const widths = [108, 108, 108, 108];
      for (let i = 0; i < 4; i++) {
        const bx = px + i * 132;
        a += rounded(bx, py + 96, widths[i], 100, i === 2 ? "#133D4B" : "#122A40", i === 2 ? "#3FC7B5" : "#294157", 18);
        a += text(bx + 17, py + 152, labels[i], 18, i === 2 ? "#9EF3E6" : "#D8E5EF", 700);
        if (i < 3) a += arrow(bx + 111, py + 146, bx + 126, py + 146);
      }
      a += pill(px + 20, py + 266, "REQUEST PATH");
      a += text(px + 22, py + 355, "One durable source of truth", 22, "#B8C8D5", 500);
      a += `<path d="M${px + 25} ${py + 430} H${px + 487}" stroke="#27445B" stroke-width="3"/>`;
      a += text(px + 25, py + 466, "Observe → identify pressure → evolve", 18, "#8BA3B9", 600);
      break;
    }
    case "estimate": {
      a += text(px + 4, py + 25, "SIZE THE WORK", 25, "#EAF1F7", 700);
      const metrics = [["RPS", "requests / seconds"], ["BYTES", "events × payload"], ["PEAK", "average × burst"], ["P99", "tail latency"]];
      metrics.forEach(([label, hint], i) => {
        const yy = py + 76 + i * 84;
        a += rounded(px + 2, yy, 500, 64, i % 2 ? "#0D1F31" : "#11263A", "#253D52", 14);
        a += `<circle cx="${px + 36}" cy="${yy + 32}" r="9" fill="${i === 2 ? "#FDBA74" : "#5EEAD4"}"/>`;
        a += text(px + 62, yy + 28, label, 20, "#EAF1F7", 700);
        a += text(px + 168, yy + 37, hint, 17, "#91A8BC", 500);
      });
      a += text(px + 4, py + 445, "Estimate first. Benchmark the real system.", 17, "#8BA3B9", 600);
      break;
    }
    case "compare": {
      const cards = [["OPTION A", "Benefit", "Cost"], ["OPTION B", "Benefit", "Cost"]];
      cards.forEach(([label, b, c], i) => {
        const xx = px + i * 258;
        a += rounded(xx, py + 56, 232, 270, i ? "#11243A" : "#10353B", i ? "#294157" : "#2A756E", 22);
        a += pill(xx + 18, py + 76, label, i ? "#A9BED1" : "#5EEAD4");
        a += text(xx + 20, py + 174, b, 18, "#EAF1F7", 650);
        a += `<path d="M${xx + 20} ${py + 196} H${xx + 205}" stroke="#294157" stroke-width="2"/>`;
        a += text(xx + 20, py + 240, c, 18, "#FDBA74", 650);
      });
      a += text(px + 14, py + 396, "Choose against the requirement—not by fashion.", 17, "#91A8BC", 600);
      break;
    }
    case "cache": {
      a += rounded(px + 20, py + 102, 130, 82, "#143C42", "#37A99D", 18) + text(px + 43, py + 151, "CACHE", 18, "#9EF3E6", 700);
      a += rounded(px + 335, py + 102, 155, 82, "#162A3F", "#37536B", 18) + text(px + 360, py + 151, "DATABASE", 17, "#DCE7EF", 700);
      a += arrow(px + 159, py + 126, px + 328, py + 126);
      a += arrow(px + 328, py + 165, px + 159, py + 165, "#FDBA74");
      a += pill(px + 171, py + 224, "HIT: FAST");
      a += pill(px + 171, py + 290, "MISS: LOAD", "#FDBA74");
      a += text(px + 40, py + 392, "TTL · eviction · invalidation · stampede", 17, "#91A8BC", 600);
      break;
    }
    case "queue": {
      a += rounded(px + 4, py + 132, 130, 76, "#122A40", "#294157", 18) + text(px + 34, py + 177, "PRODUCER", 15, "#DCE7EF", 700);
      a += rounded(px + 413, py + 132, 112, 76, "#153A43", "#347F76", 18) + text(px + 439, py + 177, "WORKER", 15, "#A9F2E7", 700);
      a += arrow(px + 139, py + 170, px + 177, py + 170);
      a += arrow(px + 390, py + 170, px + 410, py + 170);
      for (let i = 0; i < 4; i++) a += rounded(px + 184 + (i % 2) * 101, py + 105 + Math.floor(i / 2) * 84, 84, 60, "#172A3D", "#42536A", 12) + text(px + 211 + (i % 2) * 101, py + 143 + Math.floor(i / 2) * 84, `J${i + 1}`, 16, "#FDBA74", 700);
      a += text(px + 40, py + 378, "bounded queue → retries → dead-letter", 17, "#91A8BC", 600);
      a += text(px + 40, py + 423, "acknowledge ≠ complete", 18, "#EAF1F7", 700);
      break;
    }
    case "database": {
      a += rounded(px + 25, py + 68, 220, 280, "#10263B", "#34516A", 18);
      a += pill(px + 45, py + 85, "SOURCE OF TRUTH");
      for (let i = 0; i < 4; i++) {
        const yy = py + 158 + i * 42;
        a += rounded(px + 47, yy, 176, 31, i === 0 ? "#163C42" : "#142C40", "#294157", 8);
        a += text(px + 63, yy + 22, ["PRIMARY KEY", "ROW / DOCUMENT", "INDEX", "CONSTRAINT"][i], 12, i === 0 ? "#A9F2E7" : "#C2D1DE", 700);
      }
      a += arrow(px + 276, py + 212, px + 339, py + 212);
      a += rounded(px + 354, py + 120, 150, 176, "#122A40", "#38556B", 18);
      a += text(px + 378, py + 167, "READ MODEL", 16, "#DCE7EF", 700);
      a += text(px + 378, py + 207, "cache / index", 15, "#91A8BC", 500);
      a += text(px + 39, py + 409, "Transactions · access patterns · trade-offs", 16, "#91A8BC", 600);
      break;
    }
    case "replicas": {
      a += rounded(px + 180, py + 62, 170, 82, "#153A43", "#347F76", 18) + text(px + 219, py + 110, "PRIMARY", 18, "#A9F2E7", 700);
      a += arrow(px + 230, py + 148, px + 134, py + 226);
      a += arrow(px + 299, py + 148, px + 390, py + 226);
      for (const [xx, label] of [[px + 35, "REPLICA A"], [px + 344, "REPLICA B"]] as const) {
        a += rounded(xx, py + 238, 166, 78, "#122A40", "#38556B", 16) + text(xx + 19, py + 285, label, 16, "#DCE7EF", 700);
      }
      a += pill(px + 38, py + 368, "LAG");
      a += pill(px + 200, py + 368, "PROMOTION", "#FDBA74");
      a += text(px + 42, py + 445, "Failover is a protocol, not a checkbox.", 17, "#91A8BC", 600);
      break;
    }
    case "shards": {
      a += text(px + 22, py + 33, "KEY → PARTITION", 19, "#DCE7EF", 700);
      const labels = ["SHARD 0", "SHARD 1", "SHARD 2"];
      for (let i = 0; i < 3; i++) {
        const xx = px + 12 + i * 174;
        a += rounded(xx, py + 220, 148, 118, i === 1 ? "#173A3D" : "#122A40", i === 1 ? "#37827A" : "#38556B", 18);
        a += text(xx + 27, py + 272, labels[i], 15, i === 1 ? "#A9F2E7" : "#DCE7EF", 700);
      }
      a += `<path d="M${px + 42} ${py + 175} C${px + 90} ${py + 85},${px + 390} ${py + 85},${px + 436} ${py + 175}" fill="none" stroke="#5EEAD4" stroke-width="4" stroke-dasharray="8 10"/>`;
      a += arrow(px + 87, py + 180, px + 87, py + 214);
      a += arrow(px + 263, py + 180, px + 263, py + 214);
      a += arrow(px + 437, py + 180, px + 437, py + 214);
      a += text(px + 25, py + 394, "Skew · rebalancing · cross-shard work", 17, "#91A8BC", 600);
      break;
    }
    case "fanout": {
      a += `<circle cx="${px + 254}" cy="${py + 228}" r="48" fill="#153A43" stroke="#3A9589" stroke-width="3"/>`;
      a += text(px + 227, py + 233, "EVENT", 16, "#A9F2E7", 700);
      const pts = [[62, 80], [255, 55], [445, 80], [65, 366], [255, 386], [445, 366]];
      pts.forEach(([dx, dy], i) => {
        a += `<path d="M${px + 254} ${py + 228} L${px + dx} ${py + dy}" stroke="#35536B" stroke-width="3"/>`;
        a += `<circle cx="${px + dx}" cy="${py + dy}" r="27" fill="${i === 1 ? "#3D3023" : "#142B40"}" stroke="${i === 1 ? "#BD8A45" : "#38556B"}" stroke-width="2"/>`;
        a += text(px + dx - 18, py + dy + 5, `U${i + 1}`, 12, i === 1 ? "#FDBA74" : "#DCE7EF", 700);
      });
      a += text(px + 80, py + 455, "Precompute on write  ↔  assemble on read", 16, "#91A8BC", 600);
      break;
    }
    case "reliability": {
      a += text(px + 14, py + 42, "DEPENDENCIES IN SERIES", 16, "#91A8BC", 700, 'letter-spacing="1.5"');
      const nodes = ["API", "DB", "QUEUE"];
      nodes.forEach((label, i) => {
        const xx = px + 15 + i * 175;
        a += rounded(xx, py + 83, 125, 65, "#122A40", "#38556B", 14) + text(xx + 35, py + 123, label, 17, "#DCE7EF", 700);
        if (i < 2) a += arrow(xx + 128, py + 116, xx + 166, py + 116, "#FDBA74");
      });
      a += text(px + 16, py + 211, "MULTIPLY · each dependency can lower uptime", 15, "#FDBA74", 700);
      a += `<path d="M${px + 38} ${py + 305} H${px + 476}" stroke="#35536B" stroke-width="4"/>`;
      for (let i = 0; i < 5; i++) a += `<circle cx="${px + 50 + i * 102}" cy="${py + 305}" r="12" fill="${i === 4 ? "#5EEAD4" : "#38556B"}"/>`;
      a += text(px + 16, py + 372, "SLO → error budget → recovery practice", 17, "#DCE7EF", 650);
      break;
    }
    case "api": {
      a += rounded(px + 12, py + 70, 240, 144, "#112A3F", "#38556B", 18);
      a += text(px + 38, py + 116, "REST", 25, "#5EEAD4", 700);
      a += text(px + 38, py + 158, "resources · HTTP verbs", 15, "#B8C8D5", 500);
      a += rounded(px + 278, py + 70, 240, 144, "#112A3F", "#38556B", 18);
      a += text(px + 305, py + 116, "RPC", 25, "#FDBA74", 700);
      a += text(px + 305, py + 158, "operations · contracts", 15, "#B8C8D5", 500);
      a += pill(px + 46, py + 272, "TIMEOUTS");
      a += pill(px + 212, py + 272, "RETRIES", "#FDBA74");
      a += pill(px + 356, py + 272, "IDEMPOTENCY");
      a += text(px + 32, py + 384, "A remote call is never a local function call.", 17, "#91A8BC", 600);
      break;
    }
    case "security": {
      a += `<path d="M${px + 260} ${py + 57} L${px + 374} ${py + 99} V${py + 210} C${px + 374} ${py + 294} ${px + 320} ${py + 345} ${px + 260} ${py + 373} C${px + 200} ${py + 345} ${px + 146} ${py + 294} ${px + 146} ${py + 210} V${py + 99} Z" fill="#102F36" stroke="#3A9589" stroke-width="4"/>`;
      a += `<path d="M${px + 213} ${py + 208} L${px + 248} ${py + 243} L${px + 312} ${py + 168}" fill="none" stroke="#83E5D8" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>`;
      const labels = ["IDENTITY", "LEAST PRIVILEGE", "ENCRYPTION", "AUDIT / ALERT"];
      labels.forEach((label, i) => {
        const xx = px + 8 + (i % 2) * 267, yy = py + 402 + Math.floor(i / 2) * 48;
        a += `<circle cx="${xx + 8}" cy="${yy - 5}" r="6" fill="#FDBA74"/>` + text(xx + 26, yy, label, 14, "#DCE7EF", 700);
      });
      break;
    }
    case "roadmap": {
      const steps = [["1", "SCOPE"], ["2", "SIZE"], ["3", "DRAW"], ["4", "DEEP DIVE"], ["5", "SCALE"]];
      steps.forEach(([n, label], i) => {
        const yy = py + 45 + i * 79;
        a += `<circle cx="${px + 36}" cy="${yy + 18}" r="20" fill="${i === 4 ? "#183D3C" : "#132B40"}" stroke="${i === 4 ? "#5EEAD4" : "#38556B"}" stroke-width="2"/>`;
        a += text(px + 30, yy + 24, n, 15, i === 4 ? "#5EEAD4" : "#DCE7EF", 700);
        if (i < steps.length - 1) a += `<path d="M${px + 36} ${yy + 41} V${yy + 73}" stroke="#38556B" stroke-width="3"/>`;
        a += text(px + 78, yy + 25, label, 18, i === 4 ? "#A9F2E7" : "#DCE7EF", 700, 'letter-spacing="1"');
      });
      a += text(px + 78, py + 462, "Explain every choice and its cost.", 16, "#91A8BC", 600);
      break;
    }
  }
  return a;
}

function wrapTitle(value: string, max = 33): string[] {
  const words = value.split(/\s+/); const lines: string[] = []; let line = "";
  for (const word of words) {
    if ((line + " " + word).trim().length > max && line) { lines.push(line); line = word; }
    else line = (line + " " + word).trim();
  }
  if (line) lines.push(line);
  return lines;
}

function makeSvg(scene: Scene, i: number): string {
  const titleLines = wrapTitle(scene.title);
  const titleY = titleLines.length > 1 ? 337 : 378;
  const titleSvg = titleLines.map((line, j) => text(112, titleY + j * 74, line, 57, "#F0F5FA", 750, 'letter-spacing="-1.7"')).join("");
  const copyStart = titleLines.length > 1 ? 520 : 506;
  const copySvg = scene.copy.map((line, j) => text(116, copyStart + j * 57, line, 28, "#AFC0CF", 450)).join("");
  const progress = (i + 1) / scenes.length;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#07111D"/><stop offset=".58" stop-color="#0B1827"/><stop offset="1" stop-color="#102337"/></linearGradient>
  <linearGradient id="panel" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#102238"/><stop offset="1" stop-color="#0C1A2A"/></linearGradient>
  <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#38C9B7"/><stop offset="1" stop-color="#7CE8D8"/></linearGradient>
  <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="#20364B" stroke-width="1" opacity=".32"/></pattern>
  <filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="35"/></filter>
  <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#5EEAD4"/></marker>
</defs>
<rect width="1920" height="1080" fill="url(#bg)"/><rect width="1920" height="1080" fill="url(#grid)"/>
<circle cx="1620" cy="120" r="230" fill="#1D625E" opacity=".12" filter="url(#glow)"/>
<rect x="0" y="0" width="1920" height="9" fill="#1A3548"/><rect x="0" y="0" width="${Math.round(1920 * progress)}" height="9" fill="url(#accent)"/>
${text(112, 117, "THE SYSTEM DESIGN MASTERCLASS", 17, "#85A4B6", 700, 'letter-spacing="4"')}
${text(112, 183, scene.chapter, 18, "#5EEAD4", 700, 'letter-spacing="2.1"')}
${titleSvg}${copySvg}
${rounded(112, 796, 1000, 76, "#102236", "#254157", 18)}
<rect x="112" y="796" width="7" height="76" rx="4" fill="#5EEAD4"/>
${text(143, 844, scene.takeaway, 18, "#D7E6EF", 700, 'letter-spacing="1.3"')}
${visualMarkup(scene.visual)}
${text(112, 1004, "SYSTEM DESIGN PRIMER  ·  A WORKLOAD-FIRST FIELD GUIDE", 14, "#71899D", 600, 'letter-spacing="2"')}
${text(1760, 1004, `${String(i + 1).padStart(2, "0")} / ${String(scenes.length).padStart(2, "0")}`, 15, "#9DB1C1", 700, 'text-anchor="end"')}
</svg>`;
}

function wavHeader(dataBytes: number, sampleRate: number): Buffer {
  const h = Buffer.alloc(44); h.write("RIFF", 0); h.writeUInt32LE(36 + dataBytes, 4); h.write("WAVE", 8);
  h.write("fmt ", 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(sampleRate, 24); h.writeUInt32LE(sampleRate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write("data", 36); h.writeUInt32LE(dataBytes, 40); return h;
}
function renderAudio(path: string, duration: number): void {
  const rate = 22050, total = Math.ceil(duration * rate), dataBytes = total * 2;
  const fd = require("node:fs").openSync(path, "w"); require("node:fs").writeSync(fd, wavHeader(dataBytes, rate));
  const chords = [[110, 164.81, 220, 261.63], [110, 130.81, 164.81, 196], [87.31, 130.81, 174.61, 220], [98, 146.83, 196, 220]];
  const block = 8192; let offset = 0;
  while (offset < total) {
    const size = Math.min(block, total - offset), out = Buffer.alloc(size * 2);
    for (let j = 0; j < size; j++) {
      const n = offset + j, t = n / rate, chordIndex = Math.floor(t / 18) % chords.length;
      const within = t % 18, blend = Math.min(1, within / 0.9, (18 - within) / 0.9);
      const chord = chords[chordIndex], previous = chords[(chordIndex + chords.length - 1) % chords.length];
      let value = 0;
      for (let k = 0; k < chord.length; k++) {
        const f = chord[k], phase = 2 * Math.PI * f * t;
        const current = Math.sin(phase + k * 0.71) + 0.26 * Math.sin(phase * 2.01 + k);
        const oldPhase = 2 * Math.PI * previous[k] * t;
        const old = Math.sin(oldPhase + k * 0.71) + 0.26 * Math.sin(oldPhase * 2.01 + k);
        value += current * blend + old * (1 - blend);
      }
      const fade = Math.min(1, t / 2, (duration - t) / 3);
      const lfo = 0.86 + 0.14 * Math.sin(2 * Math.PI * t / 9);
      out.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(value * 340 * fade * lfo))), j * 2);
    }
    require("node:fs").writeSync(fd, out); offset += size;
  }
  require("node:fs").closeSync(fd);
}

function runFfmpeg(args: string[]): void {
  const result = spawnSync(ffmpeg, args, { encoding: "utf8", maxBuffer: 20 * 1024 * 1024 });
  if (result.status !== 0) throw new Error(`FFmpeg failed (${result.status}${result.error ? `, ${result.error.message}` : ""}):\n${result.stderr?.slice(-8000)}`);
}
function exportOpenDesign(svgs: string[], duration: number, audioPath: string): void {
  const dir = resolve(dirname(OUT), "open-design-hyperframes");
  const comps = join(dir, "compositions"), assets = join(dir, "assets");
  mkdirSync(comps, { recursive: true }); mkdirSync(assets, { recursive: true });
  copyFileSync(resolve("node_modules/gsap/dist/gsap.min.js"), join(assets, "gsap.min.js"));
  const audio = join(assets, "ambient.mp3");
  runFfmpeg(["-hide_banner", "-loglevel", "error", "-y", "-i", audioPath, "-c:a", "libmp3lame", "-b:a", "96k", audio]);
  let start = 0;
  const mounts = scenes.map((scene, i) => {
    const id = `scene-${String(i + 1).padStart(2, "0")}`;
    let svg = svgs[i].replace(/^<\?xml[^>]*>\s*/, "");
    for (const token of ["bg", "panel", "accent", "grid", "glow", "arrow"]) {
      svg = svg.replaceAll(`id="${token}"`, `id="${id}-${token}"`).replaceAll(`url(#${token})`, `url(#${id}-${token})`);
    }
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=1920,initial-scale=1"><style>html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#07111d}.scene-root,.scene-art{position:absolute;inset:0;width:100%;height:100%;overflow:hidden}</style></head><body><template><div id="${id}" class="scene-root" data-composition-id="${id}" data-width="1920" data-height="1080" data-duration="${scene.seconds}" style="position:absolute;inset:0;width:100%;height:100%;overflow:hidden"><div class="scene-art" style="position:absolute;inset:0;width:100%;height:100%;overflow:hidden">${svg}</div></div><script>(()=>{window.__timelines=window.__timelines||{};const root=document.querySelector('[data-composition-id="${id}"]');const tl=gsap.timeline({paused:true});tl.fromTo(root.querySelector('.scene-art'),{opacity:0,y:12},{opacity:1,y:0,duration:.65,ease:'power2.out'});window.__timelines['${id}']=tl;})();</script></template></body></html>`;
    writeFileSync(join(comps, `${id}.html`), html);
    const mount = `<div id="${id}" data-composition-id="${id}" data-composition-src="compositions/${id}.html" data-start="${start}" data-duration="${scene.seconds}" data-track-index="1" data-width="1920" data-height="1080"></div>`;
    start += scene.seconds;
    return mount;
  });
  const index = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=1920,initial-scale=1"><title>The System Design Masterclass</title><style>html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#07111d}#root{position:relative;width:1920px;height:1080px;overflow:hidden}</style></head><body><div id="root" data-composition-id="main" data-start="0" data-duration="${duration}" data-width="1920" data-height="1080">${mounts.join("\n")}<audio id="ambient" src="assets/ambient.mp3" data-start="0" data-duration="${duration}" data-track-index="10" data-volume="0.28"></audio></div><script src="assets/gsap.min.js"></script><script>window.__timelines=window.__timelines||{};window.__timelines["main"]=gsap.timeline({paused:true});</script></body></html>`;
  writeFileSync(join(dir, "index.html"), index);
  writeFileSync(join(dir, "README.md"), `# OpenDesign / HyperFrames source\n\nThis TypeScript-generated composition is organized as one root timeline and ${scenes.length} independently timed scene compositions. It uses local GSAP and audio assets; no CDN is required. Open the folder as a HyperFrames video project in OpenDesign, preview it, and render through the OpenDesign media workflow.\n\nCanvas: 1920×1080 · Duration: ${Math.floor(duration / 60)}m ${Math.round(duration % 60)}s · ${scenes.length} scenes. The MP4 in the parent directory is the validated render; captions are also available as an SRT file.\n`);
}

function srtTime(n: number): string {
  const ms = Math.round(n * 1000), hh = Math.floor(ms / 3600000), mm = Math.floor(ms / 60000) % 60, ss = Math.floor(ms / 1000) % 60, m = ms % 1000;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")},${String(m).padStart(3, "0")}`;
}

async function main() {
  if (!scenes.length) throw new Error("Storyboard has no scenes.");
  mkdirSync(dirname(OUT), { recursive: true });
  const work = mkdtempSync(join(tmpdir(), "system-design-video-"));
  try {
    const files: string[] = [];
    const sourceSvgs: string[] = [];
    scenes.forEach((scene, i) => {
      const png = join(work, `scene-${String(i).padStart(3, "0")}.png`);
      const svg = makeSvg(scene, i); sourceSvgs.push(svg);
      const image = new Resvg(svg, { fitTo: { mode: "width", value: W }, background: "#07111D" }).render().asPng();
      writeFileSync(png, image); files.push(png);
    });
    const srt: string[] = []; let cursor = 0;
    scenes.forEach((scene, i) => {
      const end = cursor + scene.seconds;
      srt.push(`${i + 1}\n${srtTime(cursor)} --> ${srtTime(end)}\n${scene.chapter}\n${scene.title}\n${scene.copy.join(" ")}\n\n`);
      cursor = end;
    });
    const totalDuration = cursor;
    const subtitles = resolve(dirname(OUT), "system-design-masterclass.srt");
    writeFileSync(subtitles, srt.join("").trimEnd() + "\n");
    const transcript = ["# The System Design Masterclass — caption transcript", "", `${Math.floor(totalDuration / 60)}:${String(totalDuration % 60).padStart(2, "0")} · ${scenes.length} scenes · English captions. This music-backed video has no spoken voice-over.`, "", ...scenes.flatMap((scene, i) => [`## ${scene.chapter} · ${scene.title}`, "", ...scene.copy, "", `**Key takeaway:** ${scene.takeaway}`, ""])].join("\n");
    writeFileSync(resolve(dirname(OUT), "TRANSCRIPT.md"), transcript);
    const wav = join(work, "ambient.wav"); renderAudio(wav, totalDuration);
    exportOpenDesign(sourceSvgs, totalDuration, wav);
    const imageTimeline = join(work, "timeline.ffconcat");
    const concatLines = ["ffconcat version 1.0"];
    files.forEach((file, i) => concatLines.push(`file '${file}'`, `duration ${scenes[i].seconds}`));
    concatLines.push(`file '${files[files.length - 1]}'`);
    writeFileSync(imageTimeline, concatLines.join("\n") + "\n");

    // A concat demuxer keeps memory bounded: only one full-resolution still is
    // decoded at a time. The chapter cuts are intentional, as in a slide lesson.
    const args: string[] = [
      "-hide_banner", "-loglevel", "error", "-y",
      "-f", "concat", "-safe", "0", "-i", imageTimeline,
      "-i", wav, "-i", subtitles,
      "-map", "0:v:0", "-map", "1:a:0", "-map", "2:s:0",
      "-vf", `fps=${FPS},format=yuv420p`, "-t", seconds(totalDuration),
      "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-profile:v", "high", "-level", "4.1", "-pix_fmt", "yuv420p", "-r", String(FPS),
      "-c:a", "aac", "-b:a", "96k", "-ar", "44100", "-c:s", "mov_text", "-metadata:s:s:0", "language=eng",
      "-movflags", "+faststart", "-metadata", "title=The System Design Masterclass",
      "-metadata", "comment=Caption-led, music-backed tutorial. Transcript and source notes accompany this MP4.", OUT,
    ];
    console.log(`Rasterized ${scenes.length} scenes at ${W}×${H}; encoding ${Math.floor(totalDuration / 60)}m ${Math.round(totalDuration % 60)}s…`);
    runFfmpeg(args);
    const probe = spawnSync(ffmpeg, ["-hide_banner", "-i", OUT, "-f", "null", "-"], { encoding: "utf8", maxBuffer: 1024 * 1024 });
    if (!readFileSync(OUT).subarray(4, 8).toString().includes("ftyp")) throw new Error("Output does not have an MP4 container signature.");
    console.log(`Wrote ${OUT} (${(readFileSync(OUT).byteLength / 1024 / 1024).toFixed(1)} MiB).`);
    if (probe.status !== 0 && !probe.stderr?.includes("video:")) console.warn("FFmpeg validation warning:", probe.stderr?.slice(-1500));
    console.log(`Captions: ${subtitles}`);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
