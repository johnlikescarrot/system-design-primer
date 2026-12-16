import { createCanvas, GlobalFonts, loadImage } from "@napi-rs/canvas";
import {
  readFileSync,
  writeFileSync,
  globSync,
  existsSync,
  mkdirSync,
} from "node:fs";
import { marked } from "marked";
import { execFileSync } from "node:child_process";
GlobalFonts.registerFromPath("short-stack-regular.ttf", "Stack");
const canvas = createCanvas(1280, 720),
  c = canvas.getContext("2d"),
  navy = "#262D70",
  paper = "#FFFCF3",
  gold = "#F4C443";
const read = (p: string) => readFileSync(p, "utf8");
const dir = ".frames";
mkdirSync(dir, { recursive: true });
let chapter = "",
  title = "",
  lines: string[] = [],
  time = 0,
  n = 0,
  list = "",
  index = "",
  meta = ";FFMETADATA1\n",
  start = 0;
function text(s: string, x: number, y: number, size: number, color = navy) {
  c.fillStyle = color;
  c.font = `${size}px Stack`;
  c.fillText(s, x, y, Math.min(1130, 1220 - x));
}
function slide(image?: Awaited<ReturnType<typeof loadImage>>) {
  if (!lines.length && !image) return;
  c.fillStyle = navy;
  c.fillRect(0, 0, 1280, 720);
  c.fillStyle = paper;
  c.fillRect(40, 105, 1200, 540);
  text("SYSTEM DESIGN    /    " + chapter.toUpperCase(), 62, 66, 25, gold);
  text(title, 75, 177, 42);
  c.fillStyle = gold;
  c.fillRect(76, 200, 145, 7);
  lines.forEach((s, i) => text(s, 76, 257 + i * 44, 28));
  if (image) {
    let k = Math.min(1120 / image.width, 408 / image.height);
    c.drawImage(
      image,
      640 - (image.width * k) / 2,
      221,
      image.width * k,
      image.height * k,
    );
  }
  text(
    "SYSTEM DESIGN PRIMER    /    DONNE MARTIN    +    CONTRIBUTORS     •     CC BY 4.0",
    60,
    692,
    17,
    paper,
  );
  text(String(++n).padStart(3, "0"), 1140, 694, 24, gold);
  const seconds = image
    ? 18
    : Math.max(6, Math.ceil(lines.join(" ").split(/\s+/).length / 2.6) + 2);
  writeFileSync(`${dir}/${n}.png`, canvas.toBuffer("image/png"));
  list += `file '${n}.png'\nduration ${seconds}\n`;
  time += seconds;
  lines = [];
}
function section(name: string) {
  slide();
  if (chapter)
    meta += `[CHAPTER]\nTIMEBASE=1/1\nSTART=${start}\nEND=${time}\ntitle=${chapter}\n`;
  start = time;
  chapter = title = name;
  if (name)
    index +=
      new Date(time * 1000).toISOString().slice(11, 19) + "  " + name + "\n";
}
function add(s: string) {
  c.font = "28px Stack";
  let line = "";
  for (const w of s.trim().split(/\s+/)) {
    if (c.measureText(line + " " + w).width > 1110 && line) {
      lines.push(line);
      line = "";
      if (lines.length === 9) slide();
    }
    line += (line ? " " : "") + w;
  }
  if (line) lines.push(line);
  if (lines.length >= 8) slide();
}
function lesson(t: string, ...body: string[]) {
  slide();
  title = t;
  body.forEach(add);
  slide();
}
section("The interview playbook");
lesson(
  "How to design a large-scale system",
  "Start with a promise. A ticket buyer can refresh a seat map that is a few seconds old, but two buyers must never own the same seat.",
  "Which operation needs coordination? Pause before moving on. Throughout this course, sketch your answer before reading each design.",
);
lesson(
  "45 minutes at the whiteboard",
  "00–05   Agree on users, exclusions and correctness rules.",
  "05–10   Estimate peaks and retention. Pick a latency target.",
  "10–20   Write one API and trace a request to durable storage.",
  "20–35   Stress the hottest key. Compare two designs.",
  "35–45   Walk through failure, recovery, cost and trade-offs.",
);
lesson(
  "Size the read path",
  "10 million buyers × 12 lookups per day = 120 million reads. Divide by 86,400 seconds: about 1,390 reads/s.",
  "At 20× peak and 4 KB per response, plan for 28,000 reads/s and 112 MB/s before overhead. A 95% cache hit rate still leaves 1,400 origin reads/s. What if every cache is cold?",
);
lesson(
  "Protect the write path",
  "POST /holds takes a seat ID and an idempotency key. In one transaction, claim the seat only if free and persist the result under a unique request key. Return a conflict if another buyer won.",
  "A timeout is not a rejection. Retry with the same key. Confirm payment only against a valid hold; reconcile late charges and refund if necessary.",
);
lesson(
  "Test the promise",
  "Race two buyers, kill the worker after commit, then replay both requests. Expect one owner and stable responses.",
  "Track duplicate sales separately from latency and error rate. A fast service that sells a seat twice has failed. Apply this test to every case that follows.",
);
const clean = (s: string) =>
  s
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>|[*`]|https?:\/\/\S+/g, "")
    .replace(/&gt;/g, ">")
    .replace(/&lt;/g, "<")
    .replace(/&amp;/g, "&")
    .trim();
async function study(md: string, root = false) {
  let skip = false;
  for (const token of marked.lexer(md) as any[]) {
    if (token.type === "heading") {
      slide();
      const h = clean(token.text);
      skip = /source|further reading|additional talking points/i.test(h);
      if (root && token.depth === 2) section(h);
      title = h;
      continue;
    }
    if (skip || token.type === "space") continue;
    for (const m of token.raw.matchAll(/(?:imgur.com\/|images\/)([\w.-]+)/g)) {
      let path = "../images/" + m[1];
      if (existsSync(path)) {
        slide();
        slide(await loadImage(path));
      }
    }
    for (let s of token.raw.split("\n")) {
      s = clean(s.replace(/^\s*>\s?/, "").replace(/^(\s*)\* /, "$1• "));
      if (s.length > 1 && !/^[-| :]+$/.test(s)) add(s);
    }
  }
  slide();
}
const src = read("../README.md");
await study(
  src.slice(src.indexOf("\n## Performance vs"), src.indexOf("\n## Appendix")),
  true,
);
for (const p of globSync("../solutions/system_design/*/README.md").sort()) {
  const md = read(p);
  section(clean(md.split("\n")[0].replace(/^# /, "")));
  await study(md.split("## Additional talking points")[0]);
  lesson(
    "Whiteboard check",
    "Erase one component. Which user-visible promise breaks first? Name the metric that would tell you.",
    "Now multiply peak traffic by ten. Defend one change and explain why the other components can stay as they are.",
  );
}
section("Object design drills");
for (const [name, hint] of Object.entries({
  "Call center":
    "Route to the lowest qualified available tier. Make assignment atomic so concurrent calls cannot reserve the same agent.",
  "Deck of cards":
    "Separate deck operations from scoring. Test that a shuffle preserves the multiset and dealing exhausts the deck.",
  "Hash map":
    "Use buckets to resolve collisions. Insert two unequal keys with the same hash, delete one and verify the other survives.",
  "LRU cache":
    "Map keys to doubly linked nodes. Move hits to the front. At capacity, unlink the tail and delete its map entry. Trace A, B, A, C at capacity two: B leaves.",
  "Online chat":
    "Separate membership from delivery. Check membership on send and deduplicate retries by conversation and message ID.",
  "Parking lot":
    "Separate vehicle fit from allocation. Reserve adjacent spaces together for a bus or release all of them.",
}))
  lesson(
    name,
    "Sketch the public methods, then identify who owns each state transition.",
    hint,
  );
section("Final mock interview");
lesson(
  "Design a live poll",
  "One million viewers vote in ten seconds. Each account gets one vote. Results may lag by five seconds. Pause and draw both paths.",
);
lesson(
  "Compare your answer",
  "100,000 votes/s on average during the burst. Partition by voter, not just poll. Enforce uniqueness on (poll, voter) and publish committed changes through an outbox.",
  "Deduplicate events before updating partial counts. Merge summaries for reads. Monitor oldest pending event and reconcile totals against accepted votes.",
);
lesson(
  "Continue practicing",
  "Adapted and abridged from System Design Primer by Donne Martin and contributors. Historical estimates are exercises, not current benchmarks.",
  "github.com/johnlikescarrot/system-design-primer",
  "Creative Commons Attribution 4.0 • creativecommons.org/licenses/by/4.0/",
);
section("");
writeFileSync("chapters.txt", index);
writeFileSync(dir + "/list", list + `file '${n}.png'\n`);
writeFileSync(dir + "/meta", meta);
console.log(n, time);
execFileSync(
  process.env.FFMPEG || "ffmpeg",
  `-loglevel error -y -f concat -i .frames/list -i .frames/meta -map_chapters 1 -r 1 -c:v libx264 -threads 4 -preset veryfast -crf 22 -pix_fmt yuv420p -movflags +faststart course.mp4`.split(
    " ",
  ),
  { stdio: "inherit" },
);
