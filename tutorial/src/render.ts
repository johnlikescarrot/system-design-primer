import { chapters } from './chapters.js';
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const frames = resolve(root, '.frames'); mkdirSync(frames, { recursive: true });
const esc = (s: string) => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
for (let i=0; i<chapters.length; i++) {
 const c=chapters[i];
 const bullets = c.subtitle.split(' · ').map((x,j)=>`<text x="145" y="490" fill="#d7e2f3" font-size="31" font-family="Arial" opacity="${j===0?1:.88}">${esc(x)}</text>`).join('');
 const svg=`<svg width="1920" height="1080" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#07111f"/><stop offset="1" stop-color="#12243a"/></linearGradient><radialGradient id="r"><stop stop-color="#18c6aa" stop-opacity=".24"/><stop offset="1" stop-color="#18c6aa" stop-opacity="0"/></radialGradient></defs><rect width="1920" height="1080" fill="url(#g)"/><circle cx="1590" cy="250" r="570" fill="url(#r)"/><path d="M0 840 Q480 700 960 840 T1920 820" fill="none" stroke="#1b3a53" stroke-width="2"/><rect x="140" y="142" width="12" height="46" rx="6" fill="#32d6b5"/><text x="180" y="177" fill="#32d6b5" font-size="25" font-family="Arial" letter-spacing="5">${esc(c.tag)}</text><text x="140" y="360" fill="#f4f7fb" font-size="76" font-weight="700" font-family="Arial">${esc(c.title)}</text>${bullets}<text x="145" y="910" fill="#8ba2bc" font-size="22" font-family="Arial">SYSTEM DESIGN · FIELD GUIDE</text><text x="1740" y="910" fill="#8ba2bc" font-size="22" font-family="Arial">${String(i+1).padStart(2,'0')} / ${chapters.length}</text><rect x="145" y="950" width="${(i+1)*105}" height="5" rx="2" fill="#32d6b5"/></svg>`;
 await sharp(Buffer.from(svg)).png().toFile(resolve(frames, `${String(i).padStart(3,'0')}.png`));
}
const ffmpeg = process.env.FFMPEG || (()=>{try{return require.resolve('@ffmpeg-installer/linux-x64/ffmpeg')}catch{return 'ffmpeg'}})();
const output=resolve(root,'system-design-masterclass.mp4');
// Each card has 6 seconds; scale/pan creates gentle motion and a clean H.264 MP4.
const inputs=chapters.flatMap((_,i)=>['-loop','1','-t','6','-i',resolve(frames,`${String(i).padStart(3,'0')}.png`)]);
const filters=chapters.map((_,i)=>`[${i}:v]scale=1920:1080,zoompan=z='min(zoom+0.00015,1.025)':d=1:s=1920x1080:fps=30,setsar=1[v${i}]`).join(';')+';'+chapters.map((_,i)=>`[v${i}]`).join('')+`concat=n=${chapters.length}:v=1:a=0[out]`;
execFileSync(ffmpeg,['-y',...inputs,'-filter_complex',filters,'-map','[out]','-an','-c:v','libx264','-preset','medium','-crf','22','-pix_fmt','yuv420p','-movflags','+faststart',output],{stdio:'inherit'});
console.log(`Wrote ${output}`);
