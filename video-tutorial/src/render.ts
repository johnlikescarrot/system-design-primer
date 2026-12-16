/**
 * Slide renderer — TypeScript SVG → PNG via sharp (OpenDesign HyperFrames pattern:
 * HTML/SVG is source of truth, rendered deterministically to frames).
 */
import sharp from "sharp";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { SLIDES, type Slide, type DiagramKind } from "./script.js";

export const W = 1920;
export const H = 1080;

const C = {
  bg: "#0B0F19",
  panel: "#131A2A",
  border: "#2A3550",
  text: "#F2F5FF",
  muted: "#9AA7C7",
  amber: "#FFB300",
  blue: "#7DA4FF",
  teal: "#2DD4BF",
  red: "#FF6B6B",
};

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function wrap(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? cur + " " + w : w;
    if (next.length <= maxChars) cur = next;
    else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function box(x: number, y: number, w: number, h: number, label: string, sub = "", stroke = C.blue, fill = C.panel): string {
  const labelLines = wrap(label, Math.floor(w / 22));
  const subLines = sub ? wrap(sub, Math.floor(w / 18)) : [];
  let ty = y + h / 2 - ((labelLines.length + subLines.length - 1) * 20) / 2 + 8;
  let out = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/>`;
  for (const ln of labelLines) {
    out += `<text x="${x + w / 2}" y="${ty}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="30" font-weight="700" fill="${C.text}">${esc(ln)}</text>`;
    ty += 38;
  }
  for (const ln of subLines) {
    out += `<text x="${x + w / 2}" y="${ty}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="22" fill="${C.muted}">${esc(ln)}</text>`;
    ty += 30;
  }
  return out;
}

function arrow(x1: number, y1: number, x2: number, y2: number, color = C.muted, label = ""): string {
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  let out = `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="3" marker-end="url(#arr)"/>`;
  if (label) out += `<text x="${midX}" y="${midY - 10}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="20" fill="${C.muted}">${esc(label)}</text>`;
  return out;
}

function diagramSvg(kind: DiagramKind, x: number, y: number, w: number, h: number): string {
  // Diagram area: x..x+w, y..y+h. All coordinates absolute.
  const cx = x + w / 2;
  const top = y + 20;
  switch (kind) {
    case "roadmap":
      return (
        box(x + 40, top, w - 80, 90, "FOUNDATIONS", "perf · latency · CAP", C.amber) +
        arrow(cx, top + 90, cx, top + 130, C.amber) +
        box(x + 40, top + 130, w - 80, 90, "BUILDING BLOCKS", "DNS · CDN · LB · DB · cache", C.blue) +
        arrow(cx, top + 220, cx, top + 260, C.blue) +
        box(x + 40, top + 260, w - 80, 90, "8 SYSTEM DESIGNS + OOD", "shortener → AWS", C.teal) +
        arrow(cx, top + 350, cx, top + 390, C.teal) +
        box(x + 40, top + 390, w - 80, 90, "INTERVIEW PLAYBOOK", "framework + trade-offs", C.amber)
      );
    case "framework":
      return (
        box(x + 30, top, w - 60, 80, "1 · USE CASES", "RPS · data · ratio", C.amber) +
        arrow(cx, top + 80, cx, top + 115) +
        box(x + 30, top + 115, w - 60, 80, "2 · HIGH-LEVEL", "sketch + justify", C.blue) +
        arrow(cx, top + 195, cx, top + 230) +
        box(x + 30, top + 230, w - 60, 80, "3 · CORE", "schema · API · hash", C.teal) +
        arrow(cx, top + 310, cx, top + 345) +
        box(x + 30, top + 345, w - 60, 80, "4 · SCALE", "LB · cache · shard", C.amber)
      );
    case "envelope":
      return (
        `<text x="${cx}" y="${top + 60}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="72" font-weight="800" fill="${C.amber}">2^10 ≈ 1K</text>` +
        `<text x="${cx}" y="${top + 140}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="72" font-weight="800" fill="${C.text}">2^20 ≈ 1M</text>` +
        `<text x="${cx}" y="${top + 220}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="72" font-weight="800" fill="${C.blue}">2^30 ≈ 1B</text>` +
        `<text x="${cx}" y="${top + 320}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="30" fill="${C.muted}">L1 1ns · RAM 100ns · SSD 100µs</text>` +
        `<text x="${cx}" y="${top + 365}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="30" fill="${C.muted}">Disk 10ms · Network 100ms</text>`
      );
    case "perfscale":
      return (
        box(x + 20, top, 300, 150, "PERFORMANCE", "speed of ONE", C.amber) +
        box(x + w - 320, top, 300, 150, "SCALABILITY", "handle GROWTH", C.blue) +
        `<text x="${cx}" y="${top + 220}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="44" font-weight="800" fill="${C.text}">fast ≠ scalable</text>` +
        `<text x="${cx}" y="${top + 280}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="28" fill="${C.muted}">optimize hot path + plan growth</text>` +
        `<text x="${cx}" y="${top + 360}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="64" font-weight="800" fill="${C.teal}">2×</text>` +
        `<text x="${cx}" y="${top + 410}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="26" fill="${C.muted}">servers → 2× throughput</text>`
      );
    case "latency":
      return (
        box(x + 20, top, 320, 140, "LATENCY", "ms per request", C.amber) +
        box(x + w - 340, top, 320, 140, "THROUGHPUT", "RPS sustained", C.blue) +
        `<text x="${cx}" y="${top + 230}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="40" font-weight="800" fill="${C.text}">p50 / p99</text>` +
        `<text x="${cx}" y="${top + 290}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="28" fill="${C.muted}">batching trades one for the other</text>` +
        `<text x="${cx}" y="${top + 370}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="30" fill="${C.teal}">ask: budget? peak RPS? ratio?</text>`
      );
    case "cap":
      return (
        `<circle cx="${x + 170}" cy="${top + 110}" r="95" fill="${C.panel}" stroke="${C.teal}" stroke-width="3"/>` +
        `<text x="${x + 170}" y="${top + 100}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="44" font-weight="800" fill="${C.teal}">C</text>` +
        `<text x="${x + 170}" y="${top + 140}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="22" fill="${C.muted}">consistency</text>` +
        `<circle cx="${x + w - 170}" cy="${top + 110}" r="95" fill="${C.panel}" stroke="${C.amber}" stroke-width="3"/>` +
        `<text x="${x + w - 170}" y="${top + 100}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="44" font-weight="800" fill="${C.amber}">A</text>` +
        `<text x="${x + w - 170}" y="${top + 140}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="22" fill="${C.muted}">availability</text>` +
        `<text x="${cx}" y="${top + 260}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="30" font-weight="700" fill="${C.red}">P: partition — must choose</text>` +
        `<text x="${cx}" y="${top + 310}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="28" fill="${C.text}">CP = ledger · AP = DNS / cart</text>`
      );
    case "consistency":
      return (
        box(x + 20, top, w - 40, 90, "WEAK", "no guarantees", C.muted) +
        box(x + 20, top + 120, w - 40, 90, "EVENTUAL", "converges (no new writes)", C.blue) +
        box(x + 20, top + 240, w - 40, 90, "STRONG", "reads see latest write", C.amber) +
        `<text x="${cx}" y="${top + 390}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="26" fill="${C.muted}">feeds → eventual · money → strong</text>`
      );
    case "availability":
      return (
        `<text x="${cx}" y="${top + 70}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="56" font-weight="800" fill="${C.teal}">99.9% = 43 min/mo</text>` +
        `<text x="${cx}" y="${top + 150}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="56" font-weight="800" fill="${C.blue}">99.99% = 4.3 min</text>` +
        `<text x="${cx}" y="${top + 230}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="56" font-weight="800" fill="${C.amber}">99.999% = 26 sec</text>` +
        `<text x="${cx}" y="${top + 310}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="28" fill="${C.muted}">series hurts · parallel helps</text>`
      );
    case "dns":
      return (
        box(x + 40, top, w - 80, 80, "CLIENT", "example.com", C.blue) +
        arrow(cx, top + 80, cx, top + 115) +
        box(x + 40, top + 115, w - 80, 80, "RECURSIVE RESOLVER", "cache + TTL", C.teal) +
        arrow(cx, top + 195, cx, top + 230) +
        box(x + 40, top + 230, w - 80, 80, "AUTHORITATIVE", "root → TLD → auth", C.amber) +
        `<text x="${cx}" y="${top + 360}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="26" fill="${C.muted}">GeoDNS → nearest region</text>`
      );
    case "cdn":
      return (
        box(x + 10, top, 200, 110, "USERS", "global", C.blue) +
        box(x + w - 210, top, 200, 110, "ORIGIN", "app + DB", C.amber) +
        box(cx - 150, top + 180, 300, 110, "EDGE PoPs", "cache static", C.teal) +
        arrow(x + 300, top + 55, cx - 150, top + 210, C.teal, "miss") +
        arrow(cx + 150, top + 210, x + w - 300, top + 55, C.muted, "origin") +
        `<text x="${cx}" y="${top + 350}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="28" fill="${C.text}">push = publish · pull = first-miss</text>`
      );
    case "loadbalancer":
      return (
        box(x + 10, top, 200, 110, "CLIENTS", "", C.blue) +
        box(cx - 100, top, 200, 110, "LOAD BALANCER", "L4 / L7", C.amber) +
        box(x + w - 210, top, 200, 110, "APP SERVERS", "N identical", C.teal) +
        arrow(x + 210, top + 55, cx - 100, top + 55) +
        arrow(cx + 100, top + 55, x + w - 210, top + 55) +
        box(x + 40, top + 180, w - 80, 90, "HEALTH CHECKS + STICKY SESSIONS", "least-conn · round-robin", C.muted) +
        `<text x="${cx}" y="${top + 330}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="28" fill="${C.muted}">add servers → add capacity</text>`
      );
    case "proxy":
      return (
        box(x + 10, top, 200, 110, "CLIENT", "TLS", C.blue) +
        box(cx - 100, top, 200, 110, "REVERSE PROXY", "nginx · TLS · cache", C.amber) +
        box(x + w - 210, top, 200, 110, "APP POOL", "", C.teal) +
        arrow(x + 210, top + 55, cx - 100, top + 55) +
        arrow(cx + 100, top + 55, x + w - 210, top + 55) +
        `<text x="${cx}" y="${top + 200}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="26" fill="${C.muted}">LB → proxy → apps</text>` +
        `<text x="${cx}" y="${top + 250}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="26" fill="${C.muted}">rate-limit · compress · sanitize</text>`
      );
    case "microservices":
      return (
        box(x + 20, top, 300, 100, "API GATEWAY", "", C.amber) +
        box(x + 20, top + 150, 300, 100, "SERVICE A", "own data", C.blue) +
        box(x + w - 320, top + 150, 300, 100, "SERVICE B", "own data", C.teal) +
        box(cx - 150, top + 300, 300, 90, "REGISTRY", "Consul / ZK", C.muted) +
        arrow(x + 170, top + 100, x + 170, top + 150) +
        arrow(cx - 30, top + 100, x + w - 170, top + 150) +
        `<text x="${cx}" y="${top + 440}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="26" fill="${C.muted}">split on bounded contexts</text>`
      );
    case "database":
      return (
        box(x + 10, top, 200, 110, "MASTER", "writes", C.amber) +
        box(x + w - 210, top, 200, 110, "REPLICAS", "reads", C.blue) +
        arrow(x + 300, top + 55, x + w - 300, top + 55, C.blue, "replicate") +
        box(x + 20, top + 170, w - 40, 90, "FEDERATION → SHARDING", "by function → by key", C.teal) +
        `<text x="${cx}" y="${top + 320}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="26" fill="${C.muted}">denormalize + tune BEFORE shard</text>`
      );
    case "nosql":
      return (
        box(x + 20, top, 320, 110, "KEY-VALUE", "Redis · DynamoDB", C.amber) +
        box(x + w - 340, top, 320, 110, "DOCUMENT", "MongoDB", C.blue) +
        box(x + 20, top + 150, 320, 110, "WIDE-COLUMN", "Cassandra", C.teal) +
        box(x + w - 340, top + 150, 320, 110, "GRAPH", "Neo4j", C.muted) +
        `<text x="${cx}" y="${top + 320}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="28" fill="${C.text}">access pattern decides</text>`
      );
    case "cache":
      return (
        box(x + 10, top, 200, 100, "APP", "", C.blue) +
        box(cx - 100, top, 200, 100, "CACHE", "Redis", C.amber) +
        box(x + w - 210, top, 200, 100, "DATABASE", "", C.teal) +
        arrow(x + 210, top + 50, cx - 100, top + 50, C.amber, "hit") +
        arrow(cx + 100, top + 50, x + w - 210, top + 50, C.muted, "miss") +
        box(x + 40, top + 160, w - 80, 90, "CACHE-ASIDE + TTL", "fill on miss · invalidate on write", C.muted) +
        `<text x="${cx}" y="${top + 310}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="26" fill="${C.muted}">write-through · write-behind · refresh-ahead</text>`
      );
    case "async":
      return (
        box(x + 10, top, 200, 110, "PRODUCER", "", C.blue) +
        box(cx - 100, top, 200, 110, "QUEUE", "SQS · Kafka", C.amber) +
        box(x + w - 210, top, 200, 110, "CONSUMER", "workers", C.teal) +
        arrow(x + 210, top + 55, cx - 100, top + 55) +
        arrow(cx + 100, top + 55, x + w - 210, top + 55) +
        `<text x="${cx}" y="${top + 200}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="28" fill="${C.text}">decouple + absorb bursts</text>` +
        `<text x="${cx}" y="${top + 250}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="26" fill="${C.red}">back pressure: pause · drop · shed</text>`
      );
    case "communication":
      return (
        box(x + 20, top, 320, 110, "TCP", "reliable · ordered", C.amber) +
        box(x + w - 340, top, 320, 110, "UDP", "fast · unreliable", C.blue) +
        box(x + 20, top + 150, 320, 110, "RPC", "gRPC · typed", C.teal) +
        box(x + w - 340, top + 150, 320, 110, "REST", "HTTP · JSON", C.muted) +
        `<text x="${cx}" y="${top + 320}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="26" fill="${C.muted}">reliability for correctness · speed for real-time</text>`
      );
    case "security":
      return (
        box(x + 20, top, w - 40, 90, "AUTHN / AUTHZ", "OAuth2 · OIDC · JWT", C.amber) +
        box(x + 20, top + 120, w - 40, 90, "ENCRYPTION", "TLS · at-rest · KMS", C.blue) +
        box(x + 20, top + 240, w - 40, 90, "ABUSE DEFENSE", "rate-limit · validate", C.teal) +
        `<text x="${cx}" y="${top + 390}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="26" fill="${C.red}">assume breach · limit blast radius</text>`
      );
    case "pastebin":
      return (
        box(x + 10, top, 200, 110, "POST /shorten", "long URL", C.blue) +
        box(cx - 100, top, 200, 110, "HASH + Base62", "7 chars ≈ 3.5T", C.amber) +
        box(x + w - 210, top, 200, 110, "KV / SQL", "hash → long", C.teal) +
        arrow(x + 210, top + 55, cx - 100, top + 55) +
        arrow(cx + 100, top + 55, x + w - 210, top + 55) +
        `<text x="${cx}" y="${top + 200}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="28" fill="${C.text}">GET /{hash} → 301 · cache hot</text>` +
        `<text x="${cx}" y="${top + 250}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="26" fill="${C.muted}">100M URLs ≈ 100 GB</text>`
      );
    case "twitter":
      return (
        box(x + 10, top, 200, 110, "POST TWEET", "", C.blue) +
        box(cx - 100, top, 200, 110, "FAN-OUT", "followers", C.amber) +
        box(x + w - 210, top, 200, 110, "HOME TIMELINES", "Redis", C.teal) +
        arrow(x + 210, top + 55, cx - 100, top + 55) +
        arrow(cx + 100, top + 55, x + w - 210, top + 55) +
        `<text x="${cx}" y="${top + 200}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="28" fill="${C.text}">hybrid: write for most, read for celebs</text>` +
        `<text x="${cx}" y="${top + 250}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="26" fill="${C.muted}">search: inverted index + trie</text>`
      );
    case "crawler":
      return (
        box(x + 10, top, 200, 110, "FRONTIER", "queue", C.blue) +
        box(cx - 100, top, 200, 110, "FETCH", "polite · robots", C.amber) +
        box(x + w - 210, top, 200, 110, "PARSE + INDEX", "MapReduce", C.teal) +
        arrow(x + 210, top + 55, cx - 100, top + 55) +
        arrow(cx + 100, top + 55, x + w - 210, top + 55) +
        `<text x="${cx}" y="${top + 200}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="28" fill="${C.text}">dedup: normalize + SimHash</text>` +
        `<text x="${cx}" y="${top + 250}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="26" fill="${C.muted}">blob store + graph / KV</text>`
      );
    case "mint":
      return (
        box(x + 10, top, 200, 110, "BANK APIS", "ingest", C.blue) +
        box(cx - 100, top, 200, 110, "DEDUP + CATEGORIZE", "rules + ML", C.amber) +
        box(x + w - 210, top, 200, 110, "AGGREGATE", "MapReduce", C.teal) +
        arrow(x + 210, top + 55, cx - 100, top + 55) +
        arrow(cx + 100, top + 55, x + w - 210, top + 55) +
        `<text x="${cx}" y="${top + 200}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="28" fill="${C.text}">idempotent IDs · precompute balances</text>` +
        `<text x="${cx}" y="${top + 250}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="26" fill="${C.red}">encrypt PII · tokenize creds</text>`
      );
    case "socialgraph":
      return (
        box(x + 20, top, 300, 110, "USER A", "", C.blue) +
        box(x + w - 320, top, 300, 110, "USER B", "", C.teal) +
        box(cx - 150, top, 300, 110, "EDGE: follow", "ACL", C.amber) +
        arrow(x + 320, top + 55, cx - 150, top + 55) +
        arrow(cx + 150, top + 55, x + w - 320, top + 55) +
        `<text x="${cx}" y="${top + 200}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="28" fill="${C.text}">adjacency + reverse index</text>` +
        `<text x="${cx}" y="${top + 250}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="26" fill="${C.muted}">BFS depth-limited + cache</text>`
      );
    case "querycache":
      return (
        box(x + 10, top, 200, 110, "QUERY", "normalize", C.blue) +
        box(cx - 100, top, 200, 110, "HASH → CACHE", "top-K results", C.amber) +
        box(x + w - 210, top, 200, 110, "SEARCH", "on miss", C.teal) +
        arrow(x + 210, top + 55, cx - 100, top + 55, C.amber, "hit") +
        arrow(cx + 100, top + 55, x + w - 210, top + 55, C.muted, "miss") +
        `<text x="${cx}" y="${top + 200}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="28" fill="${C.text}">TTL by popularity · eventual OK</text>`
      );
    case "salesrank":
      return (
        box(x + 10, top, 200, 110, "SALES EVENTS", "units × time", C.blue) +
        box(cx - 100, top, 200, 110, "MAPREDUCE", "score + decay", C.amber) +
        box(x + w - 210, top, 200, 110, "RANKED LISTS", "per category", C.teal) +
        arrow(x + 210, top + 55, cx - 100, top + 55) +
        arrow(cx + 100, top + 55, x + w - 210, top + 55) +
        `<text x="${cx}" y="${top + 200}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="28" fill="${C.text}">cold start: category priors</text>` +
        `<text x="${cx}" y="${top + 250}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="26" fill="${C.red}">filter refunds / fraud first</text>`
      );
    case "aws":
      return (
        box(x + 10, top, 200, 100, "1 SERVER", "", C.muted) +
        box(cx - 100, top, 200, 100, "LB + APPS", "", C.blue) +
        box(x + w - 210, top, 200, 100, "CDN + CACHE", "", C.teal) +
        arrow(x + 210, top + 50, cx - 100, top + 50) +
        arrow(cx + 100, top + 50, x + w - 210, top + 50) +
        box(x + 20, top + 150, 280, 100, "REPLICAS", "", C.amber) +
        box(cx - 140, top + 150, 280, 100, "SHARD / NoSQL", "", C.amber) +
        box(x + w - 300, top + 150, 280, 100, "QUEUES", "SQS", C.muted) +
        `<text x="${cx}" y="${top + 310}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="28" fill="${C.text}">multi-AZ → multi-region (Route53)</text>`
      );
    case "ood":
      return (
        box(x + 20, top, 320, 110, "HASH TABLE", "chaining · resize", C.amber) +
        box(x + w - 340, top, 320, 110, "LRU CACHE", "map + list O(1)", C.blue) +
        box(x + 20, top + 150, 320, 110, "DECK / PARKING", "enums · state", C.teal) +
        box(x + w - 340, top + 150, 320, 110, "CHAT", "presence · queue", C.muted) +
        `<text x="${cx}" y="${top + 320}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="26" fill="${C.muted}">name patterns as you code</text>`
      );
    case "interview":
      return (
        box(x + 30, top, w - 60, 80, "RESTATED", "use cases + constraints", C.amber) +
        arrow(cx, top + 80, cx, top + 115) +
        box(x + 30, top + 115, w - 60, 80, "DRAWN", "high-level first", C.blue) +
        arrow(cx, top + 195, cx, top + 230) +
        box(x + 30, top + 230, w - 60, 80, "DEEP-DIVE + SCALE", "numbers + trade-offs", C.teal) +
        `<text x="${cx}" y="${top + 360}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="28" fill="${C.text}">close: MVP + risks + recap</text>`
      );
    default:
      return (
        `<text x="${cx}" y="${top + 120}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="40" font-weight="800" fill="${C.amber}">SYSTEM DESIGN</text>` +
        `<text x="${cx}" y="${top + 180}" text-anchor="middle" font-family="Inter, DejaVu Sans, sans-serif" font-size="28" fill="${C.muted}">everything is a trade-off</text>`
      );
  }
}

export function slideToSvg(slide: Slide, index: number, total: number): string {
  const progress = ((index + 1) / total) * 100;
  const hasDiagram = slide.diagram !== "none";
  const bulletX = 96;
  const bulletW = hasDiagram ? 980 : 1728;
  const maxChars = hasDiagram ? 52 : 88;

  let bulletsSvg = "";
  let by = 330;
  for (const b of slide.bullets) {
    const lines = wrap(b, maxChars);
    // bullet dot
    bulletsSvg += `<circle cx="${bulletX + 10}" cy="${by + 14}" r="9" fill="${C.amber}"/>`;
    lines.forEach((ln, i) => {
      bulletsSvg += `<text x="${bulletX + 44}" y="${by + 26 + i * 42}" font-family="Inter, DejaVu Sans, sans-serif" font-size="34" fill="${C.text}">${esc(ln)}</text>`;
    });
    by += lines.length * 42 + 34;
  }

  const diagramArea = hasDiagram
    ? `<rect x="1120" y="300" width="704" height="560" rx="20" fill="${C.panel}" stroke="${C.border}" stroke-width="2"/>${diagramSvg(slide.diagram, 1120, 300, 704, 560)}`
    : "";

  // takeaway bar
  const takeLines = wrap(slide.takeaway, 110);
  let takeSvg = "";
  takeLines.forEach((ln, i) => {
    takeSvg += `<text x="125" y="${930 + i * 36}" font-family="Inter, DejaVu Sans, sans-serif" font-size="28" font-weight="700" fill="${C.amber}">${esc(ln)}</text>`;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
<marker id="arr" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="${C.muted}"/></marker>
</defs>
<rect width="${W}" height="${H}" fill="${C.bg}"/>
<rect x="0" y="0" width="${W}" height="10" fill="${C.amber}"/>
<text x="96" y="86" font-family="Inter, DejaVu Sans, sans-serif" font-size="26" font-weight="700" fill="${C.amber}" letter-spacing="3">${esc(slide.chapter.toUpperCase())}</text>
<text x="96" y="160" font-family="Inter, DejaVu Sans, sans-serif" font-size="66" font-weight="800" fill="${C.text}">${esc(slide.title)}</text>
<text x="96" y="212" font-family="Inter, DejaVu Sans, sans-serif" font-size="34" fill="${C.muted}">${esc(slide.subtitle)}</text>
<line x1="96" y1="250" x2="1824" y2="250" stroke="${C.border}" stroke-width="2"/>
${bulletsSvg}
${diagramArea}
<rect x="96" y="900" width="1728" height="70" rx="14" fill="${C.panel}" stroke="${C.border}" stroke-width="2"/>
<rect x="96" y="900" width="10" height="70" fill="${C.amber}"/>
${takeSvg}
<text x="96" y="1020" font-family="Inter, DejaVu Sans, sans-serif" font-size="24" fill="${C.muted}">System Design Primer — Masterclass</text>
<text x="1824" y="1020" text-anchor="end" font-family="Inter, DejaVu Sans, sans-serif" font-size="24" fill="${C.muted}">${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}</text>
<rect x="96" y="1036" width="1728" height="8" rx="4" fill="${C.border}"/>
<rect x="96" y="1036" width="${(1728 * progress) / 100}" height="8" rx="4" fill="${C.amber}"/>
</svg>`;
}

export async function renderAllSlides(framesDir: string): Promise<string[]> {
  mkdirSync(framesDir, { recursive: true });
  const paths: string[] = [];
  for (let i = 0; i < SLIDES.length; i++) {
    const slide = SLIDES[i];
    const svg = slideToSvg(slide, i, SLIDES.length);
    const out = join(framesDir, `slide-${String(i + 1).padStart(2, "0")}.png`);
    await sharp(Buffer.from(svg)).png().toFile(out);
    paths.push(out);
    console.log(`rendered ${slide.id} → ${out}`);
  }
  return paths;
}
