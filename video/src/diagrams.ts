import { DiagramEdge, DiagramNode, DiagramSpec, NodeKind, Tone } from './types.ts';
import { TOKENS, toneColor, toneText, toneTint } from './theme.ts';

export function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function strokeFor(tone?: Tone): string {
  if (!tone || tone === 'neutral') return '#4A6182';
  return toneColor(tone);
}

function fillFor(tone?: Tone): string {
  switch (tone) {
    case 'accent':
      return '#1D1E22';
    case 'sage':
      return '#102022';
    case 'terracotta':
      return '#22171B';
    case 'slate':
      return '#111E30';
    default:
      return '#141E2E';
  }
}

function kindIcon(kind: NodeKind | undefined, color: string): string {
  switch (kind) {
    case 'client':
      return `<rect x="-8" y="-6" width="16" height="10" rx="1.5" fill="none" stroke="${color}" stroke-width="1.6"/><line x1="-5" y1="7" x2="5" y2="7" stroke="${color}" stroke-width="1.6"/>`;
    case 'dns':
      return `<circle cx="0" cy="0" r="7.5" fill="none" stroke="${color}" stroke-width="1.5"/><ellipse cx="0" cy="0" rx="3.4" ry="7.5" fill="none" stroke="${color}" stroke-width="1.2"/><line x1="-7.5" y1="0" x2="7.5" y2="0" stroke="${color}" stroke-width="1.2"/>`;
    case 'cdn':
      return `<circle cx="0" cy="0" r="7.5" fill="none" stroke="${color}" stroke-width="1.4" stroke-dasharray="2.5 2"/><circle cx="0" cy="0" r="2.2" fill="${color}"/><circle cx="-5.5" cy="-3.5" r="1.5" fill="${color}"/><circle cx="5.5" cy="-3.5" r="1.5" fill="${color}"/><circle cx="0" cy="6" r="1.5" fill="${color}"/>`;
    case 'lb':
      return `<line x1="-8" y1="0" x2="-1" y2="0" stroke="${color}" stroke-width="1.6"/><line x1="-1" y1="0" x2="6.5" y2="-5.5" stroke="${color}" stroke-width="1.6"/><line x1="-1" y1="0" x2="6.5" y2="0" stroke="${color}" stroke-width="1.6"/><line x1="-1" y1="0" x2="6.5" y2="5.5" stroke="${color}" stroke-width="1.6"/><circle cx="-1" cy="0" r="2" fill="${color}"/>`;
    case 'web':
    case 'app':
    case 'service':
      return `<rect x="-7.5" y="-7" width="15" height="5.5" rx="1.2" fill="none" stroke="${color}" stroke-width="1.4"/><rect x="-7.5" y="1.5" width="15" height="5.5" rx="1.2" fill="none" stroke="${color}" stroke-width="1.4"/><circle cx="-4.2" cy="-4.2" r="1" fill="${color}"/><circle cx="-4.2" cy="4.2" r="1" fill="${color}"/>`;
    case 'cache':
      return `<polygon points="1,-8 -6.5,1 -0.5,1 -1.5,8 6.5,-1 0.5,-1" fill="none" stroke="${color}" stroke-width="1.5" stroke-linejoin="round"/>`;
    case 'queue':
      return `<rect x="-8" y="-5" width="16" height="10" rx="1.5" fill="none" stroke="${color}" stroke-width="1.4"/><line x1="-3" y1="-5" x2="-3" y2="5" stroke="${color}" stroke-width="1.3"/><line x1="2.5" y1="-5" x2="2.5" y2="5" stroke="${color}" stroke-width="1.3"/>`;
    case 'worker':
      return `<circle cx="0" cy="0" r="4.5" fill="none" stroke="${color}" stroke-width="1.6"/><line x1="0" y1="-8" x2="0" y2="-5.2" stroke="${color}" stroke-width="1.6"/><line x1="0" y1="5.2" x2="0" y2="8" stroke="${color}" stroke-width="1.6"/><line x1="-8" y1="0" x2="-5.2" y2="0" stroke="${color}" stroke-width="1.6"/><line x1="5.2" y1="0" x2="8" y2="0" stroke="${color}" stroke-width="1.6"/>`;
    case 'sql':
    case 'nosql':
    case 'warehouse':
      return `<ellipse cx="0" cy="-5" rx="7" ry="2.8" fill="none" stroke="${color}" stroke-width="1.5"/><path d="M-7,-5 L-7,5 A7,2.8 0 0,0 7,5 L7,-5" fill="none" stroke="${color}" stroke-width="1.5"/><path d="M-7,0 A7,2.6 0 0,0 7,0" fill="none" stroke="${color}" stroke-width="1.1"/>`;
    case 'object':
      return `<path d="M-6,5 L6,5 L7.5,-2 L-7.5,-2 Z" fill="none" stroke="${color}" stroke-width="1.5"/><path d="M-5,-2 L-3,-6 L3,-6 L5,-2" fill="none" stroke="${color}" stroke-width="1.4"/>`;
    case 'search':
      return `<circle cx="-1.5" cy="-1.5" r="5.5" fill="none" stroke="${color}" stroke-width="1.6"/><line x1="2.8" y1="2.8" x2="7.5" y2="7.5" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/>`;
    default:
      return `<rect x="-6.5" y="-6.5" width="13" height="13" rx="2" fill="none" stroke="${color}" stroke-width="1.5"/>`;
  }
}

function markerDefs(uid: string): string {
  const tones: [Tone, string][] = [
    ['neutral', '#6A82A3'],
    ['accent', TOKENS.accent],
    ['sage', TOKENS.sage],
    ['terracotta', TOKENS.terracotta],
    ['slate', TOKENS.slate],
  ];
  return `<defs>${tones
    .map(
      ([t, c]) =>
        `<marker id="arr-${uid}-${t}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M1,1.5 L8.5,5 L1,8.5 Z" fill="${c}"/></marker>`,
    )
    .join('')}</defs>`;
}

function anchor(n: DiagramNode, side: 'left' | 'right' | 'top' | 'bottom'): [number, number] {
  const w = n.w ?? 160;
  const h = n.h ?? 66;
  if (side === 'left') return [n.x - w / 2, n.y];
  if (side === 'right') return [n.x + w / 2, n.y];
  if (side === 'top') return [n.x, n.y - h / 2];
  return [n.x, n.y + h / 2];
}

function autoSides(a: DiagramNode, b: DiagramNode): ['left' | 'right' | 'top' | 'bottom', 'left' | 'right' | 'top' | 'bottom'] {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (Math.abs(dx) >= Math.abs(dy) * 1.1) {
    return dx >= 0 ? ['right', 'left'] : ['left', 'right'];
  }
  return dy >= 0 ? ['bottom', 'top'] : ['top', 'bottom'];
}

function renderGraph(spec: Extract<DiagramSpec, { type: 'graph' }>, uid: string): string {
  const [vw, vh] = spec.viewBox ?? [1200, 560];
  const byId = new Map(spec.nodes.map((n) => [n.id, n]));

  const groupsSvg = (spec.groups ?? [])
    .map((g) => {
      const col = strokeFor(g.tone);
      const bg = g.tone && g.tone !== 'neutral' ? toneTint(g.tone).replace('0.13', '0.06') : 'rgba(255,255,255,0.015)';
      return `<g class="dg-group">
        <rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="12" fill="${bg}" stroke="${col}" stroke-width="1.3" ${g.dashed ? 'stroke-dasharray="6 5"' : ''} opacity="0.85"/>
        <text x="${g.x + 14}" y="${g.y + 22}" fill="${g.tone && g.tone !== 'neutral' ? toneText(g.tone) : TOKENS.fgMuted}" font-family="IBM Plex Mono, monospace" font-size="12.5" font-weight="600" letter-spacing="0.08em">${esc(g.label.toUpperCase())}</text>
      </g>`;
    })
    .join('');

  const edgesSvg = spec.edges
    .map((e: DiagramEdge) => {
      const a = byId.get(e.from);
      const b = byId.get(e.to);
      if (!a || !b) return '';
      const [defFrom, defTo] = autoSides(a, b);
      const [x1, y1] = anchor(a, e.fromSide ?? defFrom);
      const [x2, y2] = anchor(b, e.toSide ?? defTo);
      const tone: Tone = e.tone ?? 'neutral';
      const col = tone === 'neutral' ? '#6A82A3' : toneColor(tone);
      let d: string;
      let mx: number;
      let my: number;
      if (e.curve) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = Math.hypot(dx, dy) || 1;
        const cx = (x1 + x2) / 2 - (dy / len) * e.curve;
        const cy = (y1 + y2) / 2 + (dx / len) * e.curve;
        d = `M${x1.toFixed(1)},${y1.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
        mx = 0.25 * x1 + 0.5 * cx + 0.25 * x2;
        my = 0.25 * y1 + 0.5 * cy + 0.25 * y2;
      } else {
        d = `M${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)}`;
        mx = (x1 + x2) / 2;
        my = (y1 + y2) / 2;
      }
      const lx = mx + (e.labelOffset?.x ?? 0);
      const ly = my + (e.labelOffset?.y ?? -8);
      const lblW = e.label ? e.label.length * 7.2 + 12 : 0;
      const stepCls = e.step !== undefined ? `dg-step-${e.step}` : 'dg-edge';
      return `<g class="dg-edge ${stepCls}">
        <path d="${d}" fill="none" stroke="${col}" stroke-width="2" ${e.dashed ? 'stroke-dasharray="6 5"' : ''} marker-end="url(#arr-${uid}-${tone})" ${e.bidirectional ? `marker-start="url(#arr-${uid}-${tone})"` : ''}/>
        ${
          e.label
            ? `<rect x="${(lx - lblW / 2).toFixed(1)}" y="${(ly - 11).toFixed(1)}" width="${lblW.toFixed(1)}" height="18" rx="4" fill="#0B111B" stroke="${col}" stroke-opacity="0.35" stroke-width="1"/>
               <text x="${lx.toFixed(1)}" y="${(ly + 2).toFixed(1)}" text-anchor="middle" fill="${tone === 'neutral' ? '#C6C3B6' : toneText(tone)}" font-family="IBM Plex Mono, monospace" font-size="11.5" font-weight="500">${esc(e.label)}</text>`
            : ''
        }
      </g>`;
    })
    .join('');

  const nodesSvg = spec.nodes
    .map((n) => {
      const w = n.w ?? 160;
      const h = n.h ?? 66;
      const x = n.x - w / 2;
      const y = n.y - h / 2;
      const col = strokeFor(n.tone);
      const bg = fillFor(n.tone);
      const hasSub = Boolean(n.sublabel);
      const stepCls = n.step !== undefined ? `dg-step-${n.step}` : '';
      const iconColor = n.tone && n.tone !== 'neutral' ? toneText(n.tone) : TOKENS.accent;
      const textX = n.kind ? x + 40 : n.x;
      const anchorAttr = n.kind ? 'start' : 'middle';
      const labelLines = n.label.split('\n');
      const labelY = hasSub
        ? labelLines.length > 1
          ? n.y - 12
          : n.y - 5
        : labelLines.length > 1
          ? n.y - 6
          : n.y + 5;
      return `<g class="dg-node ${stepCls}">
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w}" height="${h}" rx="10" fill="${bg}" stroke="${col}" stroke-width="1.8"/>
        ${
          n.kind
            ? `<g transform="translate(${(x + 21).toFixed(1)}, ${n.y.toFixed(1)})">${kindIcon(n.kind, iconColor)}</g>`
            : ''
        }
        ${labelLines
          .map(
            (ln, i) =>
              `<text x="${textX.toFixed(1)}" y="${(labelY + i * 17).toFixed(1)}" text-anchor="${anchorAttr}" fill="${TOKENS.fg}" font-family="IBM Plex Sans, sans-serif" font-size="${w < 135 ? 13.5 : 15}" font-weight="600">${esc(ln)}</text>`,
          )
          .join('')}
        ${
          hasSub
            ? `<text x="${textX.toFixed(1)}" y="${(n.y + (labelLines.length > 1 ? 22 : 16)).toFixed(1)}" text-anchor="${anchorAttr}" fill="${TOKENS.fgMuted}" font-family="IBM Plex Mono, monospace" font-size="11.5">${esc(n.sublabel!)}</text>`
            : ''
        }
        ${
          n.badge
            ? `<rect x="${(x + w - n.badge.length * 6.8 - 18).toFixed(1)}" y="${(y - 11).toFixed(1)}" width="${(n.badge.length * 6.8 + 14).toFixed(1)}" height="20" rx="10" fill="${col}"/>
               <text x="${(x + w - (n.badge.length * 6.8 + 14) / 2 - 4).toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="middle" fill="#0B111B" font-family="IBM Plex Mono, monospace" font-size="10.5" font-weight="700">${esc(n.badge)}</text>`
            : ''
        }
      </g>`;
    })
    .join('');

  return `<svg viewBox="0 0 ${vw} ${vh}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">${markerDefs(uid)}${groupsSvg}${edgesSvg}${nodesSvg}</svg>`;
}

function renderCustom(id: Extract<DiagramSpec, { type: 'custom' }>['id'], uid: string): string {
  const m = markerDefs(uid);
  switch (id) {
    case 'perf-scale-quadrant':
      return `<svg viewBox="0 0 820 520" xmlns="http://www.w3.org/2000/svg">${m}
        <text x="410" y="34" text-anchor="middle" fill="${TOKENS.fgMuted}" font-family="IBM Plex Mono,monospace" font-size="14" letter-spacing="0.1em">DIAGNOSIS: PERFORMANCE VS SCALABILITY</text>
        <g class="dg-node">
          <rect x="60" y="64" width="330" height="175" rx="12" fill="#102022" stroke="${TOKENS.sage}" stroke-width="1.8"/>
          <text x="86" y="102" fill="${TOKENS.sage}" font-family="IBM Plex Mono,monospace" font-size="13" font-weight="600">FAST · 1 USER | FAST · HEAVY LOAD</text>
          <text x="86" y="142" fill="${TOKENS.fg}" font-family="Newsreader,serif" font-size="30" font-weight="600">Performant &amp; Scalable</text>
          <text x="86" y="178" fill="${TOKENS.fgSecondary}" font-family="IBM Plex Sans,sans-serif" font-size="16">Throughput grows proportionally</text>
          <text x="86" y="202" fill="${TOKENS.fgSecondary}" font-family="IBM Plex Sans,sans-serif" font-size="16">as hardware resources are added.</text>
        </g>
        <g class="dg-node">
          <rect x="430" y="64" width="330" height="175" rx="12" fill="#1D1E22" stroke="${TOKENS.accent}" stroke-width="1.8"/>
          <text x="456" y="102" fill="${TOKENS.accentBright}" font-family="IBM Plex Mono,monospace" font-size="13" font-weight="600">FAST · 1 USER | SLOW · HEAVY LOAD</text>
          <text x="456" y="142" fill="${TOKENS.fg}" font-family="Newsreader,serif" font-size="30" font-weight="600">Scalability Problem</text>
          <text x="456" y="178" fill="${TOKENS.fgSecondary}" font-family="IBM Plex Sans,sans-serif" font-size="16">Bottlenecks under concurrency:</text>
          <text x="456" y="202" fill="${TOKENS.fgSecondary}" font-family="IBM Plex Sans,sans-serif" font-size="16">add LB, caches, clones, sharding.</text>
        </g>
        <g class="dg-node">
          <rect x="60" y="268" width="330" height="175" rx="12" fill="#22171B" stroke="${TOKENS.terracotta}" stroke-width="1.8"/>
          <text x="86" y="306" fill="${TOKENS.terracotta}" font-family="IBM Plex Mono,monospace" font-size="13" font-weight="600">SLOW · 1 USER | SLOW · HEAVY LOAD</text>
          <text x="86" y="346" fill="${TOKENS.fg}" font-family="Newsreader,serif" font-size="30" font-weight="600">Performance Problem</text>
          <text x="86" y="382" fill="${TOKENS.fgSecondary}" font-family="IBM Plex Sans,sans-serif" font-size="16">Single request is inefficient:</text>
          <text x="86" y="406" fill="${TOKENS.fgSecondary}" font-family="IBM Plex Sans,sans-serif" font-size="16">profile code, SQL indices, I/O.</text>
        </g>
        <g class="dg-node">
          <rect x="430" y="268" width="330" height="175" rx="12" fill="#111E30" stroke="${TOKENS.slate}" stroke-width="1.8"/>
          <text x="456" y="306" fill="${TOKENS.slate}" font-family="IBM Plex Mono,monospace" font-size="13" font-weight="600">LATENCY VS THROUGHPUT</text>
          <text x="456" y="346" fill="${TOKENS.fg}" font-family="Newsreader,serif" font-size="30" font-weight="600">Pipe Analogy</text>
          <line x1="456" y1="376" x2="710" y2="376" stroke="${TOKENS.accent}" stroke-width="2" marker-end="url(#arr-${uid}-accent)"/>
          <text x="456" y="399" fill="${TOKENS.fgSecondary}" font-family="IBM Plex Mono,monospace" font-size="13">Latency = time end-to-end (ms)</text>
          <text x="456" y="421" fill="${TOKENS.fgSecondary}" font-family="IBM Plex Mono,monospace" font-size="13">Throughput = items / sec (RPS)</text>
        </g>
        <text x="410" y="486" text-anchor="middle" fill="${TOKENS.accentBright}" font-family="IBM Plex Mono,monospace" font-size="15">GOAL: MAXIMAL THROUGHPUT WITH ACCEPTABLE LATENCY</text>
      </svg>`;

    case 'cap-triangle':
      return `<svg viewBox="0 0 760 540" xmlns="http://www.w3.org/2000/svg">${m}
        <polygon class="dg-node" points="380,82 140,425 620,425" fill="rgba(232,164,53,0.05)" stroke="${TOKENS.borderStrong}" stroke-width="2.5"/>
        <line x1="380" y1="82" x2="620" y2="425" stroke="${TOKENS.slate}" stroke-width="4"/>
        <line x1="140" y1="425" x2="620" y2="425" stroke="${TOKENS.sage}" stroke-width="4"/>
        <line x1="380" y1="82" x2="140" y2="425" stroke="${TOKENS.terracotta}" stroke-width="2" stroke-dasharray="7 6" opacity="0.55"/>
        <rect x="172" y="216" width="136" height="44" rx="8" fill="#1E1418" stroke="${TOKENS.terracotta}" stroke-dasharray="4 4"/>
        <text x="240" y="236" text-anchor="middle" fill="${TOKENS.terracotta}" font-family="IBM Plex Mono,monospace" font-size="13" font-weight="600">CA (Unrealistic)</text>
        <text x="240" y="252" text-anchor="middle" fill="${TOKENS.fgMuted}" font-family="IBM Plex Mono,monospace" font-size="10.5">No net partitions</text>

        <rect x="462" y="216" width="134" height="48" rx="8" fill="#111E30" stroke="${TOKENS.slate}" stroke-width="1.8"/>
        <text x="529" y="237" text-anchor="middle" fill="${TOKENS.slate}" font-family="IBM Plex Mono,monospace" font-size="15" font-weight="700">CP</text>
        <text x="529" y="255" text-anchor="middle" fill="${TOKENS.fgSecondary}" font-family="IBM Plex Mono,monospace" font-size="11">RDBMS · HBase · ZK</text>

        <rect x="305" y="401" width="150" height="48" rx="8" fill="#102022" stroke="${TOKENS.sage}" stroke-width="1.8"/>
        <text x="380" y="422" text-anchor="middle" fill="${TOKENS.sage}" font-family="IBM Plex Mono,monospace" font-size="15" font-weight="700">AP</text>
        <text x="380" y="440" text-anchor="middle" fill="${TOKENS.fgSecondary}" font-family="IBM Plex Mono,monospace" font-size="11">Cassandra · Dynamo</text>

        <g class="dg-node">
          <circle cx="380" cy="82" r="56" fill="#141E2E" stroke="${TOKENS.accent}" stroke-width="2.5"/>
          <text x="380" y="80" text-anchor="middle" fill="${TOKENS.fg}" font-family="Newsreader,serif" font-size="38" font-weight="700">C</text>
          <text x="380" y="102" text-anchor="middle" fill="${TOKENS.accentBright}" font-family="IBM Plex Mono,monospace" font-size="11.5">CONSISTENCY</text>
        </g>
        <g class="dg-node">
          <circle cx="140" cy="425" r="56" fill="#141E2E" stroke="${TOKENS.sage}" stroke-width="2.5"/>
          <text x="140" y="423" text-anchor="middle" fill="${TOKENS.fg}" font-family="Newsreader,serif" font-size="38" font-weight="700">A</text>
          <text x="140" y="445" text-anchor="middle" fill="${TOKENS.sage}" font-family="IBM Plex Mono,monospace" font-size="11.5">AVAILABILITY</text>
        </g>
        <g class="dg-node">
          <circle cx="620" cy="425" r="56" fill="#1D1E22" stroke="${TOKENS.accent}" stroke-width="2.5"/>
          <text x="620" y="418" text-anchor="middle" fill="${TOKENS.fg}" font-family="Newsreader,serif" font-size="38" font-weight="700">P</text>
          <text x="620" y="438" text-anchor="middle" fill="${TOKENS.accentBright}" font-family="IBM Plex Mono,monospace" font-size="10.5">PARTITION</text>
          <text x="620" y="451" text-anchor="middle" fill="${TOKENS.accentBright}" font-family="IBM Plex Mono,monospace" font-size="10.5">TOLERANCE</text>
        </g>
        <text x="380" y="295" text-anchor="middle" fill="${TOKENS.fgMuted}" font-family="IBM Plex Mono,monospace" font-size="13">PICK AT MOST 2 OF 3</text>
        <text x="380" y="317" text-anchor="middle" fill="${TOKENS.fgSecondary}" font-family="IBM Plex Sans,sans-serif" font-size="15">P is mandatory → choose C or A</text>
        <text x="380" y="514" text-anchor="middle" fill="${TOKENS.fgMuted}" font-family="IBM Plex Mono,monospace" font-size="12.5">CP: wait / timeout error during partition · AP: respond immediately with possibly stale data</text>
      </svg>`;

    case 'consistency-lanes':
      return `<svg viewBox="0 0 1160 400" xmlns="http://www.w3.org/2000/svg">${m}
        ${[
          { y: 65, title: 'WEAK', sub: 'Best-effort · Memcached, VoIP, Video', col: TOKENS.terracotta, r1: 'stale / drop?', r2: 'maybe v2', tag: 'NO GUARANTEE' },
          { y: 195, title: 'EVENTUAL', sub: 'Async replication (ms) · DNS, Email', col: TOKENS.accent, r1: 'v1 (brief lag)', r2: 'v2 (converged)', tag: 'ASYNC MS' },
          { y: 325, title: 'STRONG', sub: 'Sync replication · RDBMS, Filesystems', col: TOKENS.sage, r1: 'blocks → v2', r2: 'v2 (always)', tag: 'SYNC ACID' },
        ]
          .map(
            (l) => `<g class="dg-node">
            <rect x="20" y="${l.y - 45}" width="1120" height="104" rx="12" fill="#111A28" stroke="${l.col}" stroke-opacity="0.5" stroke-width="1.5"/>
            <text x="46" y="${l.y - 6}" fill="${l.col}" font-family="IBM Plex Mono,monospace" font-size="20" font-weight="700">${l.title}</text>
            <text x="46" y="${l.y + 18}" fill="${TOKENS.fgMuted}" font-family="IBM Plex Sans,sans-serif" font-size="14">${l.sub}</text>
            <line x1="340" y1="${l.y + 6}" x2="960" y2="${l.y + 6}" stroke="${TOKENS.borderStrong}" stroke-width="2" marker-end="url(#arr-${uid}-neutral)"/>
            <rect x="355" y="${l.y - 24}" width="128" height="36" rx="7" fill="#1D1E22" stroke="${TOKENS.accent}" stroke-width="1.6"/>
            <text x="419" y="${l.y - 1}" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Mono,monospace" font-size="13" font-weight="600">WRITE x = v2</text>
            <circle cx="419" cy="${l.y + 6}" r="5" fill="${TOKENS.accent}"/>
            <rect x="550" y="${l.y - 24}" width="150" height="36" rx="7" fill="#141E2E" stroke="${l.col}" stroke-width="1.5"/>
            <text x="625" y="${l.y - 1}" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Mono,monospace" font-size="12.5">t+1ms: ${l.r1}</text>
            <circle cx="625" cy="${l.y + 6}" r="5" fill="${l.col}"/>
            <rect x="760" y="${l.y - 24}" width="155" height="36" rx="7" fill="#141E2E" stroke="${l.col}" stroke-width="1.5"/>
            <text x="837" y="${l.y - 1}" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Mono,monospace" font-size="12.5">t+20ms: ${l.r2}</text>
            <circle cx="837" cy="${l.y + 6}" r="5" fill="${l.col}"/>
            <rect x="985" y="${l.y - 16}" width="132" height="32" rx="16" fill="${l.col}" fill-opacity="0.16" stroke="${l.col}" stroke-width="1.2"/>
            <text x="1051" y="${l.y + 5}" text-anchor="middle" fill="${l.col}" font-family="IBM Plex Mono,monospace" font-size="12" font-weight="600">${l.tag}</text>
          </g>`,
          )
          .join('')}
      </svg>`;

    case 'failover-modes':
      return `<svg viewBox="0 0 820 300" xmlns="http://www.w3.org/2000/svg">${m}
        <g class="dg-node">
          <rect x="14" y="14" width="382" height="272" rx="12" fill="#111A28" stroke="${TOKENS.accent}" stroke-opacity="0.5"/>
          <text x="34" y="42" fill="${TOKENS.accentBright}" font-family="IBM Plex Mono,monospace" font-size="14" font-weight="700">ACTIVE - PASSIVE (MASTER-SLAVE)</text>
          <rect x="145" y="64" width="120" height="40" rx="8" fill="#141E2E" stroke="${TOKENS.borderStrong}"/>
          <text x="205" y="89" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Sans,sans-serif" font-size="14" font-weight="600">Traffic / IP</text>
          <line x1="180" y1="104" x2="115" y2="162" stroke="${TOKENS.sage}" stroke-width="2.4" marker-end="url(#arr-${uid}-sage)"/>
          <line x1="230" y1="104" x2="295" y2="162" stroke="${TOKENS.terracotta}" stroke-width="1.8" stroke-dasharray="5 5" marker-end="url(#arr-${uid}-terracotta)"/>
          <text x="285" y="138" fill="${TOKENS.terracotta}" font-family="IBM Plex Mono,monospace" font-size="10.5">failover</text>
          <rect x="48" y="166" width="130" height="62" rx="9" fill="#102022" stroke="${TOKENS.sage}" stroke-width="2"/>
          <text x="113" y="194" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Sans,sans-serif" font-size="15" font-weight="600">Active</text>
          <text x="113" y="214" text-anchor="middle" fill="${TOKENS.sage}" font-family="IBM Plex Mono,monospace" font-size="11">100% traffic</text>
          <rect x="232" y="166" width="130" height="62" rx="9" fill="#141E2E" stroke="${TOKENS.borderStrong}" stroke-dasharray="5 4"/>
          <text x="297" y="194" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Sans,sans-serif" font-size="15" font-weight="600">Passive</text>
          <text x="297" y="214" text-anchor="middle" fill="${TOKENS.fgMuted}" font-family="IBM Plex Mono,monospace" font-size="11">hot / cold standby</text>
          <line x1="178" y1="197" x2="232" y2="197" stroke="${TOKENS.accent}" stroke-width="1.8" stroke-dasharray="3 3" marker-start="url(#arr-${uid}-accent)" marker-end="url(#arr-${uid}-accent)"/>
          <text x="205" y="258" text-anchor="middle" fill="${TOKENS.fgMuted}" font-family="IBM Plex Mono,monospace" font-size="11.5">Heartbeat → takes over IP on loss</text>
        </g>
        <g class="dg-node">
          <rect x="424" y="14" width="382" height="272" rx="12" fill="#111A28" stroke="${TOKENS.sage}" stroke-opacity="0.5"/>
          <text x="444" y="42" fill="${TOKENS.sage}" font-family="IBM Plex Mono,monospace" font-size="14" font-weight="700">ACTIVE - ACTIVE (MASTER-MASTER)</text>
          <rect x="555" y="64" width="120" height="40" rx="8" fill="#141E2E" stroke="${TOKENS.borderStrong}"/>
          <text x="615" y="89" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Sans,sans-serif" font-size="14" font-weight="600">DNS / LB</text>
          <line x1="590" y1="104" x2="525" y2="162" stroke="${TOKENS.sage}" stroke-width="2.4" marker-end="url(#arr-${uid}-sage)"/>
          <line x1="640" y1="104" x2="705" y2="162" stroke="${TOKENS.sage}" stroke-width="2.4" marker-end="url(#arr-${uid}-sage)"/>
          <rect x="458" y="166" width="130" height="62" rx="9" fill="#102022" stroke="${TOKENS.sage}" stroke-width="2"/>
          <text x="523" y="194" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Sans,sans-serif" font-size="15" font-weight="600">Active A</text>
          <text x="523" y="214" text-anchor="middle" fill="${TOKENS.sage}" font-family="IBM Plex Mono,monospace" font-size="11">~50% traffic</text>
          <rect x="642" y="166" width="130" height="62" rx="9" fill="#102022" stroke="${TOKENS.sage}" stroke-width="2"/>
          <text x="707" y="194" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Sans,sans-serif" font-size="15" font-weight="600">Active B</text>
          <text x="707" y="214" text-anchor="middle" fill="${TOKENS.sage}" font-family="IBM Plex Mono,monospace" font-size="11">~50% traffic</text>
          <text x="615" y="258" text-anchor="middle" fill="${TOKENS.fgMuted}" font-family="IBM Plex Mono,monospace" font-size="11.5">Both serve load · DNS knows both IPs</text>
        </g>
      </svg>`;

    case 'dns-hierarchy':
      return renderGraph(
        {
          type: 'graph',
          viewBox: [780, 500],
          nodes: [
            { id: 'c', label: 'Browser / OS', sublabel: 'Local TTL cache', kind: 'client', x: 140, y: 250, w: 185, h: 72, tone: 'accent' },
            { id: 'r', label: 'ISP Resolver', sublabel: 'Recursive lookup', kind: 'dns', x: 390, y: 250, w: 185, h: 72, tone: 'slate' },
            { id: 'root', label: 'Root Server', sublabel: '13 logical (.)', kind: 'dns', x: 645, y: 95, w: 195, h: 66 },
            { id: 'tld', label: 'TLD Server', sublabel: '.com / .org / .io', kind: 'dns', x: 645, y: 250, w: 195, h: 66 },
            { id: 'auth', label: 'Authoritative NS', sublabel: 'Route 53 / Cloudflare', kind: 'dns', x: 645, y: 405, w: 195, h: 66, tone: 'sage' },
          ],
          edges: [
            { from: 'c', to: 'r', label: '1. example.com?', fromSide: 'right', toSide: 'left', curve: -22, tone: 'accent', labelOffset: { y: -12 } },
            { from: 'r', to: 'c', label: '6. 93.184.216.34', fromSide: 'left', toSide: 'right', curve: -22, tone: 'sage', labelOffset: { y: 18 } },
            { from: 'r', to: 'root', label: '2. Ask TLD', bidirectional: true, fromSide: 'top', toSide: 'left', curve: -18 },
            { from: 'r', to: 'tld', label: '3. Ask NS', bidirectional: true },
            { from: 'r', to: 'auth', label: '4-5. A/CNAME', bidirectional: true, fromSide: 'bottom', toSide: 'left', curve: 18, tone: 'sage' },
          ],
        },
        uid,
      );

    case 'l4-vs-l7':
      return `<svg viewBox="0 0 820 340" xmlns="http://www.w3.org/2000/svg">${m}
        <g class="dg-node">
          <rect x="18" y="18" width="784" height="140" rx="12" fill="#111A28" stroke="${TOKENS.slate}" stroke-width="1.6"/>
          <text x="40" y="48" fill="${TOKENS.slate}" font-family="IBM Plex Mono,monospace" font-size="14" font-weight="700">LAYER 4 · TRANSPORT (TCP / UDP · IP + PORT · NAT)</text>
          <rect x="44" y="72" width="160" height="58" rx="8" fill="#141E2E" stroke="${TOKENS.borderStrong}"/>
          <text x="124" y="98" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Mono,monospace" font-size="12.5">10.0.0.8:443</text>
          <text x="124" y="116" text-anchor="middle" fill="${TOKENS.fgMuted}" font-family="IBM Plex Mono,monospace" font-size="11">payload opaque</text>
          <line x1="204" y1="101" x2="310" y2="101" stroke="${TOKENS.slate}" stroke-width="2.2" marker-end="url(#arr-${uid}-slate)"/>
          <rect x="314" y="68" width="170" height="66" rx="9" fill="#111E30" stroke="${TOKENS.slate}" stroke-width="2"/>
          <text x="399" y="98" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Sans,sans-serif" font-size="16" font-weight="600">L4 Load Balancer</text>
          <text x="399" y="118" text-anchor="middle" fill="${TOKENS.slate}" font-family="IBM Plex Mono,monospace" font-size="11">NAT packet forward</text>
          <line x1="484" y1="88" x2="600" y2="82" stroke="${TOKENS.slate}" stroke-width="2" marker-end="url(#arr-${uid}-slate)"/>
          <line x1="484" y1="114" x2="600" y2="122" stroke="${TOKENS.slate}" stroke-width="2" marker-end="url(#arr-${uid}-slate)"/>
          <rect x="604" y="66" width="170" height="32" rx="6" fill="#141E2E" stroke="${TOKENS.borderStrong}"/>
          <text x="689" y="87" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Mono,monospace" font-size="12">Server 1 · :8080</text>
          <rect x="604" y="106" width="170" height="32" rx="6" fill="#141E2E" stroke="${TOKENS.borderStrong}"/>
          <text x="689" y="127" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Mono,monospace" font-size="12">Server 2 · :8080</text>
        </g>
        <g class="dg-node">
          <rect x="18" y="182" width="784" height="140" rx="12" fill="#111A28" stroke="${TOKENS.accent}" stroke-width="1.6"/>
          <text x="40" y="212" fill="${TOKENS.accentBright}" font-family="IBM Plex Mono,monospace" font-size="14" font-weight="700">LAYER 7 · APPLICATION (HTTP · URL + HEADERS + COOKIES)</text>
          <rect x="44" y="236" width="160" height="58" rx="8" fill="#141E2E" stroke="${TOKENS.borderStrong}"/>
          <text x="124" y="261" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Mono,monospace" font-size="11.5">/video · /billing</text>
          <text x="124" y="279" text-anchor="middle" fill="${TOKENS.fgMuted}" font-family="IBM Plex Mono,monospace" font-size="11">TLS terminated</text>
          <line x1="204" y1="265" x2="310" y2="265" stroke="${TOKENS.accent}" stroke-width="2.2" marker-end="url(#arr-${uid}-accent)"/>
          <rect x="314" y="232" width="170" height="66" rx="9" fill="#1D1E22" stroke="${TOKENS.accent}" stroke-width="2"/>
          <text x="399" y="262" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Sans,sans-serif" font-size="16" font-weight="600">L7 Load Balancer</text>
          <text x="399" y="282" text-anchor="middle" fill="${TOKENS.accentBright}" font-family="IBM Plex Mono,monospace" font-size="11">inspect &amp; route</text>
          <line x1="484" y1="252" x2="600" y2="246" stroke="${TOKENS.sage}" stroke-width="2" marker-end="url(#arr-${uid}-sage)"/>
          <line x1="484" y1="278" x2="600" y2="286" stroke="${TOKENS.terracotta}" stroke-width="2" marker-end="url(#arr-${uid}-terracotta)"/>
          <rect x="604" y="230" width="170" height="32" rx="6" fill="#102022" stroke="${TOKENS.sage}"/>
          <text x="689" y="251" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Mono,monospace" font-size="12">Video Pool (/video)</text>
          <rect x="604" y="270" width="170" height="32" rx="6" fill="#22171B" stroke="${TOKENS.terracotta}"/>
          <text x="689" y="291" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Mono,monospace" font-size="12">Billing (Hardened)</text>
        </g>
      </svg>`;

    case 'cache-layers':
      return renderGraph(
        {
          type: 'graph',
          viewBox: [1120, 320],
          nodes: [
            { id: 'c', label: 'Client Cache', sublabel: 'Browser / OS', kind: 'client', x: 110, y: 160, w: 175, h: 78, tone: 'accent', badge: 'TIER 1' },
            { id: 'cdn', label: 'CDN Edge', sublabel: 'Static / PoP', kind: 'cdn', x: 335, y: 160, w: 175, h: 78, tone: 'slate', badge: 'TIER 2' },
            { id: 'web', label: 'Web Server', sublabel: 'Reverse Proxy / Varnish', kind: 'web', x: 560, y: 160, w: 185, h: 78, tone: 'slate', badge: 'TIER 3' },
            { id: 'app', label: 'App Cache', sublabel: 'Redis / Memcached', kind: 'cache', x: 785, y: 160, w: 180, h: 78, tone: 'sage', badge: 'TIER 4' },
            { id: 'db', label: 'DB + Buffer', sublabel: 'Internal DB cache', kind: 'sql', x: 1005, y: 160, w: 175, h: 78, tone: 'neutral', badge: 'TIER 5' },
          ],
          edges: [
            { from: 'c', to: 'cdn', label: 'miss' },
            { from: 'cdn', to: 'web', label: 'miss' },
            { from: 'web', to: 'app', label: 'miss' },
            { from: 'app', to: 'db', label: 'miss', tone: 'terracotta' },
          ],
          groups: [
            { label: '← Lower Latency (~ms) · Higher Distance from Source of Truth          Source of Truth →', x: 16, y: 48, w: 1088, h: 218, dashed: true },
          ],
        },
        uid,
      );

    case 'cache-aside-write-through':
      return `<svg viewBox="0 0 1180 280" xmlns="http://www.w3.org/2000/svg">${m}
        <g class="dg-node">
          <rect x="14" y="14" width="564" height="252" rx="12" fill="#111A28" stroke="${TOKENS.accent}" stroke-opacity="0.5"/>
          <text x="34" y="42" fill="${TOKENS.accentBright}" font-family="IBM Plex Mono,monospace" font-size="14" font-weight="700">CACHE-ASIDE (LAZY LOADING · 3 TRIPS ON MISS)</text>
          <rect x="44" y="128" width="120" height="58" rx="8" fill="#141E2E" stroke="${TOKENS.accent}" stroke-width="1.8"/>
          <text x="104" y="162" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Sans,sans-serif" font-size="16" font-weight="600">App</text>
          <rect x="380" y="66" width="150" height="54" rx="8" fill="#102022" stroke="${TOKENS.sage}" stroke-width="1.8"/>
          <text x="455" y="98" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Sans,sans-serif" font-size="15" font-weight="600">Cache (RAM)</text>
          <rect x="380" y="178" width="150" height="54" rx="8" fill="#141E2E" stroke="${TOKENS.borderStrong}" stroke-width="1.8"/>
          <text x="455" y="210" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Sans,sans-serif" font-size="15" font-weight="600">Database</text>
          <line x1="164" y1="142" x2="376" y2="88" stroke="${TOKENS.sage}" stroke-width="2" marker-end="url(#arr-${uid}-sage)"/>
          <text x="260" y="102" fill="${TOKENS.sage}" font-family="IBM Plex Mono,monospace" font-size="11.5">1. get() → miss</text>
          <line x1="164" y1="168" x2="376" y2="205" stroke="${TOKENS.terracotta}" stroke-width="2" marker-start="url(#arr-${uid}-terracotta)" marker-end="url(#arr-${uid}-terracotta)"/>
          <text x="245" y="210" fill="${TOKENS.terracotta}" font-family="IBM Plex Mono,monospace" font-size="11.5">2. SELECT DB</text>
          <line x1="164" y1="154" x2="376" y2="108" stroke="${TOKENS.accent}" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#arr-${uid}-accent)"/>
          <text x="266" y="144" fill="${TOKENS.accentBright}" font-family="IBM Plex Mono,monospace" font-size="11.5">3. set() + TTL</text>
        </g>
        <g class="dg-node">
          <rect x="602" y="14" width="564" height="252" rx="12" fill="#111A28" stroke="${TOKENS.slate}" stroke-opacity="0.5"/>
          <text x="622" y="42" fill="${TOKENS.slate}" font-family="IBM Plex Mono,monospace" font-size="14" font-weight="700">WRITE-THROUGH (SYNCHRONOUS)</text>
          <rect x="634" y="128" width="120" height="58" rx="8" fill="#141E2E" stroke="${TOKENS.accent}" stroke-width="1.8"/>
          <text x="694" y="162" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Sans,sans-serif" font-size="16" font-weight="600">App</text>
          <rect x="824" y="128" width="130" height="58" rx="8" fill="#102022" stroke="${TOKENS.sage}" stroke-width="1.8"/>
          <text x="889" y="162" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Sans,sans-serif" font-size="15" font-weight="600">Cache</text>
          <rect x="1020" y="128" width="120" height="58" rx="8" fill="#141E2E" stroke="${TOKENS.borderStrong}" stroke-width="1.8"/>
          <text x="1080" y="162" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Sans,sans-serif" font-size="15" font-weight="600">DB</text>
          <line x1="754" y1="157" x2="820" y2="157" stroke="${TOKENS.slate}" stroke-width="2.2" marker-end="url(#arr-${uid}-slate)"/>
          <text x="787" y="144" text-anchor="middle" fill="${TOKENS.slate}" font-family="IBM Plex Mono,monospace" font-size="11">1. write</text>
          <line x1="954" y1="157" x2="1016" y2="157" stroke="${TOKENS.accent}" stroke-width="2.2" marker-end="url(#arr-${uid}-accent)"/>
          <text x="985" y="144" text-anchor="middle" fill="${TOKENS.accentBright}" font-family="IBM Plex Mono,monospace" font-size="11">2. sync</text>
          <path d="M1080,188 Q889,240 694,190" fill="none" stroke="${TOKENS.sage}" stroke-width="1.8" stroke-dasharray="5 4" marker-end="url(#arr-${uid}-sage)"/>
          <text x="889" y="238" text-anchor="middle" fill="${TOKENS.sage}" font-family="IBM Plex Mono,monospace" font-size="11.5">3. return ACK (cache never stale)</text>
        </g>
      </svg>`;

    case 'cache-write-behind-refresh':
      return `<svg viewBox="0 0 1180 260" xmlns="http://www.w3.org/2000/svg">${m}
        <g class="dg-node">
          <rect x="14" y="14" width="564" height="232" rx="12" fill="#111A28" stroke="${TOKENS.terracotta}" stroke-opacity="0.5"/>
          <text x="34" y="42" fill="${TOKENS.terracotta}" font-family="IBM Plex Mono,monospace" font-size="14" font-weight="700">WRITE-BEHIND / WRITE-BACK (ASYNC)</text>
          <rect x="46" y="114" width="115" height="56" rx="8" fill="#141E2E" stroke="${TOKENS.accent}" stroke-width="1.8"/>
          <text x="103" y="147" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Sans,sans-serif" font-size="15" font-weight="600">App</text>
          <rect x="235" y="114" width="130" height="56" rx="8" fill="#102022" stroke="${TOKENS.sage}" stroke-width="1.8"/>
          <text x="300" y="147" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Sans,sans-serif" font-size="15" font-weight="600">Cache</text>
          <rect x="435" y="114" width="115" height="56" rx="8" fill="#141E2E" stroke="${TOKENS.borderStrong}" stroke-width="1.8"/>
          <text x="492" y="147" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Sans,sans-serif" font-size="15" font-weight="600">DB</text>
          <line x1="161" y1="132" x2="231" y2="132" stroke="${TOKENS.accent}" stroke-width="2" marker-end="url(#arr-${uid}-accent)"/>
          <line x1="231" y1="154" x2="161" y2="154" stroke="${TOKENS.sage}" stroke-width="2" marker-end="url(#arr-${uid}-sage)"/>
          <text x="196" y="122" text-anchor="middle" fill="${TOKENS.accentBright}" font-family="IBM Plex Mono,monospace" font-size="11">1. write</text>
          <text x="196" y="174" text-anchor="middle" fill="${TOKENS.sage}" font-family="IBM Plex Mono,monospace" font-size="11">fast ACK</text>
          <line x1="365" y1="142" x2="431" y2="142" stroke="${TOKENS.terracotta}" stroke-width="2" stroke-dasharray="6 4" marker-end="url(#arr-${uid}-terracotta)"/>
          <text x="398" y="128" text-anchor="middle" fill="${TOKENS.terracotta}" font-family="IBM Plex Mono,monospace" font-size="11">2. async</text>
          <text x="296" y="218" text-anchor="middle" fill="${TOKENS.fgMuted}" font-family="IBM Plex Mono,monospace" font-size="11.5">Risk: data loss if cache crashes before flush</text>
        </g>
        <g class="dg-node">
          <rect x="602" y="14" width="564" height="232" rx="12" fill="#111A28" stroke="${TOKENS.sage}" stroke-opacity="0.5"/>
          <text x="622" y="42" fill="${TOKENS.sage}" font-family="IBM Plex Mono,monospace" font-size="14" font-weight="700">REFRESH-AHEAD (PROACTIVE PRE-EXPIRY)</text>
          <rect x="634" y="114" width="115" height="56" rx="8" fill="#141E2E" stroke="${TOKENS.accent}" stroke-width="1.8"/>
          <text x="691" y="147" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Sans,sans-serif" font-size="15" font-weight="600">App</text>
          <rect x="822" y="114" width="136" height="56" rx="8" fill="#102022" stroke="${TOKENS.sage}" stroke-width="1.8"/>
          <text x="890" y="140" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Sans,sans-serif" font-size="15" font-weight="600">Cache</text>
          <text x="890" y="158" text-anchor="middle" fill="${TOKENS.sage}" font-family="IBM Plex Mono,monospace" font-size="10.5">TTL near 0</text>
          <rect x="1024" y="114" width="115" height="56" rx="8" fill="#141E2E" stroke="${TOKENS.borderStrong}" stroke-width="1.8"/>
          <text x="1081" y="147" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Sans,sans-serif" font-size="15" font-weight="600">DB</text>
          <line x1="749" y1="142" x2="818" y2="142" stroke="${TOKENS.sage}" stroke-width="2" marker-start="url(#arr-${uid}-sage)" marker-end="url(#arr-${uid}-sage)"/>
          <text x="783" y="128" text-anchor="middle" fill="${TOKENS.sage}" font-family="IBM Plex Mono,monospace" font-size="11">hit!</text>
          <path d="M958,132 Q991,96 1020,132" fill="none" stroke="${TOKENS.accent}" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#arr-${uid}-accent)"/>
          <text x="991" y="102" text-anchor="middle" fill="${TOKENS.accentBright}" font-family="IBM Plex Mono,monospace" font-size="11">auto refresh</text>
          <text x="884" y="218" text-anchor="middle" fill="${TOKENS.fgMuted}" font-family="IBM Plex Mono,monospace" font-size="11.5">Wins if hot keys are accurately predicted</text>
        </g>
      </svg>`;

    case 'rpc-flow':
      return renderGraph(
        {
          type: 'graph',
          viewBox: [820, 340],
          groups: [
            { label: 'Client Address Space', x: 24, y: 24, w: 320, h: 292, tone: 'slate', dashed: true },
            { label: 'Server Address Space', x: 476, y: 24, w: 320, h: 292, tone: 'accent', dashed: true },
          ],
          nodes: [
            { id: 'cp', label: 'Client Program', sublabel: 'Calls local stub', x: 184, y: 90, w: 230, h: 56, tone: 'slate' },
            { id: 'cs', label: 'Client Stub', sublabel: 'Marshal (Protobuf/Thrift)', x: 184, y: 174, w: 230, h: 56 },
            { id: 'cc', label: 'OS Comm Module', sublabel: 'Send packets', x: 184, y: 258, w: 230, h: 56 },
            { id: 'sc', label: 'OS Comm Module', sublabel: 'Receive packets', x: 636, y: 258, w: 230, h: 56 },
            { id: 'ss', label: 'Server Stub', sublabel: 'Unmarshal & dispatch', x: 636, y: 174, w: 230, h: 56 },
            { id: 'sp', label: 'Server Procedure', sublabel: 'Execute & return', x: 636, y: 90, w: 230, h: 56, tone: 'accent' },
          ],
          edges: [
            { from: 'cp', to: 'cs', bidirectional: true },
            { from: 'cs', to: 'cc', bidirectional: true },
            { from: 'cc', to: 'sc', label: 'Network', bidirectional: true, tone: 'sage', labelOffset: { y: -12 } },
            { from: 'sc', to: 'ss', bidirectional: true },
            { from: 'ss', to: 'sp', bidirectional: true },
          ],
        },
        uid,
      );

    case 'consistent-hashing':
      return `<svg viewBox="0 0 820 400" xmlns="http://www.w3.org/2000/svg">${m}
        <g class="dg-node">
          <rect x="14" y="14" width="380" height="372" rx="12" fill="#111A28" stroke="${TOKENS.accent}" stroke-opacity="0.5"/>
          <text x="34" y="42" fill="${TOKENS.accentBright}" font-family="IBM Plex Mono,monospace" font-size="13.5" font-weight="700">CONSISTENT HASHING RING</text>
          <circle cx="204" cy="206" r="112" fill="none" stroke="${TOKENS.borderStrong}" stroke-width="3"/>
          <circle cx="204" cy="94" r="18" fill="#111E30" stroke="${TOKENS.slate}" stroke-width="2.4"/>
          <text x="204" y="99" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Mono,monospace" font-size="12" font-weight="700">S1</text>
          <circle cx="308" cy="248" r="18" fill="#102022" stroke="${TOKENS.sage}" stroke-width="2.4"/>
          <text x="308" y="253" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Mono,monospace" font-size="12" font-weight="700">S2</text>
          <circle cx="100" cy="248" r="18" fill="#1D1E22" stroke="${TOKENS.accent}" stroke-width="2.4"/>
          <text x="100" y="253" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Mono,monospace" font-size="12" font-weight="700">S3</text>
          <circle cx="275" cy="122" r="8" fill="${TOKENS.accentBright}"/>
          <text x="315" y="122" fill="${TOKENS.accentBright}" font-family="IBM Plex Mono,monospace" font-size="11.5">k1 → S2</text>
          <circle cx="132" cy="126" r="8" fill="${TOKENS.slate}"/>
          <text x="68" y="122" fill="${TOKENS.slate}" font-family="IBM Plex Mono,monospace" font-size="11.5">k2 → S1</text>
          <circle cx="204" cy="318" r="8" fill="${TOKENS.sage}"/>
          <text x="204" y="346" text-anchor="middle" fill="${TOKENS.sage}" font-family="IBM Plex Mono,monospace" font-size="11.5">k3 → S3</text>
          <text x="204" y="202" text-anchor="middle" fill="${TOKENS.fgMuted}" font-family="IBM Plex Mono,monospace" font-size="12">0 .. 2³²-1</text>
          <text x="204" y="220" text-anchor="middle" fill="${TOKENS.fgSecondary}" font-family="IBM Plex Mono,monospace" font-size="11">+ virtual nodes</text>
          <text x="204" y="370" text-anchor="middle" fill="${TOKENS.fgMuted}" font-family="IBM Plex Mono,monospace" font-size="11">Add/remove node moves only K/N keys</text>
        </g>
        <g class="dg-node">
          <rect x="414" y="14" width="392" height="176" rx="12" fill="#111A28" stroke="${TOKENS.sage}" stroke-opacity="0.5"/>
          <text x="434" y="42" fill="${TOKENS.sage}" font-family="IBM Plex Mono,monospace" font-size="13.5" font-weight="700">MAPREDUCE PIPELINE</text>
          ${['Split', 'Map', 'Shuffle', 'Reduce']
            .map(
              (s, i) => `<rect x="${434 + i * 90}" y="86" width="74" height="46" rx="7" fill="#141E2E" stroke="${i === 1 || i === 3 ? TOKENS.sage : TOKENS.borderStrong}" stroke-width="1.6"/>
              <text x="${471 + i * 90}" y="114" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Mono,monospace" font-size="12" font-weight="600">${s}</text>
              ${i < 3 ? `<line x1="${508 + i * 90}" y1="109" x2="${522 + i * 90}" y2="109" stroke="${TOKENS.accent}" stroke-width="1.8" marker-end="url(#arr-${uid}-accent)"/>` : ''}`,
            )
            .join('')}
          <text x="610" y="164" text-anchor="middle" fill="${TOKENS.fgMuted}" font-family="IBM Plex Mono,monospace" font-size="11.5">(k1,v1) → (k2, list(v2)) → aggregate</text>
        </g>
        <g class="dg-node">
          <rect x="414" y="210" width="392" height="176" rx="12" fill="#111A28" stroke="${TOKENS.slate}" stroke-opacity="0.5"/>
          <text x="434" y="238" fill="${TOKENS.slate}" font-family="IBM Plex Mono,monospace" font-size="13.5" font-weight="700">SCATTER - GATHER</text>
          <rect x="436" y="286" width="84" height="42" rx="7" fill="#1D1E22" stroke="${TOKENS.accent}"/>
          <text x="478" y="311" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Mono,monospace" font-size="11.5">Root</text>
          ${[260, 307, 354]
            .map(
              (yy, i) => `<rect x="572" y="${yy - 14}" width="80" height="28" rx="6" fill="#111E30" stroke="${TOKENS.slate}"/>
              <text x="612" y="${yy + 4}" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Mono,monospace" font-size="11">Shard ${i + 1}</text>
              <line x1="520" y1="307" x2="570" y2="${yy}" stroke="${TOKENS.slate}" stroke-width="1.5" marker-end="url(#arr-${uid}-slate)"/>
              <line x1="652" y1="${yy}" x2="700" y2="307" stroke="${TOKENS.sage}" stroke-width="1.5" marker-end="url(#arr-${uid}-sage)"/>`,
            )
            .join('')}
          <rect x="702" y="286" width="84" height="42" rx="7" fill="#102022" stroke="${TOKENS.sage}"/>
          <text x="744" y="311" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Mono,monospace" font-size="11.5">Merge</text>
        </g>
      </svg>`;

    case 'latency-bars': {
      const items: { label: string; ns: number; text: string; tone: Tone }[] = [
        { label: 'L1 cache reference', ns: 0.5, text: '0.5 ns', tone: 'sage' },
        { label: 'Branch mispredict', ns: 5, text: '5 ns', tone: 'sage' },
        { label: 'L2 cache reference', ns: 7, text: '7 ns (14× L1)', tone: 'sage' },
        { label: 'Mutex lock / unlock', ns: 25, text: '25 ns', tone: 'sage' },
        { label: 'Main memory reference', ns: 100, text: '100 ns (200× L1)', tone: 'slate' },
        { label: 'Compress 1 KB w/ Zippy', ns: 10000, text: '10 µs', tone: 'slate' },
        { label: 'Send 1 KB over 1 Gbps', ns: 10000, text: '10 µs', tone: 'slate' },
        { label: 'Read 4 KB random SSD', ns: 150000, text: '150 µs', tone: 'accent' },
        { label: 'Read 1 MB seq. memory', ns: 250000, text: '250 µs', tone: 'accent' },
        { label: 'Same-DC round trip', ns: 500000, text: '500 µs', tone: 'accent' },
        { label: 'Read 1 MB seq. SSD', ns: 1000000, text: '1 ms (4× RAM)', tone: 'accent' },
        { label: 'HDD disk seek', ns: 10000000, text: '10 ms (20× DC)', tone: 'terracotta' },
        { label: 'Read 1 MB over 1 Gbps', ns: 10000000, text: '10 ms (40× RAM)', tone: 'terracotta' },
        { label: 'Read 1 MB seq. HDD', ns: 30000000, text: '30 ms (120× RAM)', tone: 'terracotta' },
        { label: 'CA → Netherlands → CA', ns: 150000000, text: '150 ms', tone: 'terracotta' },
      ];
      const minL = Math.log10(0.3);
      const maxL = Math.log10(250000000);
      const rows = items
        .map((it, i) => {
          const y = 38 + i * 38;
          const pct = (Math.log10(it.ns) - minL) / (maxL - minL);
          const bw = Math.max(12, pct * 590);
          const col = toneColor(it.tone);
          return `<g class="dg-bar-row">
            <text x="272" y="${y + 18}" text-anchor="end" fill="${TOKENS.fgSecondary}" font-family="IBM Plex Sans,sans-serif" font-size="14.5">${esc(it.label)}</text>
            <rect x="288" y="${y + 2}" width="600" height="24" rx="4" fill="#0B111B"/>
            <rect class="dg-bar-fill" x="288" y="${y + 2}" width="${bw.toFixed(1)}" height="24" rx="4" fill="${col}" fill-opacity="0.88" style="transform-origin: 288px center"/>
            <text x="${(296 + bw).toFixed(1)}" y="${y + 18.5}" fill="${TOKENS.fg}" font-family="IBM Plex Mono,monospace" font-size="13" font-weight="600">${esc(it.text)}</text>
          </g>`;
        })
        .join('');
      const ticks = [
        [1, '1 ns'],
        [100, '100 ns'],
        [10000, '10 µs'],
        [1000000, '1 ms'],
        [100000000, '100 ms'],
      ] as const;
      const grid = ticks
        .map(([v, lbl]) => {
          const x = 288 + ((Math.log10(v) - minL) / (maxL - minL)) * 590;
          return `<line x1="${x.toFixed(1)}" y1="28" x2="${x.toFixed(1)}" y2="612" stroke="#26364D" stroke-dasharray="3 4"/>
            <text x="${x.toFixed(1)}" y="20" text-anchor="middle" fill="${TOKENS.fgMuted}" font-family="IBM Plex Mono,monospace" font-size="11.5">${lbl}</text>`;
        })
        .join('');
      return `<svg viewBox="0 0 1070 626" xmlns="http://www.w3.org/2000/svg">${grid}${rows}</svg>`;
    }

    case 'scaling-loop':
      return `<svg viewBox="0 0 1120 220" xmlns="http://www.w3.org/2000/svg">${m}
        ${[
          { x: 40, n: '01', t: 'Benchmark & Load Test', s: 'Simulate peak traffic', c: TOKENS.slate },
          { x: 310, n: '02', t: 'Profile Bottlenecks', s: 'CPU · RAM · I/O · SQL', c: TOKENS.accent },
          { x: 580, n: '03', t: 'Address & Trade Off', s: 'Cache · Replicate · Shard', c: TOKENS.sage },
          { x: 850, n: '04', t: 'Monitor & Repeat', s: 'Measure impact, iterate', c: TOKENS.terracotta },
        ]
          .map(
            (b, i) => `<g class="dg-node">
            <rect x="${b.x}" y="38" width="230" height="106" rx="12" fill="#141E2E" stroke="${b.c}" stroke-width="2"/>
            <text x="${b.x + 18}" y="70" fill="${b.c}" font-family="IBM Plex Mono,monospace" font-size="14" font-weight="700">STEP ${b.n}</text>
            <text x="${b.x + 18}" y="99" fill="${TOKENS.fg}" font-family="Newsreader,serif" font-size="22" font-weight="600">${b.t}</text>
            <text x="${b.x + 18}" y="124" fill="${TOKENS.fgMuted}" font-family="IBM Plex Mono,monospace" font-size="12">${b.s}</text>
            ${i < 3 ? `<line x1="${b.x + 230}" y1="91" x2="${b.x + 266}" y2="91" stroke="${TOKENS.accent}" stroke-width="2.4" marker-end="url(#arr-${uid}-accent)"/>` : ''}
          </g>`,
          )
          .join('')}
        <path d="M965,144 L965,186 L155,186 L155,148" fill="none" stroke="${TOKENS.terracotta}" stroke-width="2.2" stroke-dasharray="6 5" marker-end="url(#arr-${uid}-terracotta)"/>
        <rect x="460" y="174" width="200" height="24" rx="12" fill="#0B111B" stroke="${TOKENS.terracotta}" stroke-opacity="0.6"/>
        <text x="560" y="190" text-anchor="middle" fill="${TOKENS.terracotta}" font-family="IBM Plex Mono,monospace" font-size="11.5" font-weight="600">ITERATE AS LOAD GROWS</text>
      </svg>`;

    case 'redis-timeline-layout':
      return `<svg viewBox="0 0 880 230" xmlns="http://www.w3.org/2000/svg">${m}
        <text x="20" y="34" fill="${TOKENS.accentBright}" font-family="IBM Plex Mono,monospace" font-size="14" font-weight="700">REDIS NATIVE LIST · HOME TIMELINE ENTRY = 17 BYTES</text>
        ${['tweet n+2 (newest)', 'tweet n+1', 'tweet n (oldest)']
          .map((lbl, i) => {
            const x = 20 + i * 286;
            return `<g class="dg-node">
              <text x="${x + 132}" y="68" text-anchor="middle" fill="${TOKENS.fgSecondary}" font-family="IBM Plex Mono,monospace" font-size="13">${lbl}</text>
              <rect x="${x}" y="80" width="98" height="72" rx="6" fill="#111E30" stroke="${TOKENS.slate}" stroke-width="1.8"/>
              <text x="${x + 49}" y="110" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Mono,monospace" font-size="13" font-weight="600">tweet_id</text>
              <text x="${x + 49}" y="132" text-anchor="middle" fill="${TOKENS.slate}" font-family="IBM Plex Mono,monospace" font-size="12">8 bytes</text>
              <rect x="${x + 102}" y="80" width="94" height="72" rx="6" fill="#102022" stroke="${TOKENS.sage}" stroke-width="1.8"/>
              <text x="${x + 149}" y="110" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Mono,monospace" font-size="13" font-weight="600">user_id</text>
              <text x="${x + 149}" y="132" text-anchor="middle" fill="${TOKENS.sage}" font-family="IBM Plex Mono,monospace" font-size="12">8 bytes</text>
              <rect x="${x + 200}" y="80" width="64" height="72" rx="6" fill="#1D1E22" stroke="${TOKENS.accent}" stroke-width="1.8"/>
              <text x="${x + 232}" y="110" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Mono,monospace" font-size="12" font-weight="600">meta</text>
              <text x="${x + 232}" y="132" text-anchor="middle" fill="${TOKENS.accentBright}" font-family="IBM Plex Mono,monospace" font-size="12">1 B</text>
              ${i < 2 ? `<line x1="${x + 266}" y1="116" x2="${x + 284}" y2="116" stroke="${TOKENS.borderStrong}" stroke-width="2" marker-end="url(#arr-${uid}-neutral)"/>` : ''}
            </g>`;
          })
          .join('')}
        <text x="20" y="196" fill="${TOKENS.fgMuted}" font-family="IBM Plex Mono,monospace" font-size="13">Read path: O(1) timeline fetch → MGET Tweet Info Service O(n) → MGET User Info Service O(n)</text>
      </svg>`;

    case 'lru-structure':
      return `<svg viewBox="0 0 860 400" xmlns="http://www.w3.org/2000/svg">${m}
        <g class="dg-node">
          <rect x="28" y="34" width="240" height="328" rx="12" fill="#111A28" stroke="${TOKENS.slate}" stroke-width="1.8"/>
          <text x="148" y="68" text-anchor="middle" fill="${TOKENS.slate}" font-family="IBM Plex Mono,monospace" font-size="15" font-weight="700">HASH MAP · O(1)</text>
          ${[
            ['"cap theorem"', 104, 108],
            ['"redis lru"', 174, 212],
            ['"sharding"', 244, 316],
          ]
            .map(
              ([k, y, ty]) => `<rect x="50" y="${y}" width="196" height="44" rx="7" fill="#141E2E" stroke="${TOKENS.borderStrong}"/>
              <text x="148" y="${Number(y) + 27}" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Mono,monospace" font-size="13">${k}</text>
              <line x1="246" y1="${Number(y) + 22}" x2="362" y2="${ty}" stroke="${TOKENS.accent}" stroke-width="1.8" stroke-dasharray="4 3" marker-end="url(#arr-${uid}-accent)"/>`,
            )
            .join('')}
          <text x="148" y="336" text-anchor="middle" fill="${TOKENS.fgMuted}" font-family="IBM Plex Mono,monospace" font-size="11.5">key: query → ptr: Node</text>
        </g>
        <g class="dg-node">
          <rect x="330" y="34" width="500" height="328" rx="12" fill="#111A28" stroke="${TOKENS.sage}" stroke-width="1.8"/>
          <text x="580" y="68" text-anchor="middle" fill="${TOKENS.sage}" font-family="IBM Plex Mono,monospace" font-size="15" font-weight="700">DOUBLY-LINKED LIST · O(1)</text>
          ${[
            { y: 86, q: 'HEAD · "cap theorem"', s: 'Most recently used (move here on hit)', c: TOKENS.sage },
            { y: 190, q: 'NODE · "redis lru"', s: 'prev ⇄ next pointers', c: TOKENS.borderStrong },
            { y: 294, q: 'TAIL · "sharding"', s: 'Least recently used (EVICT on full)', c: TOKENS.terracotta },
          ]
            .map(
              (n, i) => `<rect x="366" y="${n.y}" width="428" height="50" rx="8" fill="#141E2E" stroke="${n.c}" stroke-width="2"/>
              <text x="388" y="${n.y + 22}" fill="${TOKENS.fg}" font-family="IBM Plex Mono,monospace" font-size="13.5" font-weight="600">${n.q}</text>
              <text x="388" y="${n.y + 40}" fill="${TOKENS.fgMuted}" font-family="IBM Plex Sans,sans-serif" font-size="12.5">${n.s}</text>
              ${i < 2 ? `<line x1="580" y1="${n.y + 52}" x2="580" y2="${n.y + 100}" stroke="${TOKENS.sage}" stroke-width="2" marker-start="url(#arr-${uid}-sage)" marker-end="url(#arr-${uid}-sage)"/>` : ''}`,
            )
            .join('')}
        </g>
      </svg>`;

    case 'sales-rank-mr':
      return `<svg viewBox="0 0 1120 340" xmlns="http://www.w3.org/2000/svg">${m}
        ${[
          { x: 20, w: 230, t: '1. MAP (Past Week)', c: TOKENS.slate, rows: ['(cat1, p1), 2', '(cat2, p1), 2', '(cat2, p1), 1', '(cat1, p2), 3', '(cat2, p3), 7', '(cat1, p4), 1'] },
          { x: 295, w: 230, t: '2. REDUCE (Sum)', c: TOKENS.accent, rows: ['(cat1, p1), 2', '(cat2, p1), 3', '(cat1, p2), 3', '(cat2, p3), 7', '(cat1, p4), 1'] },
          { x: 570, w: 230, t: '3. MAP_SORT (Swap)', c: TOKENS.slate, rows: ['(cat1, 2), p1', '(cat2, 3), p1', '(cat1, 3), p2', '(cat2, 7), p3', '(cat1, 1), p4'] },
          { x: 845, w: 250, t: '4. SHUFFLE / SORT', c: TOKENS.sage, rows: ['(cat1, 1), p4', '(cat1, 2), p1', '(cat1, 3), p2', '(cat2, 3), p1', '(cat2, 7), p3'] },
        ]
          .map(
            (b, i) => `<g class="dg-node">
            <rect x="${b.x}" y="28" width="${b.w}" height="266" rx="12" fill="#111A28" stroke="${b.c}" stroke-width="1.8"/>
            <text x="${b.x + 16}" y="58" fill="${b.c}" font-family="IBM Plex Mono,monospace" font-size="13" font-weight="700">${b.t}</text>
            <line x1="${b.x + 16}" y1="70" x2="${b.x + b.w - 16}" y2="70" stroke="${TOKENS.border}"/>
            ${b.rows
              .map(
                (r, j) => `<rect x="${b.x + 16}" y="${84 + j * 32}" width="${b.w - 32}" height="26" rx="5" fill="#141E2E" stroke="${TOKENS.border}"/>
                <text x="${b.x + 28}" y="${101 + j * 32}" fill="${TOKENS.fg}" font-family="IBM Plex Mono,monospace" font-size="13">${r}</text>`,
              )
              .join('')}
            ${i < 3 ? `<line x1="${b.x + b.w}" y1="160" x2="${b.x + b.w + 42}" y2="160" stroke="${TOKENS.accent}" stroke-width="2.4" marker-end="url(#arr-${uid}-accent)"/>` : ''}
          </g>`,
          )
          .join('')}
        <text x="560" y="324" text-anchor="middle" fill="${TOKENS.fgMuted}" font-family="IBM Plex Mono,monospace" font-size="13">Multi-step MRJob: Step 1 aggregates totals · Step 2 puts quantity into key for free distributed sort</text>
      </svg>`;

    case 'hash-table-chaining':
      return `<svg viewBox="0 0 760 360" xmlns="http://www.w3.org/2000/svg">${m}
        <text x="30" y="34" fill="${TOKENS.accentBright}" font-family="IBM Plex Mono,monospace" font-size="14" font-weight="700">SEPARATE CHAINING · index = key % size (size = 5)</text>
        ${[
          { i: 0, items: ['10 → "a"', '25 → "d"'] },
          { i: 1, items: [] },
          { i: 2, items: ['7 → "b"'] },
          { i: 3, items: ['3 → "c"', '13 → "e"', '28 → "f"'] },
          { i: 4, items: [] },
        ]
          .map((row) => {
            const y = 62 + row.i * 56;
            return `<g class="dg-node">
              <rect x="34" y="${y}" width="84" height="40" rx="6" fill="#111E30" stroke="${TOKENS.slate}" stroke-width="1.8"/>
              <text x="76" y="${y + 25}" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Mono,monospace" font-size="14" font-weight="700">[ ${row.i} ]</text>
              ${
                row.items.length === 0
                  ? `<line x1="118" y1="${y + 20}" x2="176" y2="${y + 20}" stroke="${TOKENS.borderStrong}" stroke-dasharray="4 4"/><text x="190" y="${y + 25}" fill="${TOKENS.fgMuted}" font-family="IBM Plex Mono,monospace" font-size="13">[ ] empty</text>`
                  : row.items
                      .map((it, j) => {
                        const bx = 178 + j * 182;
                        const px = j === 0 ? 118 : bx - 42;
                        return `<line x1="${px}" y1="${y + 20}" x2="${bx - 4}" y2="${y + 20}" stroke="${TOKENS.accent}" stroke-width="2" marker-end="url(#arr-${uid}-accent)"/>
                          <rect x="${bx}" y="${y}" width="140" height="40" rx="7" fill="#141E2E" stroke="${j > 0 ? TOKENS.terracotta : TOKENS.sage}" stroke-width="1.6"/>
                          <text x="${bx + 70}" y="${y + 25}" text-anchor="middle" fill="${TOKENS.fg}" font-family="IBM Plex Mono,monospace" font-size="13">${esc(it)}</text>`;
                      })
                      .join('')
              }
            </g>`;
          })
          .join('')}
      </svg>`;

    case 'call-center-ladder':
      return renderGraph(
        {
          type: 'graph',
          viewBox: [760, 420],
          nodes: [
            { id: 'in', label: 'Incoming Call', sublabel: 'READY → rank', kind: 'client', x: 130, y: 120, w: 185, h: 68, tone: 'accent' },
            { id: 'q', label: 'queued_calls', sublabel: 'deque (all busy)', kind: 'queue', x: 130, y: 310, w: 185, h: 68, tone: 'terracotta' },
            { id: 'cc', label: 'CallCenter', sublabel: 'dispatch_call()', kind: 'service', x: 375, y: 215, w: 175, h: 74, tone: 'slate' },
            { id: 'op', label: 'Operator', sublabel: 'Rank.OPERATOR = 0', x: 620, y: 80, w: 195, h: 64, tone: 'sage' },
            { id: 'sup', label: 'Supervisor', sublabel: 'Rank.SUPERVISOR = 1', x: 620, y: 215, w: 195, h: 64, tone: 'accent' },
            { id: 'dir', label: 'Director', sublabel: 'Rank.DIRECTOR = 2', x: 620, y: 350, w: 195, h: 64, tone: 'terracotta' },
          ],
          edges: [
            { from: 'in', to: 'cc', label: 'route' },
            { from: 'cc', to: 'q', label: 'none free', dashed: true, tone: 'terracotta' },
            { from: 'cc', to: 'op', label: 'try 1st' },
            { from: 'cc', to: 'sup', label: 'try 2nd' },
            { from: 'cc', to: 'dir', label: 'try 3rd' },
            { from: 'op', to: 'sup', label: 'escalate', fromSide: 'bottom', toSide: 'top', tone: 'accent', labelOffset: { x: 42, y: 0 } },
            { from: 'sup', to: 'dir', label: 'escalate', fromSide: 'bottom', toSide: 'top', tone: 'terracotta', labelOffset: { x: 42, y: 0 } },
          ],
        },
        uid,
      );

    case 'parking-lot-fit':
      return `<svg viewBox="0 0 780 340" xmlns="http://www.w3.org/2000/svg">
        <text x="30" y="34" fill="${TOKENS.accentBright}" font-family="IBM Plex Mono,monospace" font-size="14" font-weight="700">VEHICLE-TO-SPOT FIT RULES (SPOTS_PER_ROW = 10)</text>
        ${[
          { y: 66, v: 'Motorcycle', sz: 'spot_size = 1', fits: [true, true, true], note: 'Any single available spot' },
          { y: 152, v: 'Car', sz: 'spot_size = 1', fits: [false, true, true], note: 'Compact or Large spot' },
          { y: 238, v: 'Bus', sz: 'spot_size = 5', fits: [false, false, true], note: '5 consecutive Large spots in same row' },
        ]
          .map(
            (r) => `<g class="dg-node">
            <rect x="30" y="${r.y}" width="175" height="62" rx="9" fill="#141E2E" stroke="${TOKENS.borderStrong}" stroke-width="1.6"/>
            <text x="48" y="${r.y + 28}" fill="${TOKENS.fg}" font-family="IBM Plex Sans,sans-serif" font-size="18" font-weight="600">${r.v}</text>
            <text x="48" y="${r.y + 48}" fill="${TOKENS.fgMuted}" font-family="IBM Plex Mono,monospace" font-size="12">${r.sz}</text>
            ${['MOTO', 'COMPACT', 'LARGE']
              .map((sp, j) => {
                const ok = r.fits[j];
                const bx = 228 + j * 116;
                return `<rect x="${bx}" y="${r.y + 6}" width="102" height="50" rx="8" fill="${ok ? '#102022' : '#1E1418'}" stroke="${ok ? TOKENS.sage : TOKENS.terracotta}" stroke-width="1.6"/>
                  <text x="${bx + 51}" y="${r.y + 28}" text-anchor="middle" fill="${ok ? TOKENS.sage : TOKENS.terracotta}" font-family="IBM Plex Mono,monospace" font-size="12" font-weight="700">${ok ? '✓ FIT' : '✕ NO'}</text>
                  <text x="${bx + 51}" y="${r.y + 45}" text-anchor="middle" fill="${TOKENS.fgMuted}" font-family="IBM Plex Mono,monospace" font-size="10.5">${sp}</text>`;
              })
              .join('')}
            <text x="588" y="${r.y + 36}" fill="${TOKENS.fgSecondary}" font-family="IBM Plex Sans,sans-serif" font-size="14">${r.note}</text>
          </g>`,
          )
          .join('')}
      </svg>`;

    default:
      return `<svg viewBox="0 0 600 200" xmlns="http://www.w3.org/2000/svg"><text x="300" y="100" text-anchor="middle" fill="${TOKENS.fgMuted}" font-family="IBM Plex Mono,monospace" font-size="16">${esc(id)}</text></svg>`;
  }
}

export function renderDiagram(spec: DiagramSpec, uid: string): string {
  if (spec.type === 'graph') return renderGraph(spec, uid);
  return renderCustom(spec.id, uid);
}
