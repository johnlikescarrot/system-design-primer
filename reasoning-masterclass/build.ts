import { wavDuration } from './media-utils.js';
import { mkdirSync, writeFileSync, readFileSync, copyFileSync, existsSync, statSync, unlinkSync } from 'node:fs';
import { execFileSync, spawn } from 'node:child_process';
import { createHash, } from 'node:crypto';
import { createRequire } from 'node:module';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import { lessons } from './course.js';
import { renderScene, escape } from './scene.js';
import { architecture } from './architectures.js';
const ROOT = dirname(fileURLToPath(import.meta.url));
process.chdir(ROOT);
const OUT = resolve('output');
mkdirSync(OUT, { recursive:true });
const require = createRequire(import.meta.url);
const PYTHON = process.env.PYTHON || resolve('../.venv/bin/python');
const FFMPEG = process.env.FFMPEG || execFileSync(PYTHON,['-c','import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())'],{encoding:'utf8'}).trim();
const tsx = resolve('node_modules/tsx/dist/cli.mjs');
const RENDER_VERSION = 5;

function run(command: string, args: string[]) {
  return new Promise<void>((ok,bad)=> {
    const child=spawn(command,args,{stdio:['ignore','ignore','pipe']}); let stderr='';
    child.stderr.on('data',b=>{stderr=(stderr+b.toString()).slice(-10000)});
    child.on('error',bad); child.on('close',code=>code===0?ok():bad(new Error(command+' exited '+code+'\n'+stderr)));
  });
}
function clock(n: number, sep=',') {
  const ms=Math.round(n*1000); return `${String(Math.floor(ms/3600000)).padStart(2,'0')}:${String(Math.floor(ms/60000)%60).padStart(2,'0')}:${String(Math.floor(ms/1000)%60).padStart(2,'0')}${sep}${String(ms%1000).padStart(3,'0')}`;
}
const manifest: any[] = [];
async function main() {
  const selected = process.env.LIMIT ? lessons.slice(0,Number(process.env.LIMIT)) : lessons;
  let total = 0;
  for(let i=0;i<selected.length;i++) {
    const l=selected[i], id=String(i+1).padStart(3,'0'), dir=join(OUT,id);
    mkdirSync(dir,{recursive:true});
    const svgs=[0,1,2].map(p=>(p===1?architecture(l.title,i,lessons.length):undefined) || renderScene(l,i,lessons.length,p));
    const fingerprint=createHash('sha256').update(JSON.stringify({l,svgs,RENDER_VERSION})).digest('hex');
    const cached=existsSync(join(dir,'fingerprint')) && readFileSync(join(dir,'fingerprint'),'utf8')===fingerprint;
    writeFileSync(join(dir,'narration.txt'),l.narration);
    if(!cached || !existsSync(join(dir,'audio.wav'))) {
      // Changing a script must invalidate audio as well as pictures.
      if (existsSync(join(dir,'new-audio.wav'))) unlinkSync(join(dir,'new-audio.wav'));
      await run(process.execPath,[tsx,'speech.ts',join(dir,'narration.txt'),join(dir,'new-audio.wav')]);
      copyFileSync(join(dir,'new-audio.wav'),join(dir,'audio.wav'));
      unlinkSync(join(dir,'new-audio.wav'));
    }
    const voice=wavDuration(readFileSync(join(dir,'audio.wav')));
    // Whole 5-fps frames; audio has 0.4s lead-in and >= 1.2s review space.
    const duration=Math.ceil((voice+1.6)*5)/5;
    const durations=[Math.floor(duration*.28*5)/5,Math.floor(duration*.44*5)/5,0];
    durations[2]=duration-durations[0]-durations[1];
    if(!cached || !existsSync(join(dir,'clip.mp4'))) {
      svgs.forEach((svg,p)=>{
        writeFileSync(join(dir,`phase-${p}.svg`),svg);
        writeFileSync(join(dir,`phase-${p}.png`),new Resvg(svg,{font:{loadSystemFonts:true}}).render().asPng());
      });
      const concat=durations.map((d,p)=>`file '${join(dir,`phase-${p}.png`)}'\nduration ${d.toFixed(3)}\n`).join('')+`file '${join(dir,'phase-2.png')}'\n`;
      writeFileSync(join(dir,'frames.txt'),concat);
      const ambient=`aevalsrc=0.012*sin(2*PI*110*t)+0.009*sin(2*PI*164.81*t)+0.007*sin(2*PI*220*t)+0.004*sin(2*PI*329.63*t):s=44100:d=${duration},afade=t=in:st=0:d=2,afade=t=out:st=${Math.max(0,duration-3)}:d=3`;
      await run(FFMPEG,['-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',join(dir,'frames.txt'),'-i',join(dir,'audio.wav'),'-f','lavfi','-i',ambient,'-map','0:v:0','-filter_complex','[1:a]adelay=400:all=1,loudnorm=I=-18:TP=-1.5:LRA=7[voice];[voice][2:a]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.95[a]','-map','[a]',"-vf","fps=5,zoompan=z='min(zoom+0.00012,1.035)':x='iw/2-(iw/zoom/2)+2*sin(on/110)':y='ih/2-(ih/zoom/2)+2*cos(on/130)':d=1:s=1280x720:fps=5,format=yuv420p,fade=t=in:st=0:d=0.2",'-c:v','libx264','-threads','2','-preset','veryfast','-crf','25','-tune','stillimage','-g','150','-c:a','aac','-b:a','96k','-ar','44100','-t',String(duration),'-video_track_timescale','10240',join(dir,'clip.mp4')]);
      writeFileSync(join(dir,'fingerprint'),fingerprint);
    }
    manifest.push({index:i+1,id,chapter:l.chapter,title:l.title,source:l.source,start:total,duration,voiceDuration:voice,phases:durations,fingerprint});
    total+=duration;
    console.log(`[${i+1}/${selected.length}] ${clock(total,'.')} ${l.title}`);
  }
  const chapters=manifest.filter((m,i)=>i===0||m.chapter!==manifest[i-1].chapter);
  let meta=';FFMETADATA1\ntitle=System Design - A Reasoning-First Masterclass\nartist=System Design Primer adaptation\ncomment=Adapted from Donne Martin, System Design Primer, https://github.com/johnlikescarrot/system-design-primer at ae9bbd7b02d90b9866215de185217d33f39ab733. CC BY 4.0: https://creativecommons.org/licenses/by/4.0/ . Rewritten narration, original diagrams, corrections and extensions. Offline synthetic narration. OpenDesign HyperFrames scaffold: https://github.com/nexu-io/open-design (Apache-2.0); offline FFmpeg export, not daemon capture.\n';
  chapters.forEach((m,i)=>meta+=`\n[CHAPTER]\nTIMEBASE=1/1000\nSTART=${Math.round(m.start*1000)}\nEND=${Math.round((chapters[i+1]?.start??total)*1000)}\ntitle=${m.chapter}\n`);
  writeFileSync(join(OUT,'chapters.ffmeta'),meta);
  writeFileSync(join(OUT,'chapters.txt'),chapters.map(m=>`${clock(m.start,'.').slice(0,8)} ${m.chapter}`).join('\n')+'\n');
  let srt='',cue=1;
  manifest.forEach(m=>{
    const words=selected[m.index-1].narration.split(/\s+/);
    for(let k=0;k<words.length;k+=14) {
      const start=m.start+.4+m.voiceDuration*k/words.length;
      const end=m.start+.4+m.voiceDuration*Math.min(k+14,words.length)/words.length;
      const part=words.slice(k,k+14); const half=Math.ceil(part.length/2);
      srt+=`${cue++}\n${clock(start)} --> ${clock(end)}\n${part.slice(0,half).join(' ')}\n${part.slice(half).join(' ')}\n\n`;
    }
  });
  writeFileSync(join(OUT,'captions.en.srt'),srt);
  writeFileSync(join(OUT,'captions.en.vtt'),'WEBVTT\n\n'+srt.replace(/^\d+\n/gm,'').replace(/(\d\d:\d\d:\d\d),(\d{3})/g,'$1.$2'));
  writeFileSync(join(OUT,'concat.txt'),manifest.map(m=>`file '${join(OUT,m.id,'clip.mp4')}'`).join('\n')+'\n');
  await run(FFMPEG,['-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',join(OUT,'concat.txt'),'-i',join(OUT,'chapters.ffmeta'),'-i',join(OUT,'captions.en.srt'),'-map','0:v:0','-map','0:a:0','-map','2:s:0','-map_metadata','1','-map_chapters','1','-c:v','copy','-c:a','aac','-b:a','48k','-ac','1','-c:s','mov_text','-metadata:s:s:0','language=eng','-metadata:s:s:0','title=English (approximate timing)','-movflags','+faststart',join(OUT,'system-design-masterclass.mp4')]);
  writeFileSync(join(OUT,'manifest.json'),JSON.stringify({schemaVersion:1,title:'System Design: A Reasoning-First Masterclass',resolution:[1280,720],fps:5,narration:'eSpeak NG synthetic English',captions:'Word-proportional timing, not forced aligned; review before publication',duration:total,chapters:chapters.length,lessons:manifest,bytes:statSync(join(OUT,'system-design-masterclass.mp4')).size},null,2)+'\n');
  writeFileSync(join(OUT,'transcript.md'),'# System Design: A Reasoning-First Masterclass\n\nAdapted from Donne Martin, CC BY 4.0. Synthetic English narration.\n\n'+manifest.map(m=>`## ${clock(m.start,'.').slice(0,8)} — ${m.chapter}: ${m.title}\n\nSource: \`${m.source}\`\n\n${selected[m.index-1].narration}\n`).join('\n'));
  makeComposition(total);
  console.log(`COMPLETE: ${clock(total,'.')} / ${manifest.length} scenes / ${(statSync(join(OUT,'system-design-masterclass.mp4')).size/1e6).toFixed(2)} MB`);
}
function makeComposition(total:number) {
  const comp=resolve('.hyperframes-cache/masterclass'); mkdirSync(join(comp,'assets'),{recursive:true});
  let clips='',tweens='';
  manifest.forEach(m=>{
    let start=m.start;
    m.phases.forEach((d:number,p:number)=>{
      const id=`s${m.id}p${p}`;
      copyFileSync(join(OUT,m.id,`phase-${p}.svg`),join(comp,'assets',`${m.id}-${p}.svg`));
      clips+=`<img id="${id}" src="assets/${m.id}-${p}.svg" data-start="${start.toFixed(3)}" data-duration="${d.toFixed(3)}" data-track-index="0" alt="${escape(m.title)}" style="position:absolute;inset:0;width:1280px;height:720px"/>\n`;
      tweens+=`tl.from('#${id}',{opacity:0,duration:0.2},${start.toFixed(3)});\n`;
      start+=d;
    });
    copyFileSync(join(OUT,m.id,'clip.mp4'),join(comp,'assets',`${m.id}.mp4`));
    clips+=`<audio id="a${m.id}" src="assets/${m.id}.mp4" data-start="${m.start.toFixed(3)}" data-duration="${m.duration.toFixed(3)}" data-track-index="1" data-volume="1"></audio>\n`;
  });
  let html=readFileSync('vendor/od-blank.html','utf8').replaceAll('1920','1280').replaceAll('1080','720').replace('https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js','./gsap.min.js');
  html=html.replace('data-duration="10"',`data-duration="${total.toFixed(3)}"`).replace('    ></div>',`    >${clips}</div>`).replace('window.__timelines["main"] = tl;',`window.__timelines["main"] = tl;\n${tweens}`);
  html=html.replace('<title>','<title>');
  writeFileSync(join(comp,'index.html'),html);
  copyFileSync(require.resolve('gsap/dist/gsap.min.js'),join(comp,'gsap.min.js'));
  writeFileSync(join(comp,'meta.json'),JSON.stringify({id:'masterclass',name:'System Design Masterclass'},null,2));
  writeFileSync(join(comp,'hyperframes.json'),JSON.stringify({$schema:'https://hyperframes.heygen.com/schema/hyperframes.json',paths:{blocks:'compositions',components:'compositions/components',assets:'assets'}},null,2));
}
// Only the CLI entrypoint launches rendering; pure helpers live in separate modules.
if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) main().catch(e=>{console.error(e);process.exitCode=1});
