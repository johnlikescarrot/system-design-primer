import { Lesson } from './course.js';
export const W = 1280, H = 720;
export const escape = (s: string) => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]!));
export function wrap(s: string, max: number): string[] {
  const lines: string[] = []; let line = '';
  for (const word of s.split(/\s+/)) {
    if (line && (line + ' ' + word).length > max) { lines.push(line); line = word; }
    else line += (line ? ' ' : '') + word;
  }
  if (line) lines.push(line); return lines;
}
function text(lines: string[], x: number, y: number, size: number, fill = '#edf3fa', weight = 400, step = size * 1.3) {
  return `<text x="${x}" y="${y}" font-family="DejaVu Sans" font-size="${size}" font-weight="${weight}" fill="${fill}">${lines.map((s,i)=>`<tspan x="${x}" dy="${i ? step : 0}">${escape(s)}</tspan>`).join('')}</text>`;
}
export function renderScene(l: Lesson, index: number, count: number, phase = 2): string {
  const accent = index % 3 === 0 ? '#ffbd73' : '#81b4fc';
  let body = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="1280" height="720" fill="#0b101b"/><defs><pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M 32 0 L 0 0 0 32" fill="none" stroke="#28344b" stroke-width="0.5"/></pattern></defs><rect width="1280" height="720" fill="url(#grid)" opacity=".35"/><rect x="48" y="42" width="6" height="23" rx="3" fill="${accent}"/>`;
  body += text([l.chapter.toUpperCase()], 70, 60, 17, accent, 700);
  body += text([`${String(index+1).padStart(2,'0')} / ${count}`], 1110, 60, 16, '#97a8c1');
  const title = wrap(l.title, 47);
  body += text(title, 48, 124, 39, '#f5f7fb', 700, 48);
  const top = title.length > 1 ? 224 : 202;
  l.points.forEach((p,i)=> {
    const y = top + i * 78;
    const visible = phase === 0 ? i < 2 : true;
    body += `<g opacity="${visible ? 1 : .14}"><rect x="48" y="${y-17}" width="30" height="30" rx="8" fill="#1d2c45"/>`;
    body += text([`${i+1}`], 57, y+4, 15, accent, 700);
    body += text(wrap(p, 48), 94, y+3, 22, '#d8e2f1', 400, 29) + '</g>';
  });
  body += `<rect x="770" y="184" width="462" height="358" rx="18" fill="#101c2f" stroke="#2a3c58"/>`;
  body += text(['REASONING MAP'], 794, 214, 13, '#97a8c1', 700);
  l.flow.forEach((node,i)=>{
    const y = 236 + i * 71;
    const selected = phase === 0 ? i === 0 : phase === 1 ? i === 1 || i === 2 : i === l.flow.length-1;
    body += `<rect x="803" y="${y}" width="396" height="49" rx="9" fill="${selected ? '#223a57' : '#15253b'}" stroke="${selected ? accent : '#344966'}"/>`;
    body += text([`${i+1}`], 820, y+31, 17, selected ? accent : '#7b91ad', 700);
    body += text([node], 852, y+31, 19, '#edf3fa', 600);
    if (i < l.flow.length-1) body += `<path d="M1000 ${y+51}v16m-5 -5l5 5 5 -5" stroke="${accent}" fill="none" stroke-width="2"/>`;
  });
  body += `<rect x="48" y="572" width="1184" height="70" rx="12" fill="#17283c"/><rect x="48" y="572" width="5" height="70" rx="2" fill="${accent}"/>`;
  body += text(['TAKEAWAY'], 70, 595, 12, accent, 700);
  body += text([l.takeaway], 70, 624, 22, '#f5f7fb', 600);
  body += text(['SYSTEM DESIGN / A REASONING-FIRST MASTERCLASS'], 48, 679, 12, '#91a5c0', 600);
  body += text([l.source.length > 68 ? l.source.slice(0,65)+'…' : l.source], 600, 679, 11, '#91a5c0');
  body += `<rect x="0" y="711" width="1280" height="9" fill="#1d2c45"/><rect x="0" y="711" width="${1280*(index+1)/count}" height="9" fill="${accent}"/></svg>`;
  return body;
}
