/**
 * Compiles typed scenes into a HyperFrames composition:
 *  - HTML: stacked full-screen scenes (scene 1 visible, rest opacity:0)
 *  - CSS:  global stylesheet from theme.ts
 *  - GSAP: one paused timeline (window.__timelines["main"]) with
 *          staggered entrances, cross-scene transitions, ambient motion
 */

import { CSS, T } from "./theme.ts";
import type { Chapter, Scene } from "./types.ts";

/* ------------------------------------------------------------------ */
/* beat system: entrance choreography emitted by scene builders        */
/* ------------------------------------------------------------------ */

type Beat =
  | { t: "enter"; sel: string; from: "up" | "down" | "left" | "right" | "fade" | "pop"; d?: number }
  | { t: "bar"; sel: string; pct: number; d?: number }
  | { t: "draw"; sel: string; d?: number }
  | { t: "fade"; sel: string; d?: number };

const EASES = ["power3.out", "expo.out", "back.out(1.15)", "power2.out", "circ.out"];

const FROM = {
  up: "{ y: 64, opacity: 0 }",
  down: "{ y: -52, opacity: 0 }",
  left: "{ x: -80, opacity: 0 }",
  right: "{ x: 80, opacity: 0 }",
  fade: "{ opacity: 0 }",
  pop: "{ scale: 0.84, opacity: 0, transformOrigin: 'center center' }",
};

function t(v: number): string {
  return (Math.round(v * 1000) / 1000).toString();
}

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

function chipsHtml(chips: string[], idx: { i: number }): string {
  return chips
    .map((c, k) => {
      const cls = k % 3 === 0 ? "chip hot" : k % 3 === 1 ? "chip cold" : "chip";
      return `<span class="${cls} a${idx.i++}">${c}</span>`;
    })
    .join("\n        ");
}

/* ------------------------------------------------------------------ */
/* diagram geometry                                                     */
/* ------------------------------------------------------------------ */

interface Box { x: number; y: number; w: number; h: number }

function anchor(a: Box, b: Box): { x: number; y: number } {
  const ac = { x: a.x + a.w / 2, y: a.y + a.h / 2 };
  const bc = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
  const dx = bc.x - ac.x, dy = bc.y - ac.y;
  if (dx === 0 && dy === 0) return ac;
  // intersect segment ac->bc with rect a (exit) and rect b (entry)
  const exit = rectHit(ac, bc, a);
  const entry = rectHit(bc, ac, b);
  return { x: exit.x + (entry.x - exit.x) * 0, y: exit.y }; // unused
}

function rectHit(from: { x: number; y: number }, toward: { x: number; y: number }, r: Box) {
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  let dx = toward.x - from.x, dy = toward.y - from.y;
  if (dx === 0 && dy === 0) return { x: cx, y: cy };
  const hw = r.w / 2 + 6, hh = r.h / 2 + 6;
  const sx = dx === 0 ? Infinity : hw / Math.abs(dx);
  const sy = dy === 0 ? Infinity : hh / Math.abs(dy);
  const s = Math.min(sx, sy);
  return { x: cx + dx * s, y: cy + dy * s };
}

/* ------------------------------------------------------------------ */
/* scene builders                                                      */
/* ------------------------------------------------------------------ */

interface Built {
  html: string;
  beats: Beat[];
}

function buildScene(sc: Scene, i: number): Built {
  const beats: Beat[] = [];
  const idx = { i: 0 };
  const cls = (anim?: "up" | "down" | "left" | "right" | "fade" | "pop"): string => {
    const c = `a${idx.i++}`;
    beats.push(anim === undefined ? { t: "fade", sel: `#s${i} .${c}` } : { t: "enter", sel: `#s${i} .${c}`, from: anim });
    return c;
  };

  const eyebrow = (eb?: string): string =>
    eb ? `<div class="eyebrow ${cls("left")}">${eb}</div>` : "";

  let body = "";

  switch (sc.kind) {
    case "title": {
      body = `
      <div class="title-wrap">
        ${eyebrow(sc.eyebrow)}
        <h1 class="${cls("up")}">${sc.title}</h1>
        ${sc.lead ? `<div class="lead ${cls("up")}">${sc.lead}</div>` : ""}
        ${sc.chips && sc.chips.length ? `<div class="chips">\n        ${chipsHtml(sc.chips, idx)}\n      </div>` : ""}
      </div>`;
      break;
    }
    case "bullets": {
      body = `
      ${eyebrow(sc.eyebrow)}
      <h2 class="${cls("up")}">${sc.title}</h2>
      <div class="bullets">
        ${sc.items
          .map(
            (it, k) => `<div class="bullet ${cls(k % 2 === 0 ? "left" : "up")}">
          <div class="num">${String(k + 1).padStart(2, "0")}</div>
          <div class="txt">${it.t}${it.sub ? `<span class="sub">${it.sub}</span>` : ""}</div>
        </div>`
          )
          .join("\n        ")}
      </div>
      ${sc.note ? `<div class="note ${cls("up")}">${sc.note}</div>` : ""}`;
      break;
    }
    case "cards": {
      const n = sc.cards.length;
      const grid = n <= 2 ? "c2" : n === 3 ? "c3" : "c4";
      body = `
      ${eyebrow(sc.eyebrow)}
      <h2 class="${cls("up")}">${sc.title}</h2>
      <div class="cards ${grid}">
        ${sc.cards
          .map((c, k) => {
            const anim = k % 2 === 0 ? "up" : "pop";
            const tone = c.tone && c.tone !== "neutral" ? ` ${c.tone === "warm" ? "hot" : c.tone === "cool" ? "cold" : ""}` : "";
            return `<div class="card${tone} ${cls(anim as "up" | "pop")}">
            ${c.tag ? `<span class="tag ${c.tone ?? ""}">${c.tag}</span>` : ""}
            <h3>${c.title}</h3>
            <p>${c.body}</p>
          </div>`;
          })
          .join("\n        ")}
      </div>
      ${sc.note ? `<div class="note ${cls("up")}">${sc.note}</div>` : ""}`;
      break;
    }
    case "split": {
      body = `
      ${eyebrow(sc.eyebrow)}
      <h2 class="${cls("up")}">${sc.title}</h2>
      <div class="split">
        <div class="panel hot ${cls("left")}">
          <h3>${sc.left.title}</h3>
          <ul>${sc.left.items.map((x) => `<li>${x}</li>`).join("")}</ul>
        </div>
        <div class="panel cold ${cls("right")}">
          <h3>${sc.right.title}</h3>
          <ul>${sc.right.items.map((x) => `<li>${x}</li>`).join("")}</ul>
        </div>
      </div>
      ${sc.note ? `<div class="note ${cls("up")}">${sc.note}</div>` : ""}`;
      break;
    }
    case "diagram": {
      const boxes = new Map<string, Box>();
      for (const nd of sc.nodes) {
        const w = nd.w ?? 252, h = nd.h ?? 116;
        boxes.set(nd.id, { x: nd.x, y: nd.y, w, h });
      }
      // 1) header beats first (visual order: eyebrow → title → nodes → edges → note)
      const ebHtml = eyebrow(sc.eyebrow);
      const h2Html = `<h2 class="${cls("up")}">${sc.title}</h2>`;

      // 2) nodes
      const nodeHtml = sc.nodes
        .map((nd) => {
          const b = boxes.get(nd.id)!;
          const c = cls("pop");
          return `<div class="dnode ${nd.kind ?? "service"} ${c}" style="left:${b.x}px; top:${b.y}px; width:${b.w}px; height:${b.h}px;">
            <div class="l">${nd.label}</div>${nd.sub ? `<div class="s">${nd.sub}</div>` : ""}
          </div>`;
        })
        .join("\n        ");

      // 3) edges (draw after their nodes are on stage)
      const edgeHtml = sc.edges
        .map((e, k) => {
          const a = boxes.get(e.from)!, b = boxes.get(e.to)!;
          const p1 = rectHit({ x: a.x + a.w / 2, y: a.y + a.h / 2 }, { x: b.x + b.w / 2, y: b.y + b.h / 2 }, a);
          const p2 = rectHit({ x: b.x + b.w / 2, y: b.y + b.h / 2 }, { x: a.x + a.w / 2, y: a.y + a.h / 2 }, b);
          const color = e.color ? ` ${e.color}` : "";
          const kind = e.kind === "dashed" ? "dashed" : "solid";
          const mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
          let label = "";
          if (e.label) {
            const lc = `a${idx.i++}`;
            label = `<text class="dlabel ${lc}" data-layout-allow-occlusion x="${mx}" y="${my - 16}" text-anchor="middle">${e.label}</text>`;
            beats.push({ t: "fade", sel: `#s${i} .${lc}` });
          }
          const beat: Beat =
            kind === "dashed"
              ? { t: "fade", sel: `#s${i} .edge${k}`, d: 0.5 }
              : { t: "draw", sel: `#s${i} .edge${k}`, d: 0.55 };
          beats.push(beat);
          return `<path class="dedge ${kind}${color} edge${k}" d="M ${p1.x} ${p1.y} L ${p2.x} ${p2.y}" marker-end="url(#arw-${e.color ?? "muted"})" />
        ${label}`;
        })
        .join("\n        ");

      // 4) note beat last
      const noteHtml = sc.note ? `<div class="note ${cls("up")}">${sc.note}</div>` : "";

      body = `
      ${ebHtml}
      ${h2Html}
      <div class="diagram">
        <svg viewBox="0 0 1640 640" preserveAspectRatio="none">
          <defs>
            <marker id="arw-warm" markerWidth="10" markerHeight="10" refX="8" refY="3.5" orient="auto">
              <path d="M0,0 L8,3.5 L0,7 z" fill="${T.warm}" />
            </marker>
            <marker id="arw-cool" markerWidth="10" markerHeight="10" refX="8" refY="3.5" orient="auto">
              <path d="M0,0 L8,3.5 L0,7 z" fill="${T.cool}" />
            </marker>
            <marker id="arw-muted" markerWidth="10" markerHeight="10" refX="8" refY="3.5" orient="auto">
              <path d="M0,0 L8,3.5 L0,7 z" fill="${T.muted}" />
            </marker>
          </defs>
          ${edgeHtml}
        </svg>
        ${nodeHtml}
      </div>
      ${noteHtml}`;
      break;
    }
    case "code": {
      const ebHtml = eyebrow(sc.eyebrow);
      const h2Html = `<h2 class="${cls("up")}">${sc.title}</h2>`;
      const winCls = cls("up");
      const lineCls = sc.lines.length <= 9 ? sc.lines.map((_, k) => `l${k}`) : [];
      const linesHtml = sc.lines
        .map((ln, k) => {
          const inner = ln.parts.map((p) => (p.c ? `<span class="${p.c}">${p.t}</span>` : p.t)).join("");
          const c = lineCls.length ? ` ${lineCls[k]}` : "";
          return `<span class="ln${c}">${inner || "&nbsp;"}</span>`;
        })
        .join("\n          ");
      if (lineCls.length) {
        for (const lc of lineCls) beats.push({ t: "fade", sel: `#s${i} .${lc}`, d: 0.4 });
      }
      const noteHtml = sc.note ? `<div class="note ${cls("up")}">${sc.note}</div>` : "";
      body = `
      ${ebHtml}
      ${h2Html}
      <div class="code-win ${winCls}">
        <div class="code-bar"><i></i><i></i><i></i><span class="fn">${sc.window ?? "snippet"}</span></div>
        <div class="code-body">
          ${linesHtml}
        </div>
      </div>
      ${noteHtml}`;
      break;
    }
    case "stats": {
      body = `
      ${eyebrow(sc.eyebrow)}
      <h2 class="${cls("up")}">${sc.title}</h2>
      <div class="stats ${sc.stats.length === 4 ? "s4" : "s3"}">
        ${sc.stats
          .map((s, k) => {
            const tone = s.l.includes("read") || k === 2 ? " cool" : "";
            return `<div class="stat${tone} ${cls(k % 2 ? "pop" : "up")}">
            <div class="v">${s.v}</div>
            <div class="l">${s.l}</div>${s.sub ? `<div class="s">${s.sub}</div>` : ""}
          </div>`;
          })
          .join("\n        ")}
      </div>
      ${sc.note ? `<div class="note ${cls("up")}">${sc.note}</div>` : ""}`;
      break;
    }
    case "steps": {
      body = `
      ${eyebrow(sc.eyebrow)}
      <h2 class="${cls("up")}">${sc.title}</h2>
      <div class="steps">
        ${sc.steps
          .map((s, k) => {
            const arrow = k > 0 ? `<div class="arrow ${cls("fade")}">&#8594;</div>` : "";
            return `${arrow}<div class="step${k === 0 ? " hot" : ""} ${cls("up")}">
            <div class="n">${s.n}</div>
            <h3>${s.t}</h3>${s.d ? `<p>${s.d}</p>` : ""}
          </div>`;
          })
          .join("\n        ")}
      </div>
      ${sc.note ? `<div class="note ${cls("up")}">${sc.note}</div>` : ""}`;
      break;
    }
    case "bars": {
      body = `
      ${eyebrow(sc.eyebrow)}
      <h2 class="${cls("up")}">${sc.title}</h2>
      <div class="bars">
        ${sc.bars
          .map((b, k) => {
            const row = cls("left");
            const fill = `barf${k}`;
            beats.push({ t: "bar", sel: `#s${i} .${fill}`, pct: Math.round(b.v * 1000) / 10, d: 0.9 });
            return `<div class="bar-row ${row}">
            <div class="bl">${b.l}</div>
            <div class="bar-track"><div class="bar-fill ${b.tone ?? ""} ${fill}"></div></div>
            <div class="bv">${b.label}</div>
          </div>`;
          })
          .join("\n        ")}
      </div>
      ${sc.note ? `<div class="note ${cls("up")}">${sc.note}</div>` : ""}`;
      break;
    }
    case "quote": {
      body = `
      <div class="quote-wrap">
        <div class="quote-mark ${cls("pop")}">&ldquo;</div>
        <div class="quote-text ${cls("up")}">${sc.text}</div>
        ${sc.by ? `<div class="quote-by ${cls("left")}">${sc.by}</div>` : ""}
      </div>`;
      break;
    }
    case "outro": {
      body = `
      <div class="outro-wrap">
        <div class="eyebrow ${cls("left")}">Chapter ${String(CH_NUM).padStart(2, "0")} recap</div>
        <h2 class="${cls("up")}">${sc.title}</h2>
        <div class="recap">
          ${sc.recap.map((r) => `<div class="r ${cls("left")}"><i>&#10003;</i><span>${r}</span></div>`).join("\n          ")}
        </div>
        ${sc.next ? `<div class="next-chip ${cls("pop")}"><span class="k">Next</span><span>${sc.next}</span></div>` : ""}
      </div>`;
      break;
    }
  }

  const ghostWord =
    sc.kind === "title" ? "SYSTEM DESIGN" : sc.kind === "outro" ? "KEEP BUILDING" : sc.kind === "quote" ? "TRADE-OFFS" : "";

  const decor = `<div class="decor">
        <div class="grid-lines"></div>
        <div class="glow${i % 2 === 1 ? " warm" : ""}"></div>
        ${ghostWord ? `<div class="ghost" data-layout-ignore>${ghostWord}</div>` : ""}
      </div>`;

  const html = `<div id="s${i}" class="scene" data-layout-allow-occlusion style="z-index:${i + 1}">
      ${decor}
      ${body}
    </div>`;

  HAS_GHOST.set(i, !!ghostWord);
  return { html, beats };
}

/* ------------------------------------------------------------------ */
/* timeline generation                                                  */
/* ------------------------------------------------------------------ */

const TRANS = ["pushX", "fade", "coverY"] as const;

function genTimeline(ch: Chapter, starts: number[], total: number): string {
  const lines: string[] = [];
  lines.push(`  var tl = gsap.timeline({ paused: true });`);

  ch.scenes.forEach((sc, i) => {
    const T0 = starts[i];
    const base = T0 + (i === 0 ? 0.3 : 0.45);
    const built = BEATS.get(i)!;
    const n = Math.max(1, built.length);
    const usable = sc.dur - (i === 0 ? 1.4 : 2.1);
    const step = Math.min(0.16, Math.max(0.07, usable / n));

    built.forEach((b, j) => {
      const at = t(base + j * step);
      const ease = EASES[(i + j) % EASES.length];
      if (b.t === "enter") {
        lines.push(`  tl.from(${JSON.stringify(b.sel)}, Object.assign(${FROM[b.from]}, { duration: ${t(b.d ?? 0.62)}, ease: "${ease}" }), ${at});`);
      } else if (b.t === "bar") {
        lines.push(`  tl.fromTo(${JSON.stringify(b.sel)}, { width: "0%" }, { width: "${b.pct}%", duration: ${t(b.d ?? 0.9)}, ease: "power3.out" }, ${at});`);
      } else if (b.t === "draw") {
        // two-component constant dash > any edge length (paths are <= ~1700px)
        lines.push(`  tl.fromTo(${JSON.stringify(b.sel)}, { strokeDasharray: "4000 4000", strokeDashoffset: 4000 }, { strokeDashoffset: 0, duration: ${t(b.d ?? 0.55)}, ease: "power2.inOut" }, ${at});`);
      } else if (b.t === "fade") {
        lines.push(`  tl.fromTo(${JSON.stringify(b.sel)}, { opacity: 0 }, { opacity: 1, duration: ${t(b.d ?? 0.5)}, ease: "power2.out" }, ${at});`);
      }
    });

    // ambient decor motion (kept inside the scene window)
    const reps = Math.max(0, Math.floor(sc.dur / 3.4) - 1);
    lines.push(`  tl.to(${JSON.stringify(`#s${i} .glow`)}, { scale: 1.07, x: ${i % 2 ? -30 : 30}, duration: 3.4, yoyo: true, repeat: ${reps}, ease: "sine.inOut" }, ${t(T0)});`);
    if (HAS_GHOST.get(i)) {
      lines.push(`  tl.to(${JSON.stringify(`#s${i} .ghost`)}, { x: -70, duration: ${t(sc.dur)}, ease: "none" }, ${t(T0)});`);
    }
  });

  // transitions
  ch.scenes.forEach((sc, i) => {
    if (i === 0) return;
    const T0 = starts[i];
    const type = TRANS[(i - 1) % TRANS.length];
    const oldS = JSON.stringify(`#s${i - 1}`), newS = JSON.stringify(`#s${i}`);
    if (type === "pushX") {
      lines.push(`  tl.to(${oldS}, { x: -1920, duration: 0.5, ease: "power3.inOut" }, ${t(T0)});`);
      lines.push(`  tl.fromTo(${newS}, { x: 1920, opacity: 1 }, { x: 0, duration: 0.5, ease: "power3.inOut" }, ${t(T0)});`);
    } else if (type === "fade") {
      lines.push(`  tl.to(${oldS}, { opacity: 0, duration: 0.5, ease: "power2.inOut" }, ${t(T0)});`);
      lines.push(`  tl.fromTo(${newS}, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power2.inOut" }, ${t(T0)});`);
    } else {
      lines.push(`  tl.fromTo(${newS}, { y: 1080, opacity: 1 }, { y: 0, duration: 0.5, ease: "power3.inOut" }, ${t(T0)});`);
    }
    // retire the outgoing scene once its exit completes — keeps later
    // frames free of hidden stacked content (layout checkers + render speed)
    lines.push(`  tl.set(${oldS}, { display: "none" }, ${t(T0 + 0.52)});`);
  });

  // HUD progress + chapter chip
  lines.push(`  tl.fromTo("#hud", { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power2.out" }, 0.1);`);
  lines.push(`  tl.fromTo("#hud-progress", { scaleX: 0 }, { scaleX: 1, duration: ${t(total)}, ease: "none" }, 0);`);

  // final fade out (last scene only)
  lines.push(`  tl.to(${JSON.stringify(`#s${ch.scenes.length - 1}`)}, { opacity: 0, duration: 0.4, ease: "power2.in" }, ${t(total - 0.45)});`);
  lines.push(`  tl.to("#hud", { opacity: 0, duration: 0.4, ease: "power2.in" }, ${t(total - 0.45)});`);

  return lines.join("\n");
}

/* ------------------------------------------------------------------ */
/* chapter assembly                                                     */
/* ------------------------------------------------------------------ */

const BEATS = new Map<number, Beat[]>();
const HAS_GHOST = new Map<number, boolean>();
let CH_NUM = 1;

export function renderChapter(ch: Chapter): { html: string; total: number } {
  BEATS.clear();
  HAS_GHOST.clear();
  CH_NUM = ch.num;
  const starts: number[] = [];
  let acc = 0;
  for (const sc of ch.scenes) {
    starts.push(acc);
    acc += sc.dur;
  }
  const total = acc;

  const sceneHtml: string[] = [];
  ch.scenes.forEach((sc, i) => {
    const built = buildScene(sc, i);
    BEATS.set(i, built.beats);
    sceneHtml.push(built.html);
  });

  const tl = genTimeline(ch, starts, total);

  const chapterLabel = `<b>CH ${String(ch.num).padStart(2, "0")}</b> &nbsp;·&nbsp; ${ch.title}`;

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>${ch.id} — System Design Primer</title>
    <script src="gsap.min.js"></script>
    <style>${CSS}</style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-width="1920" data-height="1080" data-start="0" data-duration="${t(total)}">
${sceneHtml.join("\n")}
      <div id="hud">
        <div class="brand">System Design Primer</div>
        <div class="chapter">${chapterLabel}</div>
        <div id="hud-track"><div id="hud-progress"></div></div>
      </div>
    </div>
    <script>
${tl}
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`;

  return { html, total };
}
