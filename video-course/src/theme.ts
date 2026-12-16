/**
 * Design tokens + global stylesheet for the course.
 * Dark-premium tech tutorial palette per the HyperFrames house style:
 * one warm accent, one cool accent, tinted neutrals, no dead gray.
 */

export const T = {
  bg: "#0b0d14",
  bgDeep: "#07080d",
  surface: "#141a28",
  surface2: "#1a2233",
  line: "#27324a",
  fg: "#e9edf7",
  muted: "#97a3bd",
  dim: "#66738f",
  warm: "#ffb76b",
  warmSoft: "rgba(255,183,107,0.14)",
  cool: "#7da4ff",
  coolSoft: "rgba(125,164,255,0.14)",
  good: "#5eead4",
  goodSoft: "rgba(94,234,212,0.12)",
  bad: "#f87171",
  badSoft: "rgba(248,113,113,0.12)",
  font: "Inter, sans-serif",
  mono: "'JetBrains Mono', monospace",
};

export const CSS = `
:root {
  --bg: ${T.bg}; --surface: ${T.surface}; --surface2: ${T.surface2};
  --line: ${T.line}; --fg: ${T.fg}; --muted: ${T.muted}; --dim: ${T.dim};
  --warm: ${T.warm}; --cool: ${T.cool}; --good: ${T.good}; --bad: ${T.bad};
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  width: 1920px; height: 1080px; overflow: hidden;
  background: var(--bg); color: var(--fg);
  font-family: ${T.font}; -webkit-font-smoothing: antialiased;
}

/* ---------- fonts ---------- */
@font-face { font-family: "Inter"; font-style: normal; font-weight: 400;
  src: url("fonts/inter-400.woff2") format("woff2"); font-display: block; }
@font-face { font-family: "Inter"; font-style: normal; font-weight: 600;
  src: url("fonts/inter-600.woff2") format("woff2"); font-display: block; }
@font-face { font-family: "Inter"; font-style: normal; font-weight: 700;
  src: url("fonts/inter-700.woff2") format("woff2"); font-display: block; }
@font-face { font-family: "Inter"; font-style: normal; font-weight: 800;
  src: url("fonts/inter-800.woff2") format("woff2"); font-display: block; }
@font-face { font-family: "JetBrains Mono"; font-style: normal; font-weight: 400;
  src: url("fonts/jbm-400.woff2") format("woff2"); font-display: block; }
@font-face { font-family: "JetBrains Mono"; font-style: normal; font-weight: 700;
  src: url("fonts/jbm-700.woff2") format("woff2"); font-display: block; }

/* ---------- scenes ---------- */
.scene {
  position: absolute; inset: 0; width: 1920px; height: 1080px;
  overflow: hidden; background: var(--bg);
  padding: 104px 140px 150px;
  display: flex; flex-direction: column;
}
.scene .eyebrow {
  font-size: 25px; font-weight: 700; letter-spacing: 0.34em;
  text-transform: uppercase; color: var(--warm); margin-bottom: 26px;
}
.scene h2 {
  font-size: 66px; line-height: 1.08; font-weight: 800;
  letter-spacing: -0.02em; margin-bottom: 46px;
}
.scene h2 .thin { color: var(--muted); font-weight: 600; }
.scene .lead { font-size: 32px; line-height: 1.5; color: var(--muted); max-width: 1360px; }
.scene .note {
  margin-top: auto; font-size: 25px; color: var(--muted);
  border-left: 4px solid var(--warm); padding-left: 22px; font-weight: 600;
}

/* ---------- decor ---------- */
.decor { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
.glow {
  position: absolute; width: 1100px; height: 1100px; border-radius: 50%;
  background: radial-gradient(circle, rgba(125,164,255,0.13) 0%, rgba(125,164,255,0) 62%);
  top: -380px; right: -320px;
}
.glow.warm { background: radial-gradient(circle, rgba(255,183,107,0.11) 0%, rgba(255,183,107,0) 62%);
  left: -340px; top: auto; bottom: -420px; right: auto; }
.grid-lines {
  position: absolute; inset: 0; opacity: 0.5;
  background-image: linear-gradient(rgba(125,164,255,0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(125,164,255,0.05) 1px, transparent 1px);
  background-size: 96px 96px;
  mask-image: radial-gradient(ellipse at 50% 40%, #000 30%, transparent 78%);
  -webkit-mask-image: radial-gradient(ellipse at 50% 40%, #000 30%, transparent 78%);
}
.ghost {
  position: absolute; right: -30px; bottom: 96px;
  font-size: 300px; font-weight: 800; letter-spacing: -0.04em;
  color: rgba(233,237,247,0.035); white-space: nowrap; line-height: 1;
}

/* ---------- HUD ---------- */
#hud { position: absolute; left: 0; right: 0; bottom: 0; height: 104px; z-index: 90;
  display: flex; align-items: center; padding: 0 60px; pointer-events: none; }
#hud .brand { font-size: 21px; font-weight: 800; letter-spacing: 0.26em;
  text-transform: uppercase; color: var(--dim); }
#hud .chapter { margin-left: auto; font-size: 21px; font-weight: 700;
  letter-spacing: 0.16em; text-transform: uppercase; color: var(--muted); }
#hud .chapter b { color: var(--warm); font-weight: 800; }
#hud-track { position: absolute; left: 0; right: 0; bottom: 0; height: 7px;
  background: rgba(39,50,74,0.6); }
#hud-progress { position: absolute; inset: 0; transform-origin: left center;
  background: linear-gradient(90deg, var(--warm), var(--cool)); }

/* ---------- title scene ---------- */
.title-wrap { margin: auto 0; max-width: 1560px; }
.title-wrap h1 {
  font-size: 108px; line-height: 1.03; font-weight: 800; letter-spacing: -0.03em;
  margin: 18px 0 34px;
}
.title-wrap h1 em { font-style: normal; color: var(--warm); }
.title-wrap .lead { font-size: 36px; }
.chips { display: flex; gap: 18px; margin-top: 46px; flex-wrap: wrap; }
.chip {
  font-size: 25px; font-weight: 700; color: var(--muted);
  border: 1.5px solid var(--line); background: var(--surface);
  padding: 14px 28px; border-radius: 999px;
}
.chip.hot { color: var(--warm); border-color: rgba(255,183,107,0.45); background: var(--warmSoft); }
.chip.cold { color: var(--cool); border-color: rgba(125,164,255,0.45); background: var(--coolSoft); }

/* ---------- bullets ---------- */
.bullets { display: flex; flex-direction: column; gap: 30px; max-width: 1560px; }
.bullet { display: flex; gap: 30px; align-items: flex-start; }
.bullet .num {
  flex: none; width: 62px; height: 62px; border-radius: 16px;
  background: var(--surface2); border: 1.5px solid var(--line);
  color: var(--warm); font-weight: 800; font-size: 27px;
  display: flex; align-items: center; justify-content: center;
  font-family: ${T.mono};
}
.bullet .txt { font-size: 34px; line-height: 1.35; font-weight: 600; padding-top: 8px; }
.bullet .txt .sub { display: block; font-size: 25px; font-weight: 400;
  color: var(--muted); margin-top: 8px; line-height: 1.4; }

/* ---------- cards ---------- */
.cards { display: grid; gap: 30px; }
.cards.c2 { grid-template-columns: 1fr 1fr; }
.cards.c3 { grid-template-columns: 1fr 1fr 1fr; }
.cards.c4 { grid-template-columns: 1fr 1fr; }
.card {
  background: var(--surface); border: 1.5px solid var(--line);
  border-radius: 22px; padding: 38px 40px; position: relative; overflow: hidden;
}
.card .tag {
  position: absolute; top: 30px; right: 32px; font-size: 20px; font-weight: 800;
  letter-spacing: 0.14em; text-transform: uppercase; padding: 8px 16px;
  border-radius: 999px; background: var(--surface2); color: var(--muted);
}
.card h3 { font-size: 35px; font-weight: 800; letter-spacing: -0.01em;
  margin-bottom: 18px; padding-right: 150px; }
.card p { font-size: 26px; line-height: 1.48; color: var(--muted); font-weight: 400; }
.card .tag.warm { background: var(--warmSoft); color: var(--warm); }
.card .tag.cool { background: var(--coolSoft); color: var(--cool); }
.card .tag.good { background: var(--goodSoft); color: var(--good); }
.card .tag.bad { background: var(--badSoft); color: var(--bad); }
.card.hot { border-color: rgba(255,183,107,0.5); }
.card.cold { border-color: rgba(125,164,255,0.5); }

/* ---------- split ---------- */
.split { display: grid; grid-template-columns: 1fr 1fr; gap: 36px; }
.panel { background: var(--surface); border: 1.5px solid var(--line);
  border-radius: 22px; padding: 40px 44px; }
.panel.hot { border-color: rgba(255,183,107,0.5); }
.panel.cold { border-color: rgba(125,164,255,0.5); }
.panel h3 { font-size: 37px; font-weight: 800; margin-bottom: 26px; }
.panel.hot h3 { color: var(--warm); }
.panel.cold h3 { color: var(--cool); }
.panel ul { list-style: none; display: flex; flex-direction: column; gap: 20px; }
.panel li { font-size: 27px; line-height: 1.4; color: var(--muted);
  padding-left: 34px; position: relative; font-weight: 500; }
.panel li::before { content: ""; position: absolute; left: 0; top: 13px;
  width: 14px; height: 14px; border-radius: 4px; background: var(--line); }
.panel.hot li::before { background: var(--warm); }
.panel.cold li::before { background: var(--cool); }
.panel li b { color: var(--fg); font-weight: 700; }

/* ---------- diagram ---------- */
/* fixed box matching the SVG viewBox 1640x640 so user units == CSS pixels */
.diagram { position: relative; flex: none; width: 1640px; height: 640px; margin-top: 6px; }
.diagram svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.dnode {
  position: absolute; background: var(--surface); border: 2px solid var(--line);
  border-radius: 18px; padding: 18px 14px; text-align: center;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
}
.dnode .l { font-size: 27px; font-weight: 800; line-height: 1.15; }
.dnode .s { font-size: 20px; color: var(--muted); margin-top: 7px; font-weight: 500; }
.dnode.client { border-color: rgba(125,164,255,0.65); background: rgba(125,164,255,0.08); }
.dnode.lb { border-color: rgba(255,183,107,0.7); background: rgba(255,183,107,0.09); }
.dnode.cache { border-color: rgba(255,183,107,0.55); background: rgba(255,183,107,0.07); }
.dnode.queue { border-style: dashed; border-color: rgba(94,234,212,0.6); background: rgba(94,234,212,0.06); }
.dnode.db { border-color: rgba(125,164,255,0.5); background: var(--surface2); }
.dnode.hl { border-color: rgba(94,234,212,0.7); background: rgba(94,234,212,0.08); }
.dnode.service { border-color: var(--line); }
.dedge { fill: none; stroke-width: 3.5; }
.dedge.solid { stroke: ${T.muted}; }
.dedge.dashed { stroke: ${T.muted}; stroke-dasharray: 12 10; }
.dedge.warm { stroke: ${T.warm}; }
.dedge.cool { stroke: ${T.cool}; }
.dedge.muted { stroke: ${T.dim}; }
.dlabel { font-family: ${T.font}; font-size: 22px; font-weight: 700; fill: ${T.muted}; }

/* ---------- code ---------- */
.code-win { background: #0d1119; border: 1.5px solid var(--line);
  border-radius: 20px; overflow: hidden; max-width: 1500px; }
.code-bar { display: flex; align-items: center; gap: 14px; padding: 20px 28px;
  background: var(--surface); border-bottom: 1.5px solid var(--line); }
.code-bar i { width: 16px; height: 16px; border-radius: 50%; background: var(--line); }
.code-bar i:nth-child(1) { background: #f87171; }
.code-bar i:nth-child(2) { background: #fbbf24; }
.code-bar i:nth-child(3) { background: #34d399; }
.code-bar .fn { margin-left: 16px; font-family: ${T.mono}; font-size: 22px; color: var(--muted); }
.code-body { padding: 30px 36px; font-family: ${T.mono}; font-size: 27px;
  line-height: 1.62; white-space: pre; }
.code-body .ln { display: block; }
.kw { color: #c792ea; } .str { color: #c3e88d; } .num { color: #f78c6c; }
.com { color: #546e7a; font-style: italic; } .fn { color: #82aaff; }
.op { color: #89ddff; }

/* ---------- stats ---------- */
.stats { display: grid; gap: 32px; }
.stats.s3 { grid-template-columns: 1fr 1fr 1fr; }
.stats.s4 { grid-template-columns: 1fr 1fr 1fr 1fr; }
.stat { background: var(--surface); border: 1.5px solid var(--line);
  border-radius: 22px; padding: 44px 38px; text-align: center; }
.stat .v { font-size: 74px; font-weight: 800; letter-spacing: -0.03em; color: var(--warm);
  font-family: ${T.font}; line-height: 1.05; }
.stat.cool .v { color: var(--cool); }
.stat.good .v { color: var(--good); }
.stat .l { font-size: 26px; font-weight: 700; margin-top: 18px; }
.stat .s { font-size: 22px; color: var(--muted); margin-top: 10px; line-height: 1.35; }

/* ---------- steps ---------- */
.steps { display: flex; gap: 26px; align-items: stretch; }
.step { flex: 1; background: var(--surface); border: 1.5px solid var(--line);
  border-radius: 22px; padding: 36px 32px; position: relative; }
.step .n { font-family: ${T.mono}; font-size: 24px; font-weight: 700;
  color: var(--warm); letter-spacing: 0.18em; }
.step h3 { font-size: 33px; font-weight: 800; margin: 16px 0 14px; line-height: 1.15; }
.step p { font-size: 24px; line-height: 1.45; color: var(--muted); }
.step.hot { border-color: rgba(255,183,107,0.55); background: rgba(255,183,107,0.06); }
.arrow { align-self: center; color: var(--dim); font-size: 44px; font-weight: 800; }

/* ---------- bars ---------- */
.bars { display: flex; flex-direction: column; gap: 26px; max-width: 1620px; }
.bar-row { display: grid; grid-template-columns: 470px 1fr 250px; gap: 28px; align-items: center; }
.bar-row .bl { font-size: 27px; font-weight: 600; text-align: right; color: var(--fg); }
.bar-track { height: 40px; background: var(--surface2); border-radius: 12px; overflow: hidden; }
.bar-fill { height: 100%; width: 0; border-radius: 12px;
  background: linear-gradient(90deg, var(--cool), var(--warm)); }
.bar-fill.muted { background: var(--dim); }
.bar-fill.warm { background: var(--warm); }
.bar-fill.cool { background: var(--cool); }
.bar-row .bv { font-family: ${T.mono}; font-size: 25px; font-weight: 700; color: var(--muted); }

/* ---------- quote ---------- */
.quote-wrap { margin: auto 0; max-width: 1560px; }
.quote-mark { font-size: 150px; line-height: 0.6; color: var(--warm); font-weight: 800; }
.quote-text { font-size: 74px; line-height: 1.22; font-weight: 800; letter-spacing: -0.02em;
  margin-top: 26px; }
.quote-by { margin-top: 40px; font-size: 28px; color: var(--muted); font-weight: 600;
  letter-spacing: 0.1em; text-transform: uppercase; }

/* ---------- outro ---------- */
.outro-wrap { margin: auto 0; max-width: 1500px; }
.outro-wrap h2 { font-size: 78px; font-weight: 800; letter-spacing: -0.025em; margin-bottom: 44px; }
.recap { display: flex; flex-direction: column; gap: 24px; margin-bottom: 52px; }
.recap .r { display: flex; gap: 24px; align-items: center; font-size: 32px; font-weight: 600; }
.recap .r i { flex: none; width: 44px; height: 44px; border-radius: 12px;
  background: var(--goodSoft); color: var(--good); font-style: normal;
  display: flex; align-items: center; justify-content: center;
  font-size: 26px; font-weight: 800; }
.next-chip { display: inline-flex; align-items: center; gap: 20px;
  background: var(--surface); border: 1.5px solid rgba(255,183,107,0.5);
  border-radius: 18px; padding: 26px 38px; font-size: 30px; font-weight: 700; }
.next-chip .k { color: var(--warm); font-size: 23px; letter-spacing: 0.2em;
  text-transform: uppercase; font-weight: 800; }
`;
