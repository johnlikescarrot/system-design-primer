import { readFile,writeFile,mkdir,stat,rm,rename } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';
import { browserOptions } from './browser.js';
import { buildCourse } from './build.js';
import { loadChapters } from './curriculum.js';
import { resolveHyperFramesBrowserRuntimePath } from '../vendor/open-design/hyperframes-runtime.js';
import { writeAmbientScore } from './audio.js';
import { ROOT,FFMPEG,FFPROBE,exists,run,main } from './util.js';
import type { TimedScene } from './types.js';
export const MOTION_CADENCE_SECONDS=.5;
export function frameSchedule(scenes:TimedScene[],duration:number,continuous=false):number[]{
 if(!Number.isFinite(duration)||duration<=0)throw new Error('duration must be positive and finite');
 // Full-rate capture is available for high-motion review; default still samples every half second.
 if(continuous)return Array.from({length:Math.ceil(duration*24)},(_,i)=>i/24);
 const values=new Set<number>();
 const add=(t:number)=>values.add(Math.max(0,Math.min(Math.round(t*24),Math.round(duration*24)-1)));
 for(let i=0;i<Math.ceil(duration/MOTION_CADENCE_SECONDS);i++)add(i*MOTION_CADENCE_SECONDS);
 for(const s of scenes){for(let f=0;f<=27;f++)add(s.start+f/24);for(const q of s.sentences)add(s.start+q.start+.04);add(s.start+s.duration-1/24);}
 add(duration-1/24);return [...values].sort((a,b)=>a-b).map(f=>f/24);
}
export const RENDER_PROFILE='animated-2fps-score-v1';
export const normalizationHash=(chapterHashes:string[],duration:number)=>createHash('sha256').update(JSON.stringify([chapterHashes,duration,'limited-bt709-crf18-v1'])).digest('hex');
const continuous=process.argv.includes('--continuous-motion'),music=process.argv.includes('--soundtrack');
const follow=process.argv.includes('--follow'),only=process.argv.find(x=>x.startsWith('--chapter='))?.split('=')[1];
export async function renderCourse(){
 process.chdir(ROOT);await mkdir('.cache/render',{recursive:true});
 const chapters=await loadChapters(),browser=await puppeteer.launch(await browserOptions());
 const page=await browser.newPage();const errors:string[]=[];page.on('pageerror',e=>errors.push(String(e)));
 const report:any[]=[];
 try{
  for(const c of chapters){if(only&&c.id!==only)continue;
   let announced=false;
   while(!await Promise.all(c.lessons.map((_,i)=>exists(resolve('.cache/speech',`${c.id}-${String(i+1).padStart(2,'0')}.json`)))).then(a=>a.every(Boolean))){
    if(!follow)throw new Error(`Chapter ${c.id} narration is incomplete`);
    if(!announced){console.log(`Waiting for chapter ${c.id} narration…`);announced=true;}
    await new Promise(r=>setTimeout(r,5000));
   }
   const course=await buildCourse(),chapter=course.chapters.find(x=>x.id===c.id)!;
   if(!chapter.ready)throw new Error(`Chapter ${c.id} has stale narration metadata`);
   const source=resolve('motion-source','chapter-'+c.id,'index.html'),html=await readFile(source,'utf8'),hash=createHash('sha256').update(html+RENDER_PROFILE+(continuous?'-continuous-24fps-v1':'')).digest('hex');
   const segment=resolve('.cache/render',`chapter-${c.id}.mp4`),done=resolve('.cache/render',`chapter-${c.id}.json`);
   if(await exists(segment)&&await readFile(done,'utf8').then(JSON.parse).then(j=>j.hash===hash).catch(()=>false)){console.log(`Chapter ${c.id} render cached.`);continue;}
   const dir=resolve('.cache/render','frames-'+c.id);await mkdir(dir,{recursive:true});
   const before=errors.length;await page.goto(pathToFileURL(source).href,{waitUntil:'load',timeout:120000});
   await page.addScriptTag({path:resolveHyperFramesBrowserRuntimePath()});
   await page.waitForFunction('window.__courseReady === true && window.__renderReady === true',{timeout:60000});
   await page.evaluate(async()=>{await document.fonts.ready;const w=window as any;w.__player.pause();w.gsap?.ticker?.sleep?.();document.querySelectorAll('audio').forEach(a=>{a.muted=true;a.pause();});});
   const local=course.scenes.filter(s=>s.chapterId===c.id).map(s=>({...s,start:s.start-chapter.start})),times=frameSchedule(local,chapter.duration,continuous),frames:string[]=[];
   const runtime=await page.evaluate(()=>{const w=window as any;return {ready:w.__renderReady,api:'window.__player.seek',keys:Object.keys(w.__player??{}).slice(0,7),registered:Object.keys(w.__timelines??{})};});
   console.log(JSON.stringify({chapter:c.id,captureFrames:times.length,duration:chapter.duration,runtime}));
   // Layout audit uses every fully entered lesson, not just five random timestamps.
   for(const s of local){await seek(page,s.start+1.25);const violations=await page.evaluate(()=>{
     const visible=[...document.querySelectorAll<HTMLElement>('.scene')].filter(e=>getComputedStyle(e).display!=='none');const el=visible.at(-1);if(!el)return ['no active scene'];
     const bad:string[]=[];for(const n of el.querySelectorAll<HTMLElement>('h1,.point,.metric,pre,.footer,.topline')){const r=n.getBoundingClientRect();if(r.left< -1||r.top< -1||r.right>1921||r.bottom>1076||n.scrollWidth>n.clientWidth+6)bad.push(n.className||n.tagName);}
     const grid=el.querySelector('.main-grid')!.getBoundingClientRect(),foot=el.querySelector('.footer')!.getBoundingClientRect();if(grid.bottom>foot.top+1)bad.push('main overlaps footer');const h=el.querySelector('h1')!.getBoundingClientRect();if(h.bottom>grid.top+1)bad.push('heading overlaps main');return bad;
    });if(violations.length)throw new Error(`Layout overflow ${s.id}: ${violations.join(', ')}`);
   }
   for(let i=0;i<times.length;i++){
    await seek(page,times[i]);const file=resolve(dir,String(i).padStart(5,'0')+'.jpg');await writeFile(file,await page.screenshot({type:'jpeg',quality:94,fullPage:false}));frames.push(file);
    if(i%120===0)console.log(`Chapter ${c.id}: captured ${i+1}/${times.length}`);
   }
   if(errors.length>before)throw new Error(`Browser errors: ${errors.slice(before).join('; ')}`);
   const list=frames.map((f,i)=>`file '${f.replace(/'/g,"'\\''")}'\noption framerate 24\nduration ${i<frames.length-1?(times[i+1]-times[i]).toFixed(8):(chapter.duration-times[i]).toFixed(8)}`).join('\n')+`\nfile '${frames.at(-1)}'\noption framerate 24\n`;
   const listPath=resolve(dir,'frames.txt');await writeFile(listPath,list);
   await run(FFMPEG,['-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',listPath,'-an','-c:v','libx264','-preset','medium','-crf','24','-bf','0','-tune','stillimage','-pix_fmt','yuv420p','-enc_time_base','1:24','-fps_mode','vfr','-video_track_timescale','24000','-t',chapter.duration.toFixed(8),'-movflags','+faststart',segment]);
   const probe=JSON.parse(await run(FFPROBE,['-v','error','-show_entries','format=duration','-of','json',segment]));if(Math.abs(Number(probe.format.duration)-chapter.duration)>1/24+.001)throw new Error(`Chapter ${c.id} encoded duration mismatch`);
   const info={chapter:c.id,hash,frames:times.length,duration:chapter.duration,bytes:(await stat(segment)).size,runtime,layoutLessonsAudited:local.length,browserErrors:errors.slice(before)};
   await writeFile(done,JSON.stringify(info,null,2)+'\n');report.push(info);
   if(c.id==='01'){await seek(page,1.25);await writeFile(resolve('output','poster.jpg'),await page.screenshot({type:'jpeg',quality:94}));}
   console.log(`Chapter ${c.id} encoded: ${(info.bytes/1e6).toFixed(2)} MB`);
   // Intermediate captures are intentionally cache-only and can be regenerated.
   if(process.env.KEEP_CAPTURE_FRAMES!=='1')await rm(dir,{recursive:true,force:true});
  }
 }finally{await browser.close();}
 if(only){console.log('Requested chapter render complete.');return;}
 const course=await buildCourse({requireAudio:true});
 const list=resolve('.cache/render/chapters.txt');await writeFile(list,chapters.map(c=>`file '${resolve('.cache/render','chapter-'+c.id+'.mp4')}'\nduration ${course.chapters.find(x=>x.id===c.id)!.duration.toFixed(8)}`).join('\n')+'\n');
 const chapterReports=await Promise.all(chapters.map(c=>readFile(resolve('.cache/render','chapter-'+c.id+'.json'),'utf8').then(JSON.parse)));
 const normalized=resolve('.cache/render/normalized-video.mp4'),normalizedMeta=resolve('.cache/render/normalized-video.json'),normalizedHash=normalizationHash(chapterReports.map(c=>c.hash),course.duration);
 if(!await exists(normalized)||!await readFile(normalizedMeta,'utf8').then(JSON.parse).then(j=>j.hash===normalizedHash).catch(()=>false)){
  console.log('Normalizing sparse video to limited-range BT.709…');
  await run(FFMPEG,['-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',list,'-map','0:v:0','-an','-vf','scale=in_range=full:out_range=limited:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','medium','-crf','18','-bf','0','-tune','stillimage','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-enc_time_base','1:24','-fps_mode','vfr','-video_track_timescale','24000','-t',course.duration.toFixed(8),'-movflags','+faststart',normalized]);
  await writeFile(normalizedMeta,JSON.stringify({hash:normalizedHash},null,2)+'\n');
 }else console.log('Normalized BT.709 video cached.');
 const destination=resolve('output/system-design-masterclass.mp4'),temporary=resolve('.cache/render/final-mux.mp4'),score=resolve('.cache/audio/ambient-score.wav');
 if(music&&!await exists(score))await writeAmbientScore(score);
 console.log('Muxing narration, optional continuous original ambient score, captions, and chapters…');
 const audioInput=music?['-stream_loop','-1','-i',score]:[];
 const audioMap=music?['-filter_complex','[1:a]volume=1.0[narration];[2:a]volume=0.20[score];[narration][score]amix=inputs=2:duration=first:dropout_transition=0,loudnorm=I=-16:TP=-3.5:LRA=11[mix]','-map','[mix]']:['-map','1:a:0','-af','loudnorm=I=-16:TP=-3.5:LRA=11'];
 const metadataInput=music?'3':'2',captionInput=music?'4':'3';
 await run(FFMPEG,['-hide_banner','-loglevel','error','-y','-i',normalized,'-i',resolve('.cache/audio/master.wav'),...audioInput,'-f','ffmetadata','-i',resolve('.cache/chapters.ffmeta'),'-i',resolve('output/captions.srt'),'-map','0:v:0',...audioMap,'-map',`${captionInput}:0`,'-map_metadata',metadataInput,'-map_chapters',metadataInput,'-c:v','copy','-c:a','aac','-b:a',music?'96k':'64k','-ac','1','-ar','24000','-c:s','mov_text','-metadata:s:s:0','language=eng','-metadata:s:a:0','language=eng','-t',course.duration.toFixed(8),'-movflags','+faststart',temporary]);
 await rename(temporary,destination);
 await writeFile('output/render-report.json',JSON.stringify({renderer:'TypeScript capture of OpenDesign HyperFrames compositions',motionSampleCadenceSeconds:continuous?1/24:MOTION_CADENCE_SECONDS,continuousMotion:continuous,staticHolds:continuous?'None: 24 fps capture':'Variable-frame-rate holds are limited to half-second motion samples plus denser entrance and narration cues',width:1920,height:1080,finalVideoEncoding:{codec:'H.264',pixelFormat:'yuv420p',range:'limited',matrix:'BT.709',crf:18,reason:'Normalize full-range BT.601 JPEG-derived chapter caches to explicitly tagged, broadly compatible limited-range BT.709.'},normalizedVideoHash:normalizedHash,audioEncoding:{codec:'AAC',bitrateKbps:music?96:64,targetIntegratedLufs:-16,limiterTruePeakDb:-3.5,continuousOriginalAmbientScore:music,scoreLoopSeconds:music?64:0,scorePreMixGainDb:music?-13.98:null},chapters:chapterReports,bytes:(await stat(destination)).size},null,2)+'\n');
 console.log(`FINAL MP4 READY: ${destination} (${((await stat(destination)).size/1e6).toFixed(2)} MB)`);
}
async function seek(page:any,t:number){await page.evaluate(async(time:number)=>{const w=window as any;w.__player.pause();w.__player.seek(time);w.__courseSeek(time);},t);}
if(main(import.meta.url))await renderCourse();
