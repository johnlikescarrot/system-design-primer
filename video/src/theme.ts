export const TOKENS = {
  bg: '#0B111B',
  surface: '#111A28',
  surfaceElev: '#172334',
  surfaceSoft: 'rgba(17, 26, 40, 0.72)',
  border: '#26364D',
  borderStrong: '#384E6E',
  fg: '#F0EBD8',
  fgSecondary: '#C6C3B6',
  fgMuted: '#8D97A8',
  accent: '#E8A435',
  accentBright: '#F4BE62',
  accentTint: 'rgba(232, 164, 53, 0.13)',
  sage: '#63B38E',
  sageTint: 'rgba(99, 179, 142, 0.13)',
  terracotta: '#D96B52',
  terracottaTint: 'rgba(217, 107, 82, 0.13)',
  slate: '#6B9BD2',
  slateTint: 'rgba(107, 155, 210, 0.13)',
} as const;

export function toneColor(tone?: string): string {
  switch (tone) {
    case 'accent':
      return TOKENS.accent;
    case 'sage':
      return TOKENS.sage;
    case 'terracotta':
      return TOKENS.terracotta;
    case 'slate':
      return TOKENS.slate;
    default:
      return TOKENS.borderStrong;
  }
}

export function toneText(tone?: string): string {
  switch (tone) {
    case 'accent':
      return TOKENS.accentBright;
    case 'sage':
      return TOKENS.sage;
    case 'terracotta':
      return TOKENS.terracotta;
    case 'slate':
      return TOKENS.slate;
    default:
      return TOKENS.fg;
  }
}

export function toneTint(tone?: string): string {
  switch (tone) {
    case 'accent':
      return TOKENS.accentTint;
    case 'sage':
      return TOKENS.sageTint;
    case 'terracotta':
      return TOKENS.terracottaTint;
    case 'slate':
      return TOKENS.slateTint;
    default:
      return TOKENS.surfaceElev;
  }
}

export function buildStylesheet(fontFacesCss: string): string {
  return `${fontFacesCss}
:root {
  --bg: ${TOKENS.bg};
  --surface: ${TOKENS.surface};
  --surface-elev: ${TOKENS.surfaceElev};
  --border: ${TOKENS.border};
  --border-strong: ${TOKENS.borderStrong};
  --fg: ${TOKENS.fg};
  --fg-2: ${TOKENS.fgSecondary};
  --fg-muted: ${TOKENS.fgMuted};
  --accent: ${TOKENS.accent};
  --accent-bright: ${TOKENS.accentBright};
  --accent-tint: ${TOKENS.accentTint};
  --sage: ${TOKENS.sage};
  --sage-tint: ${TOKENS.sageTint};
  --terracotta: ${TOKENS.terracotta};
  --terracotta-tint: ${TOKENS.terracottaTint};
  --slate: ${TOKENS.slate};
  --slate-tint: ${TOKENS.slateTint};
  --font-display: 'Newsreader', Georgia, serif;
  --font-sans: 'IBM Plex Sans', 'DejaVu Sans', sans-serif;
  --font-mono: 'IBM Plex Mono', 'DejaVu Sans Mono', monospace;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  width: 1920px;
  height: 1080px;
  overflow: hidden;
  background: var(--bg);
  color: var(--fg);
  font-family: var(--font-sans);
  -webkit-font-smoothing: antialiased;
  text-rendering: geometricPrecision;
}

#root {
  position: relative;
  width: 1920px;
  height: 1080px;
  overflow: hidden;
  background: var(--bg);
}

/* Persistent architectural drafting backdrop */
.bg-stage {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background:
    radial-gradient(ellipse 980px 640px at 82% 18%, rgba(232, 164, 53, 0.085), transparent 68%),
    radial-gradient(ellipse 840px 620px at 14% 86%, rgba(107, 155, 210, 0.075), transparent 66%),
    linear-gradient(180deg, #0D1420 0%, #0B111B 55%, #090E17 100%);
}

.bg-grid {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background-image:
    linear-gradient(to right, rgba(141, 151, 168, 0.045) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(141, 151, 168, 0.045) 1px, transparent 1px);
  background-size: 64px 64px;
}

.bg-frame-rule {
  position: absolute;
  top: 56px;
  left: 0;
  right: 0;
  height: 1px;
  background: rgba(38, 54, 77, 0.85);
  z-index: 2;
  pointer-events: none;
}

/* Scene layer */
.scene-clip {
  position: absolute;
  inset: 0;
  width: 1920px;
  height: 1080px;
  z-index: 10;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.ghost-type {
  position: absolute;
  right: 52px;
  bottom: 72px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 290px;
  line-height: 0.82;
  letter-spacing: -0.045em;
  color: rgba(240, 235, 216, 0.032);
  user-select: none;
  pointer-events: none;
  z-index: 0;
  white-space: nowrap;
}

/* Top bar */
.topbar {
  height: 56px;
  flex-shrink: 0;
  padding: 0 76px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
  z-index: 4;
  font-family: var(--font-mono);
  font-size: 14px;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--fg-muted);
}

.topbar-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.topbar-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent);
}

.topbar-ch {
  color: var(--accent-bright);
  font-weight: 600;
}

.topbar-sep {
  color: var(--border-strong);
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 20px;
  font-variant-numeric: tabular-nums;
}

.progress-track {
  width: 240px;
  height: 4px;
  background: rgba(38, 54, 77, 0.9);
  border-radius: 99px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--accent);
  border-radius: 99px;
  transform-origin: left center;
}

/* Content area (Layout Before Animation) */
.scene-content {
  position: relative;
  z-index: 3;
  flex: 1;
  min-height: 0;
  width: 100%;
  padding: 28px 76px 14px 76px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  overflow: hidden;
}

/* Scene header */
.scene-head {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.eyebrow {
  font-family: var(--font-mono);
  font-size: 16px;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--accent);
  display: flex;
  align-items: center;
  gap: 12px;
}

.eyebrow-line {
  width: 34px;
  height: 2px;
  background: var(--accent);
  transform-origin: left center;
}

.h1-scene {
  font-family: var(--font-display);
  font-size: 54px;
  font-weight: 600;
  line-height: 1.04;
  letter-spacing: -0.025em;
  color: var(--fg);
}

.scene-sub {
  font-size: 22px;
  font-weight: 300;
  line-height: 1.32;
  color: var(--fg-2);
  max-width: 1460px;
}

.head-rule {
  margin-top: 6px;
  height: 1px;
  width: 100%;
  background: linear-gradient(90deg, rgba(232, 164, 53, 0.55) 0%, rgba(38, 54, 77, 0.9) 28%, rgba(38, 54, 77, 0.2) 100%);
  transform-origin: left center;
}

/* Caption footer */
.caption-zone {
  height: 88px;
  flex-shrink: 0;
  padding: 0 110px 14px 110px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  z-index: 5;
}

.caption-box {
  position: relative;
  width: 100%;
  height: 62px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.caption-line {
  position: absolute;
  max-width: 1580px;
  padding: 10px 26px;
  border-radius: 10px;
  background: rgba(11, 17, 27, 0.88);
  border: 1px solid rgba(38, 54, 77, 0.78);
  font-family: var(--font-sans);
  font-size: 22px;
  font-weight: 400;
  line-height: 1.28;
  color: var(--fg);
  text-align: center;
  opacity: 0;
}

/* HERO */
.hero-wrap {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 1.48fr 0.72fr;
  gap: 64px;
  align-items: center;
  padding: 18px 0;
}

.hero-left {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.hero-title {
  font-family: var(--font-display);
  font-size: 112px;
  font-weight: 700;
  line-height: 0.94;
  letter-spacing: -0.035em;
  color: var(--fg);
}

.hero-title em {
  font-style: italic;
  font-weight: 500;
  color: var(--accent-bright);
  display: block;
  font-size: 98px;
  margin-top: 8px;
}

.hero-rule {
  width: 180px;
  height: 3px;
  background: var(--accent);
  transform-origin: left center;
}

.hero-sub {
  font-size: 28px;
  font-weight: 300;
  line-height: 1.38;
  color: var(--fg-2);
  max-width: 960px;
}

.hero-tagline {
  font-family: var(--font-mono);
  font-size: 17px;
  color: var(--accent);
  letter-spacing: 0.06em;
}

.hero-footer {
  margin-top: 12px;
  font-family: var(--font-mono);
  font-size: 15px;
  color: var(--fg-muted);
}

.hero-rail {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.hero-stat {
  padding: 20px 26px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
}

.hero-stat-val {
  font-family: var(--font-display);
  font-size: 52px;
  font-weight: 700;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.hero-stat-meta {
  text-align: right;
}

.hero-stat-lbl {
  font-size: 19px;
  font-weight: 500;
  color: var(--fg);
}

.hero-stat-det {
  font-family: var(--font-mono);
  font-size: 14px;
  color: var(--fg-muted);
  margin-top: 2px;
}

/* CHAPTER */
.chapter-wrap {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 1.25fr 0.75fr;
  gap: 72px;
  align-items: center;
}

.chapter-num-big {
  font-family: var(--font-display);
  font-size: 320px;
  font-weight: 700;
  line-height: 0.85;
  letter-spacing: -0.05em;
  color: var(--accent);
  opacity: 0.16;
  text-align: right;
  font-variant-numeric: tabular-nums;
  user-select: none;
}

.chapter-title {
  font-family: var(--font-display);
  font-size: 82px;
  font-weight: 600;
  line-height: 1.0;
  letter-spacing: -0.03em;
  color: var(--fg);
  margin-top: 14px;
}

.chapter-sub {
  font-size: 26px;
  font-weight: 300;
  line-height: 1.38;
  color: var(--fg-2);
  margin-top: 18px;
  max-width: 920px;
}

.chapter-outline {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 24px;
}

.chapter-outline-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 13px 20px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  font-size: 20px;
  color: var(--fg);
}

.chapter-outline-idx {
  font-family: var(--font-mono);
  font-size: 15px;
  color: var(--accent);
  font-weight: 600;
  width: 30px;
  flex-shrink: 0;
}

/* SPLIT */
.split-grid {
  flex: 1;
  min-height: 0;
  display: grid;
  gap: 32px;
  align-items: stretch;
}
.ratio-40-60 { grid-template-columns: 40fr 60fr; }
.ratio-42-58 { grid-template-columns: 42fr 58fr; }
.ratio-44-56 { grid-template-columns: 44fr 56fr; }
.ratio-45-55 { grid-template-columns: 45fr 55fr; }
.ratio-46-54 { grid-template-columns: 46fr 54fr; }
.ratio-48-52 { grid-template-columns: 48fr 52fr; }
.ratio-50-50 { grid-template-columns: 50fr 50fr; }
.ratio-52-48 { grid-template-columns: 52fr 48fr; }
.ratio-54-46 { grid-template-columns: 54fr 46fr; }
.ratio-55-45 { grid-template-columns: 55fr 45fr; }
.ratio-60-40 { grid-template-columns: 60fr 40fr; }

.col-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-height: 0;
  justify-content: center;
}

.diagram-panel {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  min-height: 0;
  height: 100%;
}

.diagram-panel svg {
  width: 100%;
  height: 100%;
  flex: 1;
  min-height: 0;
  display: block;
}

.diagram-caption {
  flex-shrink: 0;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid rgba(38, 54, 77, 0.7);
  font-family: var(--font-mono);
  font-size: 14px;
  color: var(--fg-muted);
  display: flex;
  justify-content: space-between;
}

/* DIAGRAM FOCUS */
.diagram-focus-main {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.bottom-strip {
  flex-shrink: 0;
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  gap: 16px;
}

.strip-cell {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 14px 18px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.strip-label {
  font-family: var(--font-mono);
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--fg-muted);
}

.strip-value {
  font-size: 18px;
  font-weight: 500;
  line-height: 1.28;
  color: var(--fg);
}

/* STATS ROW */
.stats-row {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  gap: 12px;
  flex-shrink: 0;
}

.stat-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 13px 16px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.stat-val {
  font-family: var(--font-mono);
  font-size: 27px;
  font-weight: 600;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}

.stat-lbl {
  font-size: 14px;
  font-weight: 500;
  color: var(--fg-2);
}

.stat-det {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--fg-muted);
}

/* BULLETS */
.bullet-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 11px;
}

.bullet-item {
  display: flex;
  align-items: flex-start;
  gap: 13px;
  font-size: 20px;
  line-height: 1.34;
  color: var(--fg-2);
}

.bullet-item.compact {
  font-size: 18px;
  line-height: 1.3;
  gap: 10px;
}

.bullet-mark {
  width: 8px;
  height: 8px;
  border-radius: 2px;
  margin-top: 10px;
  flex-shrink: 0;
  background: var(--accent);
}

.bullet-item.compact .bullet-mark {
  margin-top: 8px;
  width: 7px;
  height: 7px;
}

.bullet-lead {
  color: var(--fg);
  font-weight: 600;
}

.pill {
  display: inline-block;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.04em;
  padding: 3px 9px;
  border-radius: 99px;
  border: 1px solid var(--border-strong);
  background: var(--surface-elev);
  color: var(--fg-2);
  vertical-align: middle;
  margin-left: 6px;
}

/* CALLOUT */
.callout {
  background: var(--surface-elev);
  border: 1px solid var(--border-strong);
  border-radius: 10px;
  padding: 14px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  flex-shrink: 0;
}

.callout-label {
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  margin-bottom: 3px;
}

.callout-text {
  font-size: 18px;
  line-height: 1.32;
  color: var(--fg);
}

.callout-formula {
  font-family: var(--font-mono);
  font-size: 18px;
  font-weight: 500;
  color: var(--accent-bright);
  background: var(--bg);
  padding: 8px 16px;
  border-radius: 8px;
  border: 1px solid var(--border);
  white-space: nowrap;
}

/* COMPARE */
.compare-grid {
  flex: 1;
  min-height: 0;
  display: grid;
  gap: 24px;
  align-items: stretch;
}
.compare-2 { grid-template-columns: 1fr 1fr; }
.compare-3 { grid-template-columns: 1fr 1fr 1fr; }

.compare-col {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 22px 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-height: 0;
}

.compare-head {
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
}

.compare-eyebrow {
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.compare-title {
  font-family: var(--font-display);
  font-size: 34px;
  font-weight: 600;
  line-height: 1.08;
  color: var(--fg);
  margin-top: 4px;
}

.compare-sub {
  font-size: 17px;
  color: var(--fg-muted);
  margin-top: 4px;
}

.compare-diagram {
  height: 220px;
  flex-shrink: 0;
  background: rgba(11, 17, 27, 0.55);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 8px;
}

.compare-diagram svg {
  width: 100%;
  height: 100%;
}

.compare-footer {
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid rgba(38, 54, 77, 0.7);
  font-family: var(--font-mono);
  font-size: 14px;
  color: var(--fg-2);
}

/* TABLES */
.matrix-body {
  flex: 1;
  min-height: 0;
  display: grid;
  gap: 28px;
  align-items: start;
}
.matrix-with-side { grid-template-columns: 1.38fr 0.62fr; }
.matrix-full { grid-template-columns: 1fr; }

.table-wrap {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  overflow: hidden;
  width: 100%;
}

table.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 18px;
  font-variant-numeric: tabular-nums;
}

table.data-table.compact {
  font-size: 16px;
}

table.data-table th {
  background: var(--surface-elev);
  color: var(--accent-bright);
  font-family: var(--font-mono);
  font-size: 14px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  text-align: left;
  padding: 13px 16px;
  border-bottom: 1px solid var(--border-strong);
}

table.data-table td {
  padding: 11px 16px;
  border-bottom: 1px solid rgba(38, 54, 77, 0.65);
  color: var(--fg-2);
  vertical-align: top;
  line-height: 1.3;
}

table.data-table.compact th { padding: 10px 14px; font-size: 13px; }
table.data-table.compact td { padding: 8px 14px; }

table.data-table tr:last-child td { border-bottom: none; }
table.data-table tr:nth-child(even) td { background: rgba(11, 17, 27, 0.28); }
table.data-table td:first-child { color: var(--fg); font-weight: 600; }
table.data-table td.hl-col { color: var(--accent-bright); font-family: var(--font-mono); font-weight: 500; }
table.data-table td code {
  font-family: var(--font-mono);
  font-size: 0.9em;
  color: var(--fg);
  background: rgba(11, 17, 27, 0.7);
  padding: 1px 6px;
  border-radius: 4px;
}

/* CODE */
.code-card {
  background: #080D15;
  border: 1px solid var(--border);
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.code-bar {
  background: var(--surface-elev);
  border-bottom: 1px solid var(--border);
  padding: 8px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--fg-muted);
  flex-shrink: 0;
}

.code-bar-title {
  color: var(--fg);
  font-weight: 500;
}

.code-pre {
  padding: 14px 18px;
  font-family: var(--font-mono);
  font-size: 16px;
  line-height: 1.42;
  color: var(--fg-2);
  white-space: pre;
  overflow: hidden;
}

.code-pre.compact {
  font-size: 14.5px;
  line-height: 1.35;
  padding: 11px 16px;
}

.tok-kw { color: #E8A435; font-weight: 500; }
.tok-str { color: #63B38E; }
.tok-com { color: #6B778C; font-style: italic; }
.tok-num { color: #D96B52; }
.tok-fn { color: #7EB1E8; }

/* TIMELINE */
.timeline-grid {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  gap: 18px;
  align-items: stretch;
}

.timeline-step {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 20px 22px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 0;
}

.timeline-num-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.timeline-num {
  font-family: var(--font-display);
  font-size: 48px;
  font-weight: 700;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.timeline-title {
  font-family: var(--font-display);
  font-size: 29px;
  font-weight: 600;
  line-height: 1.12;
  color: var(--fg);
}

.timeline-sub {
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--fg-muted);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.timeline-rule {
  height: 1px;
  background: var(--border);
}

.timeline-bullets {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 17px;
  line-height: 1.3;
  color: var(--fg-2);
}

.timeline-bullets li {
  display: flex;
  gap: 9px;
}

.timeline-bullets li::before {
  content: '›';
  color: var(--accent);
  font-family: var(--font-mono);
  font-weight: 600;
}

/* ATLAS */
.atlas-grid {
  flex: 1;
  min-height: 0;
  display: grid;
  gap: 16px;
  align-content: stretch;
}
.atlas-2 { grid-template-columns: repeat(2, 1fr); }
.atlas-3 { grid-template-columns: repeat(3, 1fr); }
.atlas-4 { grid-template-columns: repeat(4, 1fr); }

.atlas-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  min-height: 0;
}

.atlas-card.dense {
  padding: 14px 16px;
  gap: 6px;
}

.atlas-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.atlas-idx {
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.08em;
}

.atlas-cat {
  font-family: var(--font-mono);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  padding: 2px 8px;
  border-radius: 99px;
  border: 1px solid var(--border-strong);
  color: var(--fg-muted);
}

.atlas-title {
  font-family: var(--font-display);
  font-size: 27px;
  font-weight: 600;
  line-height: 1.12;
  color: var(--fg);
}

.atlas-card.dense .atlas-title {
  font-size: 23px;
}

.atlas-summary {
  font-size: 17px;
  line-height: 1.32;
  color: var(--fg-2);
}

.atlas-card.dense .atlas-summary {
  font-size: 15.5px;
  line-height: 1.28;
}

.atlas-tags {
  margin-top: auto;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding-top: 6px;
}

.atlas-tag {
  font-family: var(--font-mono);
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 6px;
  background: rgba(11, 17, 27, 0.65);
  border: 1px solid var(--border);
  color: var(--fg-muted);
}

.side-heading {
  font-family: var(--font-mono);
  font-size: 14px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--accent);
}
`;
}
