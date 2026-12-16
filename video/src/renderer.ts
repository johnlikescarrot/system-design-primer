import {
  BulletItem,
  CalloutBox,
  ChapterDef,
  ChapterTiming,
  CodeBlock,
  SceneDef,
  StatItem,
  TableSpec,
} from './types.ts';
import { buildStylesheet, toneColor, toneText, toneTint } from './theme.ts';
import { esc, renderDiagram } from './diagrams.ts';

let svgCounter = 0;
function nextUid(prefix: string): string {
  svgCounter += 1;
  return `${prefix}-${svgCounter}`;
}

function highlightCode(code: string, lang?: string): string {
  let tokenRe: RegExp;
  if (lang === 'http' || lang === 'bash') {
    tokenRe = /(#[^\n]*)|("(?:[^"\\]|\\.)*")|\b(GET|POST|PUT|PATCH|DELETE|curl|HTTPS?)\b/g;
  } else if (lang === 'sql') {
    tokenRe =
      /(--[^\n]*)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")|\b(CREATE|TABLE|NOT NULL|AUTO_INCREMENT|PRIMARY KEY|FOREIGN KEY|REFERENCES|INDEX|SELECT|FROM|WHERE|UPDATE|SET|INT|CHAR|VARCHAR|DATETIME|DATE|DECIMAL|TEXT|BIGINT)\b/g;
  } else {
    tokenRe =
      /(#[^\n]*)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")|(@property|@abstractmethod|\b(?:class|def|return|if|elif|else|for|in|while|yield|import|from|pass|None|True|False|self|not|and|or|raise|super)\b)/g;
  }
  let out = '';
  let last = 0;
  for (const m of code.matchAll(tokenRe)) {
    const idx = m.index ?? 0;
    if (idx > last) out += esc(code.slice(last, idx));
    if (m[1]) out += `<span class="tok-com">${esc(m[1])}</span>`;
    else if (m[2]) out += `<span class="tok-str">${esc(m[2])}</span>`;
    else if (m[3]) out += `<span class="tok-kw">${esc(m[3])}</span>`;
    else out += esc(m[0]);
    last = idx + m[0].length;
  }
  if (last < code.length) out += esc(code.slice(last));
  return out;
}

function renderCode(cb: CodeBlock): string {
  return `<div class="code-card an-card">
    <div class="code-bar">
      <span class="code-bar-title">${esc(cb.title)}</span>
      <span>${esc((cb.language ?? 'text').toUpperCase())}</span>
    </div>
    <pre class="code-pre${cb.compact ? ' compact' : ''}">${highlightCode(cb.code.trim(), cb.language)}</pre>
  </div>`;
}

function renderStats(stats: StatItem[]): string {
  return `<div class="stats-row">${stats
    .map(
      (s) => `<div class="stat-card an-card">
      <div class="stat-val" style="color:${toneText(s.tone ?? 'accent')}">${esc(s.value)}</div>
      <div class="stat-lbl">${esc(s.label)}</div>
      ${s.detail ? `<div class="stat-det">${esc(s.detail)}</div>` : ''}
    </div>`,
    )
    .join('')}</div>`;
}

function renderBullets(items: BulletItem[], compact = false): string {
  return `<ul class="bullet-list">${items
    .map(
      (b) => `<li class="bullet-item${compact ? ' compact' : ''} an-bullet">
      <span class="bullet-mark" style="background:${b.tone && b.tone !== 'neutral' ? toneColor(b.tone) : toneColor('accent')}"></span>
      <div>${b.lead ? `<span class="bullet-lead">${esc(b.lead)}</span> ` : ''}${esc(b.text)}${
        b.tag
          ? `<span class="pill" style="border-color:${toneColor(b.tone)};color:${toneText(b.tone)};background:${toneTint(b.tone)}">${esc(b.tag)}</span>`
          : ''
      }</div>
    </li>`,
    )
    .join('')}</ul>`;
}

function renderCallout(c: CalloutBox): string {
  const col = toneColor(c.tone ?? 'accent');
  return `<div class="callout an-callout" style="border-color:${col};background:${toneTint(c.tone ?? 'accent').replace('0.13', '0.09')}">
    <div>
      ${c.label ? `<div class="callout-label" style="color:${toneText(c.tone ?? 'accent')}">${esc(c.label)}</div>` : ''}
      <div class="callout-text">${esc(c.text)}</div>
    </div>
    ${c.formula ? `<div class="callout-formula">${esc(c.formula)}</div>` : ''}
  </div>`;
}

function renderCellText(cell: string): string {
  return esc(cell).replace(/`([^`]+)`/g, '<code>$1</code>');
}

function renderTable(t: TableSpec): string {
  return `<div class="table-wrap an-card">
    <table class="data-table${t.compact ? ' compact' : ''}">
      ${
        t.colWidths
          ? `<colgroup>${t.colWidths.map((w) => `<col style="width:${w}">`).join('')}</colgroup>`
          : ''
      }
      <thead><tr>${t.headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${t.rows
        .map(
          (r) =>
            `<tr>${r
              .map((c, idx) => `<td${t.highlightCol === idx ? ' class="hl-col"' : ''}>${renderCellText(c)}</td>`)
              .join('')}</tr>`,
        )
        .join('')}</tbody>
    </table>
  </div>`;
}

function renderHead(eyebrow: string, title: string, subtitle?: string): string {
  return `<div class="scene-head">
    <div class="eyebrow an-eyebrow"><span class="eyebrow-line an-line"></span>${esc(eyebrow)}</div>
    <h1 class="h1-scene an-title">${esc(title)}</h1>
    ${subtitle ? `<p class="scene-sub an-sub">${esc(subtitle)}</p>` : ''}
    <div class="head-rule an-line"></div>
  </div>`;
}

function renderSceneBody(scene: SceneDef): string {
  const L = scene.layout;
  const uid = nextUid(scene.id);

  switch (L.kind) {
    case 'hero':
      return `<div class="ghost-type">${esc(L.ghost)}</div>
        <div class="hero-wrap">
          <div class="hero-left">
            <div class="eyebrow an-eyebrow"><span class="eyebrow-line an-line"></span>${esc(L.eyebrow)}</div>
            <h1 class="hero-title an-title">${esc(L.title)}${L.titleItalic ? `<em>${esc(L.titleItalic)}</em>` : ''}</h1>
            <div class="hero-rule an-line"></div>
            <p class="hero-sub an-sub">${esc(L.subtitle)}</p>
            <div class="hero-tagline an-sub">${esc(L.tagline)}</div>
            <div class="hero-footer an-sub">${esc(L.footerNote)}</div>
          </div>
          <div class="hero-rail">
            ${L.stats
              .map(
                (s) => `<div class="hero-stat an-card">
                <div class="hero-stat-val" style="color:${toneText(s.tone ?? 'accent')}">${esc(s.value)}</div>
                <div class="hero-stat-meta">
                  <div class="hero-stat-lbl">${esc(s.label)}</div>
                  ${s.detail ? `<div class="hero-stat-det">${esc(s.detail)}</div>` : ''}
                </div>
              </div>`,
              )
              .join('')}
          </div>
        </div>`;

    case 'chapter':
      return `<div class="ghost-type">${esc(L.ghost)}</div>
        <div class="chapter-wrap">
          <div>
            <div class="eyebrow an-eyebrow"><span class="eyebrow-line an-line"></span>${esc(L.eyebrow)}</div>
            <h1 class="chapter-title an-title">${esc(L.title)}</h1>
            <div class="hero-rule an-line" style="margin-top:20px"></div>
            <p class="chapter-sub an-sub">${esc(L.subtitle)}</p>
            <div class="chapter-outline">
              ${L.outline
                .map(
                  (it, i) => `<div class="chapter-outline-item an-bullet">
                  <span class="chapter-outline-idx">${String(i + 1).padStart(2, '0')}</span>
                  <span>${esc(it)}</span>
                </div>`,
                )
                .join('')}
            </div>
          </div>
          <div class="chapter-num-big an-title">${esc(L.number)}</div>
        </div>`;

    case 'split': {
      const ratioCls = `ratio-${L.ratio ?? '45-55'}`;
      const textCol = `<div class="col-stack">
        ${L.stats ? renderStats(L.stats) : ''}
        ${L.bullets ? renderBullets(L.bullets, L.bullets.length >= 6) : ''}
        ${L.table ? renderTable(L.table) : ''}
        ${L.code ? renderCode(L.code) : ''}
        ${L.callout ? renderCallout(L.callout) : ''}
      </div>`;
      const diagCol = `<div class="diagram-panel an-diagram">
        ${renderDiagram(L.diagram, uid)}
        ${L.diagram.caption ? `<div class="diagram-caption"><span>${esc(L.diagram.caption)}</span><span>FIG · ${esc(scene.id.toUpperCase())}</span></div>` : ''}
      </div>`;
      return `${L.ghost ? `<div class="ghost-type">${esc(L.ghost)}</div>` : ''}
        ${renderHead(L.eyebrow, L.title, L.subtitle)}
        <div class="split-grid ${ratioCls}">
          ${L.diagramSide === 'left' ? diagCol + textCol : textCol + diagCol}
        </div>
        ${L.bottomStrip ? renderStats(L.bottomStrip) : ''}`;
    }

    case 'diagram-focus':
      return `${L.ghost ? `<div class="ghost-type">${esc(L.ghost)}</div>` : ''}
        ${renderHead(L.eyebrow, L.title, L.subtitle)}
        <div class="diagram-focus-main">
          <div class="diagram-panel an-diagram" style="flex:1">
            ${renderDiagram(L.diagram, uid)}
            ${L.diagram.caption ? `<div class="diagram-caption"><span>${esc(L.diagram.caption)}</span><span>ARCHITECTURE · ${esc(scene.id.toUpperCase())}</span></div>` : ''}
          </div>
          <div class="bottom-strip">
            ${L.strip
              .map(
                (c) => `<div class="strip-cell an-card" style="border-color:${c.tone && c.tone !== 'neutral' ? toneColor(c.tone) : '#26364D'}">
                <div class="strip-label" style="color:${toneText(c.tone ?? 'accent')}">${esc(c.label)}</div>
                <div class="strip-value">${esc(c.value)}</div>
              </div>`,
              )
              .join('')}
          </div>
        </div>`;

    case 'compare':
      return `${L.ghost ? `<div class="ghost-type">${esc(L.ghost)}</div>` : ''}
        ${renderHead(L.eyebrow, L.title, L.subtitle)}
        <div class="compare-grid compare-${L.columns.length}">
          ${L.columns
            .map((col, idx) => {
              const c = toneColor(col.tone ?? (idx === 0 ? 'slate' : 'accent'));
              return `<div class="compare-col an-card" style="border-color:${c}">
                <div class="compare-head">
                  ${col.eyebrow ? `<div class="compare-eyebrow" style="color:${toneText(col.tone ?? 'accent')}">${esc(col.eyebrow)}</div>` : ''}
                  <div class="compare-title">${esc(col.title)}</div>
                  ${col.subtitle ? `<div class="compare-sub">${esc(col.subtitle)}</div>` : ''}
                </div>
                ${col.diagram ? `<div class="compare-diagram">${renderDiagram(col.diagram, nextUid(scene.id))}</div>` : ''}
                ${col.stats ? renderStats(col.stats) : ''}
                ${renderBullets(col.bullets, L.columns.length === 3 || col.bullets.length >= 6)}
                ${col.code ? renderCode(col.code) : ''}
                ${col.footer ? `<div class="compare-footer">${esc(col.footer)}</div>` : ''}
              </div>`;
            })
            .join('')}
        </div>
        ${L.callout ? renderCallout(L.callout) : ''}`;

    case 'matrix':
      return `${L.ghost ? `<div class="ghost-type">${esc(L.ghost)}</div>` : ''}
        ${renderHead(L.eyebrow, L.title, L.subtitle)}
        <div class="matrix-body ${L.side ? 'matrix-with-side' : 'matrix-full'}">
          <div class="col-stack" style="justify-content:flex-start">
            ${renderTable(L.table)}
            ${L.secondaryTable ? renderTable(L.secondaryTable) : ''}
          </div>
          ${
            L.side
              ? `<div class="col-stack" style="justify-content:flex-start">
              ${L.side.heading ? `<div class="side-heading">${esc(L.side.heading)}</div>` : ''}
              ${L.side.stats ? renderStats(L.side.stats) : ''}
              ${L.side.bullets ? renderBullets(L.side.bullets, true) : ''}
              ${L.side.code ? renderCode(L.side.code) : ''}
              ${L.side.callouts ? L.side.callouts.map(renderCallout).join('') : ''}
            </div>`
              : ''
          }
        </div>
        ${L.callout ? renderCallout(L.callout) : ''}`;

    case 'chart':
      return `${L.ghost ? `<div class="ghost-type">${esc(L.ghost)}</div>` : ''}
        ${renderHead(L.eyebrow, L.title, L.subtitle)}
        <div class="split-grid" style="grid-template-columns: 1.52fr 0.62fr">
          <div class="diagram-panel an-diagram">
            ${renderDiagram(L.diagram, uid)}
            ${L.diagram.caption ? `<div class="diagram-caption"><span>${esc(L.diagram.caption)}</span><span>LOG SCALE · ${esc(scene.id.toUpperCase())}</span></div>` : ''}
          </div>
          <div class="col-stack" style="justify-content:flex-start">
            ${L.sideHeading ? `<div class="side-heading">${esc(L.sideHeading)}</div>` : ''}
            ${L.stats ? renderStats(L.stats) : ''}
            ${L.bullets ? renderBullets(L.bullets, true) : ''}
            ${L.callout ? renderCallout(L.callout) : ''}
          </div>
        </div>`;

    case 'timeline':
      return `${L.ghost ? `<div class="ghost-type">${esc(L.ghost)}</div>` : ''}
        ${renderHead(L.eyebrow, L.title, L.subtitle)}
        ${L.diagram ? `<div class="diagram-panel an-diagram" style="height:245px;flex:none">${renderDiagram(L.diagram, uid)}</div>` : ''}
        <div class="timeline-grid">
          ${L.steps
            .map(
              (st) => `<div class="timeline-step an-card" style="border-color:${toneColor(st.tone ?? 'neutral')}">
              <div class="timeline-num-row">
                <span class="timeline-num" style="color:${toneText(st.tone ?? 'accent')}">${esc(st.num)}</span>
                ${st.tag ? `<span class="atlas-cat">${esc(st.tag)}</span>` : ''}
              </div>
              <div class="timeline-title">${esc(st.title)}</div>
              ${st.subtitle ? `<div class="timeline-sub">${esc(st.subtitle)}</div>` : ''}
              <div class="timeline-rule"></div>
              <ul class="timeline-bullets">${st.bullets.map((b) => `<li><span>${esc(b)}</span></li>`).join('')}</ul>
            </div>`,
            )
            .join('')}
        </div>
        ${L.callout ? renderCallout(L.callout) : ''}`;

    case 'atlas':
      return `${L.ghost ? `<div class="ghost-type">${esc(L.ghost)}</div>` : ''}
        ${renderHead(L.eyebrow, L.title, L.subtitle)}
        <div class="atlas-grid atlas-${L.cols}">
          ${L.cards
            .map(
              (c) => `<div class="atlas-card${L.dense ? ' dense' : ''} an-card" style="border-color:${c.tone && c.tone !== 'neutral' ? toneColor(c.tone) : '#26364D'}">
              <div class="atlas-top">
                <span class="atlas-idx" style="color:${toneText(c.tone ?? 'accent')}">${esc(c.index ?? '')}</span>
                ${c.category ? `<span class="atlas-cat">${esc(c.category)}</span>` : ''}
              </div>
              <div class="atlas-title">${esc(c.title)}</div>
              <div class="atlas-summary">${esc(c.summary)}</div>
              ${c.tags?.length ? `<div class="atlas-tags">${c.tags.map((t) => `<span class="atlas-tag">${esc(t)}</span>`).join('')}</div>` : ''}
            </div>`,
            )
            .join('')}
        </div>
        ${L.callout ? renderCallout(L.callout) : ''}`;

    case 'code-split':
      return `${L.ghost ? `<div class="ghost-type">${esc(L.ghost)}</div>` : ''}
        ${renderHead(L.eyebrow, L.title, L.subtitle)}
        <div class="split-grid ratio-${L.ratio ?? '50-50'}">
          <div class="col-stack" style="justify-content:flex-start">
            ${L.codes.map(renderCode).join('')}
          </div>
          <div class="col-stack" style="justify-content:flex-start">
            ${L.stats ? renderStats(L.stats) : ''}
            ${L.diagram ? `<div class="diagram-panel an-diagram" style="flex:1;min-height:240px">${renderDiagram(L.diagram, uid)}</div>` : ''}
            ${L.bullets ? renderBullets(L.bullets, true) : ''}
            ${L.callout ? renderCallout(L.callout) : ''}
          </div>
        </div>`;
  }
}

export interface CompileOptions {
  chapter: ChapterDef;
  timing: ChapterTiming;
  totalChapters: number;
  totalScenesBefore: number;
  totalScenesAll: number;
  fontFacesCss: string;
  audioFilename?: string; // relative e.g. 'audio.mp3'
  fps: number;
}

export function compileChapterHtml(opts: CompileOptions): string {
  const { chapter, timing, totalChapters, totalScenesBefore, totalScenesAll, fontFacesCss, audioFilename, fps } = opts;
  const css = buildStylesheet(fontFacesCss);
  const chTag = `CH ${String(chapter.index).padStart(2, '0')} / ${String(totalChapters).padStart(2, '0')}`;

  const scenesHtml = chapter.scenes
    .map((scene, idx) => {
      const st = timing.scenes[idx]!;
      const globalIdx = totalScenesBefore + idx + 1;
      const pct = Math.min(100, Math.round((globalIdx / totalScenesAll) * 1000) / 10);
      const captionsHtml = st.captions
        .map((cue) => `<div id="cap-${cue.sceneId}-${cue.index}" class="caption-line">${esc(cue.text)}</div>`)
        .join('');
      return `<section
        id="scene-${scene.id}"
        class="clip scene-clip"
        data-start="${st.start.toFixed(3)}"
        data-duration="${st.duration.toFixed(3)}"
        data-track-index="3"
      >
        <header class="topbar">
          <div class="topbar-left">
            <span class="topbar-dot"></span>
            <span class="topbar-ch">${chTag}</span>
            <span class="topbar-sep">·</span>
            <span>${esc(chapter.shortTitle)}</span>
            <span class="topbar-sep">·</span>
            <span style="color:#C6C3B6">${esc(scene.label)}</span>
          </div>
          <div class="topbar-right">
            <span>THE SYSTEM DESIGN PRIMER</span>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
            <span>${String(globalIdx).padStart(2, '0')} / ${totalScenesAll}</span>
          </div>
        </header>
        <main class="scene-content">
          ${renderSceneBody(scene)}
        </main>
        <footer class="caption-zone">
          <div class="caption-box">${captionsHtml}</div>
        </footer>
      </section>`;
    })
    .join('\n');

  const audioHtml = audioFilename
    ? `<audio id="narration-${chapter.slug}" class="clip" src="./${esc(audioFilename)}" data-start="${timing.audioOffset.toFixed(3)}" data-duration="${timing.audioDuration.toFixed(3)}" data-track-index="4" data-volume="1"></audio>`
    : '';

  // Build GSAP timeline choreography in real seconds (OpenDesign single-clock contract)
  // Static stillness during reading holds allows HyperFrames static-dedup to reuse identical frames rapidly.
  const easeSets = [
    { title: 'expo.out', card: 'power3.out', line: 'quart.out', dx: -24, dy: 28 },
    { title: 'quart.out', card: 'circ.out', line: 'power2.out', dx: 24, dy: 22 },
    { title: 'power4.out', card: 'back.out(1.15)', line: 'expo.out', dx: 0, dy: 34 },
    { title: 'circ.out', card: 'power3.out', line: 'power3.out', dx: -18, dy: 20 },
  ];

  const tweenLines: string[] = [];
  tweenLines.push(`// OpenDesign single-clock contract: pin master timeline duration === data-duration (${timing.totalDuration.toFixed(3)}s)`);
  tweenLines.push(`tl.to({}, { duration: ${timing.totalDuration.toFixed(3)}, ease: "none" }, 0);`);

  chapter.scenes.forEach((scene, idx) => {
    const st = timing.scenes[idx]!;
    const t0 = st.start;
    const dur = st.duration;
    const ez = easeSets[(chapter.index + idx) % easeSets.length]!;
    const sel = `#scene-${scene.id}`;

    // Scene container crisp entrance (offset 0.08s from t0 for first scene, smooth 0.22s for subsequent)
    const enterDelay = idx === 0 ? 0.08 : 0.04;
    tweenLines.push(`{`);
    tweenLines.push(`  const s = document.querySelector("${sel}");`);
    tweenLines.push(`  if (s) {`);
    tweenLines.push(`    const ey = s.querySelectorAll(".an-eyebrow");`);
    tweenLines.push(`    const ti = s.querySelectorAll(".an-title");`);
    tweenLines.push(`    const su = s.querySelectorAll(".an-sub");`);
    tweenLines.push(`    const li = s.querySelectorAll(".an-line");`);
    tweenLines.push(`    const ca = s.querySelectorAll(".an-card");`);
    tweenLines.push(`    const bu = s.querySelectorAll(".an-bullet");`);
    tweenLines.push(`    const dg = s.querySelectorAll(".an-diagram");`);
    tweenLines.push(`    const co = s.querySelectorAll(".an-callout");`);
    tweenLines.push(`    const bars = s.querySelectorAll(".dg-bar-fill");`);
    tweenLines.push(`    if (ey.length) tl.from(ey, { x: ${ez.dx}, opacity: 0, duration: 0.36, ease: "power2.out" }, ${(t0 + enterDelay).toFixed(3)});`);
    tweenLines.push(`    if (li.length) tl.from(li, { scaleX: 0, duration: 0.48, ease: "${ez.line}" }, ${(t0 + enterDelay + 0.04).toFixed(3)});`);
    tweenLines.push(`    if (ti.length) tl.from(ti, { y: ${ez.dy}, opacity: 0, duration: 0.52, ease: "${ez.title}" }, ${(t0 + enterDelay + 0.08).toFixed(3)});`);
    tweenLines.push(`    if (su.length) tl.from(su, { y: 18, opacity: 0, duration: 0.40, stagger: 0.06, ease: "power2.out" }, ${(t0 + enterDelay + 0.20).toFixed(3)});`);
    tweenLines.push(`    if (dg.length) tl.from(dg, { scale: 0.97, opacity: 0, duration: 0.50, ease: "power3.out" }, ${(t0 + enterDelay + 0.26).toFixed(3)});`);
    tweenLines.push(`    if (bars.length) tl.from(bars, { scaleX: 0, duration: 0.55, stagger: 0.035, ease: "expo.out" }, ${(t0 + enterDelay + 0.38).toFixed(3)});`);
    tweenLines.push(`    if (ca.length) tl.from(ca, { y: 20, opacity: 0, duration: 0.42, stagger: { amount: 0.32, from: "start" }, ease: "${ez.card}" }, ${(t0 + enterDelay + 0.30).toFixed(3)});`);
    tweenLines.push(`    if (bu.length) tl.from(bu, { x: -16, opacity: 0, duration: 0.36, stagger: { amount: 0.36, from: "start" }, ease: "power2.out" }, ${(t0 + enterDelay + 0.36).toFixed(3)});`);
    tweenLines.push(`    if (co.length) tl.from(co, { y: 14, opacity: 0, duration: 0.36, ease: "power2.out" }, ${(t0 + enterDelay + 0.55).toFixed(3)});`);

    // Progressive diagram step groups if present
    tweenLines.push(`    for (let stp = 1; stp <= 2; stp++) {`);
    tweenLines.push(`      const grp = s.querySelectorAll(".dg-step-" + stp);`);
    tweenLines.push(`      if (grp.length) tl.from(grp, { opacity: 0, y: 10, duration: 0.42, ease: "power2.out" }, ${(t0 + Math.min(dur * 0.38, 4.2)).toFixed(3)} + (stp - 1) * ${(Math.min(dur * 0.28, 3.0)).toFixed(3)});`);
    tweenLines.push(`    }`);

    // Synchronized instant-swap caption cues (crisp broadcast readability + static-dedup friendly)
    for (const cue of st.captions) {
      const cStart = Math.max(t0, cue.start);
      const cEnd = Math.min(t0 + dur - 0.16, cue.end);
      if (cEnd > cStart + 0.08) {
        tweenLines.push(`    tl.set("#cap-${cue.sceneId}-${cue.index}", { opacity: 1 }, ${cStart.toFixed(3)});`);
        tweenLines.push(`    tl.set("#cap-${cue.sceneId}-${cue.index}", { opacity: 0 }, ${cEnd.toFixed(3)});`);
      }
    }

    // Crisp asymmetric exit (shorter than entrance)
    const exitStart = t0 + dur - 0.24;
    if (exitStart > t0 + 1.0) {
      tweenLines.push(`    tl.to(s, { opacity: 0, duration: 0.20, ease: "power2.in" }, ${exitStart.toFixed(3)});`);
    }
    tweenLines.push(`  }`);
    tweenLines.push(`}`);
  });

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="od-motion-output" content="video" />
    <meta name="viewport" content="width=1920, height=1080" />
    <title>${esc(chapter.title)} — The System Design Primer</title>
    <script src="./gsap.min.js"></script>
    <style>
${css}
    </style>
  </head>
  <body>
    <div
      id="root"
      data-composition-id="main"
      data-start="0"
      data-duration="${timing.totalDuration.toFixed(3)}"
      data-width="1920"
      data-height="1080"
      data-fps="${fps}"
    >
      <div id="bg-stage-${chapter.slug}" class="clip bg-stage" data-start="0" data-duration="${timing.totalDuration.toFixed(3)}" data-track-index="0"></div>
      <div id="bg-grid-${chapter.slug}" class="clip bg-grid" data-start="0" data-duration="${timing.totalDuration.toFixed(3)}" data-track-index="1"></div>
      <div id="bg-rule-${chapter.slug}" class="clip bg-frame-rule" data-start="0" data-duration="${timing.totalDuration.toFixed(3)}" data-track-index="2"></div>
${scenesHtml}
${audioHtml}
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      const tl = gsap.timeline({ paused: true });
${tweenLines.map((l) => '      ' + l).join('\n')}
      window.__timelines["main"] = tl;
      // OpenDesign @open-design/contracts single-clock invariant check
      if (Math.abs(tl.timeScale() - 1) > 1e-6 || tl.repeat() !== 0 || tl.delay() !== 0) {
        console.error("[od-contract] Invalid timeline speed/repeat/delay");
      }
    </script>
  </body>
</html>
`;
}

export function formatSrtTime(sec: number): string {
  const clamped = Math.max(0, sec);
  const h = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  const s = Math.floor(clamped % 60);
  const ms = Math.round((clamped - Math.floor(clamped)) * 1000) % 1000;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

export function buildSrt(timings: { offset: number; timing: ChapterTiming }[]): string {
  let seq = 1;
  const blocks: string[] = [];
  for (const { offset, timing } of timings) {
    for (const st of timing.scenes) {
      for (const cue of st.captions) {
        blocks.push(`${seq}\n${formatSrtTime(offset + cue.start)} --> ${formatSrtTime(offset + cue.end)}\n${cue.text}\n`);
        seq += 1;
      }
    }
  }
  return blocks.join('\n');
}
