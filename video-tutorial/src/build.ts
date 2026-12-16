/**
 * Build orchestrator — TypeScript + OpenDesign → MP4.
 * Renders slides (SVG→PNG via sharp), assembles MP4 via ffmpeg (H.264),
 * writes transcript, chapters, and manifest ordered by file size (largest → smallest).
 *
 * ffmpeg resolution order:
 *   1. $FFMPEG_PATH
 *   2. python imageio_ffmpeg binary (pip install imageio-ffmpeg — pypi, allowed)
 *   3. `ffmpeg` on PATH
 *   4. node_modules/.bin/ffmpeg (ffmpeg-static, if installed)
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync, statSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { SLIDES, TOTAL_DURATION_SEC } from "./script.js";
import { renderAllSlides } from "./render.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const FRAMES = join(ROOT, "output", "frames");
const AUDIO = join(ROOT, "output", "audio");
const OUT_MP4 = join(ROOT, "output", "system-design-primer-masterclass.mp4");
const CONCAT_LIST = join(ROOT, "output", "concat.txt");

function resolveFfmpeg(): string {
  const env = process.env.FFMPEG_PATH;
  if (env && existsSync(env)) return env;
  // python imageio_ffmpeg
  try {
    const out = execFileSync("python3", ["-c", "import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())"], {
      encoding: "utf8",
    }).trim();
    if (out && existsSync(out)) return out;
  } catch { /* fall through */ }
  try {
    const out = execFileSync("which", ["ffmpeg"], { encoding: "utf8" }).trim();
    if (out) return out;
  } catch { /* fall through */ }
  const local = join(ROOT, "node_modules", ".bin", "ffmpeg");
  if (existsSync(local)) return local;
  throw new Error("ffmpeg not found. Install: pip install --break-system-packages imageio-ffmpeg  (or set FFMPEG_PATH)");
}

function fmtTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

async function main(): Promise<void> {
  const slidesOnly = process.argv.includes("--slides-only");
  console.log(`Slides: ${SLIDES.length}, total duration: ${TOTAL_DURATION_SEC}s (${fmtTime(TOTAL_DURATION_SEC)})`);
  mkdirSync(join(ROOT, "output"), { recursive: true });

  const framePaths = await renderAllSlides(FRAMES);

  // concat list with per-slide durations
  let concat = "";
  SLIDES.forEach((s, i) => {
    concat += `file '${framePaths[i]}'\nduration ${s.durationSec}\n`;
  });
  // repeat last frame (concat demuxer quirk)
  concat += `file '${framePaths[framePaths.length - 1]}'\n`;
  writeFileSync(CONCAT_LIST, concat);
  console.log(`concat list → ${CONCAT_LIST}`);

  // transcript + chapters
  let transcript = `# System Design Primer — Masterclass\n\nFull transcript (${SLIDES.length} slides, ~${fmtTime(TOTAL_DURATION_SEC)}).\n\n`;
  let chapters = `# Chapters\n\n`;
  let t = 0;
  SLIDES.forEach((s, i) => {
    transcript += `## ${String(i + 1).padStart(2, "0")} — ${s.title} [${fmtTime(t)}]\n\n${s.narration}\n\n**Takeaway:** ${s.takeaway}\n\n`;
    chapters += `- [${fmtTime(t)}] ${String(i + 1).padStart(2, "0")} — ${s.title}\n`;
    t += s.durationSec;
  });
  writeFileSync(join(ROOT, "output", "transcript.md"), transcript);
  writeFileSync(join(ROOT, "output", "chapters.md"), chapters);
  console.log("transcript + chapters written");

  if (slidesOnly) {
    console.log("--slides-only: skipping MP4 encode");
    return;
  }

  const ffmpeg = resolveFfmpeg();
  console.log(`ffmpeg: ${ffmpeg}`);

  // Check for voiceover to mix (output/audio/voiceover.mp3 or narration.mp3)
  const voiceoverCandidates = ["voiceover.mp3", "narration.mp3", "voiceover.wav", "narration.wav"];
  const voiceover = voiceoverCandidates.map((f) => join(AUDIO, f)).find((p) => existsSync(p));

  const tmpSilent = join(ROOT, "output", "silent-master.mp4");
  const argsSilent = [
    "-y",
    "-f", "concat", "-safe", "0", "-i", CONCAT_LIST,
    "-vf", "scale=1280:720:flags=lanczos,fps=30,format=yuv420p",
    "-c:v", "libx264", "-preset", "medium", "-crf", "26",
    "-movflags", "+faststart",
    tmpSilent,
  ];
  console.log("encoding silent video…");
  execFileSync(ffmpeg, argsSilent, { stdio: "inherit" });

  if (voiceover) {
    console.log(`mixing voiceover: ${voiceover}`);
    const argsMix = [
      "-y",
      "-i", tmpSilent,
      "-i", voiceover,
      "-c:v", "copy",
      "-c:a", "aac", "-b:a", "128k",
      "-shortest",
      "-movflags", "+faststart",
      OUT_MP4,
    ];
    execFileSync(ffmpeg, argsMix, { stdio: "inherit" });
  } else {
    // copy silent → final (ensure faststart already set)
    execFileSync(ffmpeg, ["-y", "-i", tmpSilent, "-c", "copy", "-movflags", "+faststart", OUT_MP4], { stdio: "inherit" });
    console.log("no voiceover found — final MP4 is silent (subtitles burned in). Add output/audio/voiceover.mp3 to mix narration.");
  }

  // manifest ordered by file size largest → smallest
  const files = readdirSync(join(ROOT, "output"))
    .filter((f) => f.endsWith(".mp4"))
    .map((f) => {
      const p = join(ROOT, "output", f);
      const sizeMb = statSync(p).size / (1024 * 1024);
      return { file: f, sizeMb: Math.round(sizeMb * 100) / 100, sizeBytes: statSync(p).size };
    })
    .sort((a, b) => b.sizeMb - a.sizeMb);
  const manifest = {
    generatedAt: new Date().toISOString(),
    slides: SLIDES.length,
    totalDurationSec: TOTAL_DURATION_SEC,
    videos: files,
    note: "Ordered largest → smallest by size (MB).",
  };
  writeFileSync(join(ROOT, "output", "manifest.json"), JSON.stringify(manifest, null, 2));
  console.log("manifest:", JSON.stringify(manifest, null, 2));
  console.log(`DONE → ${OUT_MP4}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
