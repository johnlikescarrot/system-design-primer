/** Motion-finishing pass for the Open Design HyperFrames master. */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { readFile, stat, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const RATE = 48000;
const PERIOD = 32;
export function score() {
 const n = RATE * PERIOD, wav = Buffer.alloc(44 + n * 4);
 wav.write('RIFF'); wav.writeUInt32LE(wav.length - 8, 4); wav.write('WAVEfmt ', 8);
 wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(2, 22);
 wav.writeUInt32LE(RATE, 24); wav.writeUInt32LE(RATE * 4, 28); wav.writeUInt16LE(4, 32);
 wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(n * 4, 40);
 const chords = [[48,55,62,64], [45,52,59,60], [41,48,55,57], [43,50,57,62]];
 const tau = 2 * Math.PI;
 // Eight-second harmonies with a two-second overlap, including across the loop boundary.
 for (let i = 0; i < n; i++) {
  const t = i / RATE, chord = Math.floor(t / 8), local = t % 8;
  const overlap = Math.min(local / 2, 1), blend = .5 - .5 * Math.cos(Math.PI * overlap);
  for (let channel = 0; channel < 2; channel++) {
   let value = 0;
   for (const [index, age, gain] of [[chord, local, blend], [(chord + 3) % 4, local + 8, 1 - blend]]) {
    chords[index].forEach((pitch, voice) => {
     const phase = tau * 440 * 2 ** ((pitch - 69) / 12) * age;
     const pan = (voice % 2 === channel ? 1 : .65);
     value += gain * pan * (Math.sin(phase) + .09 * Math.sin(phase * 2 + channel * .4)) * .11;
    });
   }
   wav.writeInt16LE(Math.round(value * 32767), 44 + i * 4 + channel * 2);
  }
 }
 return wav;
}

type Chapter = {id:string;start:number;duration:number;title:string};
const stamp = (t:number) => {
 const cs = Math.round(t * 100);
 return `${Math.floor(cs/360000)}:${String(Math.floor(cs/6000)%60).padStart(2,'0')}:${String(Math.floor(cs/100)%60).padStart(2,'0')}.${String(cs%100).padStart(2,'0')}`;
};
export function motionRail(chapters:Chapter[]) {
 const lines = [`[Script Info]\nScriptType: v4.00+\nPlayResX: 1920\nPlayResY: 1080\nWrapStyle: 2\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\nStyle: Default,DejaVu Sans,21,&H00F4F1E4,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text`];
 const cue = (a:number,b:number,text:string) => lines.push(`Dialogue: 0,${stamp(a)},${stamp(b)},Default,,0,0,0,,${text}`);
 for (const c of chapters) {
  const end = c.start + c.duration;
  if (/[{}\\\r\n]/.test(c.title)) throw new Error('Invalid chapter label');
  cue(c.start,end,`{\\pos(68,1012)\\b1\\c&HACED79&}CH ${c.id}  {\\b0\\c&HF4F1E4&} /  ${c.title}`);
  cue(c.start,end,'{\\pos(1260,1012)\\fs17\\c&HACED79&}CHAPTER PROGRESS');
  const bar = '{\\p1}m 0 0 l 10 0 10 3 0 3';
  cue(c.start,end,`{\\move(1260,1045,1840,1045)\\c&HACED79&}${bar}`);
  for (let t=c.start; t<end; t+=1.5) {
   const b = Math.min(t+1.5,end), reverse = Math.round((t-c.start)/1.5)%2;
   const [x,y] = reverse ? [1852, 1260] : [1260, 1852];
   cue(t,b,`{\\move(${x},1054,${y},1054)\\c&HFA9B62&}${bar}`);
  }
 }
 return lines.join('\n')+'\n';
}

async function digest(path:string) {
 const hash = createHash('sha256');
 for await (const chunk of createReadStream(path)) hash.update(chunk);
 return hash.digest('hex');
}
function run(command:string,args:string[],cwd:string,capture=false) {
 const p=spawnSync(command,args,{cwd,encoding:'utf8',stdio:['ignore',capture?'pipe':'inherit','inherit']});
 if(p.error) throw p.error;
 if(p.status!==0) throw new Error(`${command} failed (${p.status ?? p.signal})`);
 return p.stdout;
}
async function finish(input:string, directory:string, preview:boolean) {
 input=resolve(input); directory=resolve(directory);
 const chapters:Chapter[]=JSON.parse(await readFile(new URL('../output/chapters.json',import.meta.url),'utf8'));
 const baseline=JSON.parse(await readFile(new URL('../output/verification.json',import.meta.url),'utf8'));
 if (!preview && await digest(input)!==baseline.video.sha256) throw new Error('Input is not the pinned Open Design release master');
 const duration=preview?12:baseline.durationSeconds;
 const output=resolve(directory,'system-design-masterclass.mp4');
 if(input===output) throw new Error('Input and output must differ');
 await writeFile(resolve(directory,'rail.ass'),motionRail(preview?[{...chapters[0],duration}]:chapters));
 await writeFile(resolve(directory,'score.wav'),score());
 const ff=process.env.FFMPEG_PATH??'ffmpeg', fp=process.env.FFPROBE_PATH??'ffprobe';
 run(ff,['-v','error','-stats','-nostdin','-y','-i',input,'-stream_loop','-1','-i','score.wav',
  '-filter_complex','[0:v]fps=24,scale=1760:990:flags=lanczos,pad=1920:1080:80:0:color=0x081421,ass=rail.ass[v];[1:a]volume=0.085[music];[0:a]aresample=48000,aformat=channel_layouts=stereo[voice];[voice][music]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.9:level=false:latency=true[a]',
  '-map','[v]','-map','[a]','-map','0:s?','-map_chapters','0','-c:s','copy','-c:v','libx264','-threads','4','-preset','veryfast','-crf','14','-maxrate','1500k','-bufsize','3000k','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-c:a','aac','-b:a','224k','-movflags','+faststart','-t',String(duration),output],directory);
 const probe=JSON.parse(run(fp,['-v','error','-show_streams','-show_format','-show_chapters','-of','json',output],directory,true));
 const v=probe.streams.find((s:{codec_type:string})=>s.codec_type==='video'), a=probe.streams.find((s:{codec_type:string})=>s.codec_type==='audio');
 const {size}=await stat(output);
 if(Math.abs(Number(v.duration)-duration)>.09 || Math.abs(Number(a.duration)-duration)>.09 || v.width!==1920 || v.height!==1080 || v.avg_frame_rate!=='24/1' || a.channels!==2) throw new Error('Unexpected output media properties');
 if(!preview && (probe.chapters.length!==chapters.length || !probe.streams.some((s:{codec_type:string})=>s.codec_type==='subtitle') || size<=baseline.video.bytes || size>=2*1024**3)) throw new Error('Output failed parity or release size checks');
 run(ff,['-v','error','-xerror','-i',output,'-map','0:v:0','-map','0:a:0','-f','null','-'],directory);
 const sha=await digest(output);
 await writeFile(resolve(directory,'SHA256SUMS'),`${sha}  system-design-masterclass.mp4\n`);
 await writeFile(resolve(directory,'motion-edition-verification.json'),JSON.stringify({sha256:sha,bytes:size,duration,chapters:probe.chapters.length,width:1920,height:1080,fps:24,audio:'Stereo AAC, narration plus original repeating ambient score',motion:'Chapter progress and moving packet rail authored in TypeScript',fullDecode:true},null,2)+'\n');
}
if (process.argv[1] && resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
 const [, , input, directory, flag] = process.argv;
 if (!input || !directory) throw new Error('Usage: tsx motion-edition.ts INPUT OUTPUT_DIRECTORY [--preview]');
 await finish(input,directory,flag==='--preview');
}
