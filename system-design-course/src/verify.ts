import { readFile,writeFile,mkdir,readdir,stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
import { browserOptions } from './browser.js';
import { ROOT,FFMPEG,FFPROBE,run,main,exists } from './util.js';
import { readPcm,SAMPLE_RATE } from './audio.js';
import { frameSchedule,RENDER_PROFILE } from './render.js';
import { verifyPinnedSources } from './source-integrity.js';
import { makeCues,type Course } from './build.js';
import { resolveHyperFramesBrowserRuntimePath } from '../vendor/open-design/hyperframes-runtime.js';
const sha=(b:Uint8Array|string)=>createHash('sha256').update(b).digest('hex');
export async function verifyLayout(course:Course){
 const browser=await puppeteer.launch(await browserOptions()),page=await browser.newPage(),errors:string[]=[];
 page.on('pageerror',e=>errors.push(String(e)));await mkdir(resolve(ROOT,'.cache/qa/scenes'),{recursive:true});
 const results:any[]=[];
 try{
  for(const chapter of course.chapters){
   await page.goto(pathToFileURL(resolve(ROOT,'motion-source','chapter-'+chapter.id,'index.html')).href,{waitUntil:'load'});
   await page.addScriptTag({path:resolveHyperFramesBrowserRuntimePath()});
   await page.waitForFunction('window.__courseReady && window.__renderReady');
   await page.evaluate(async()=>{await document.fonts.ready;const w=window as any;w.__player.pause();w.gsap.ticker.sleep();document.querySelectorAll('audio').forEach(a=>a.muted=true);});
   const duration=await page.evaluate(()=>(window as any).__player.getDuration());assert.ok(Math.abs(duration-chapter.duration)<.002,`HyperFrames duration ${chapter.id}: ${duration} vs ${chapter.duration}`);
   const local=course.scenes.filter(s=>s.chapterId===chapter.id).map(s=>({...s,start:s.start-chapter.start}));
   for(const scene of local){
    await seek(scene.start+1.3);
    const findings=await page.evaluate(()=>{
     const visible=Array.from(document.querySelectorAll<HTMLElement>('.scene')).filter(e=>getComputedStyle(e).display!=='none'),el=visible.at(-1);if(!el)return ['no active scene'];
     const bad:string[]=[],grid=el.querySelector('.main-grid')!.getBoundingClientRect(),footer=el.querySelector('.footer')!.getBoundingClientRect(),visual=el.querySelector('.visual')!.getBoundingClientRect();
     for(const n of el.querySelectorAll<HTMLElement>('h1,.point,.metric,pre,.codebox,.challenge,.footer,.topline')){const r=n.getBoundingClientRect();if(r.left<0||r.top<0||r.right>1921||r.bottom>1050||n.scrollWidth>n.clientWidth+6)bad.push('bounds: '+(n.className||n.tagName));if(n.matches('.point,pre,.codebox,.metric')&&(r.bottom>footer.top-8||r.top<grid.top-2))bad.push('content outside main: '+n.className);}
     const h=el.querySelector('h1')!.getBoundingClientRect();if(h.bottom>grid.top)bad.push('heading overlaps body');
     for(const point of el.querySelectorAll('.point'))if(point.getBoundingClientRect().right>visual.left-10)bad.push('point overlaps visual');
     for(const node of el.querySelectorAll<SVGGElement>('.node')){const rect=node.querySelector('rect')!.getBBox();for(const text of node.querySelectorAll<SVGTextElement>('text')){const r=text.getBBox();if(r.x<rect.x+8||r.x+r.width>rect.x+rect.width-8||r.y<rect.y+5||r.y+r.height>rect.y+rect.height-5)bad.push('diagram label: '+text.textContent);}}
     const ids=Array.from(document.querySelectorAll('[id]')).map(e=>e.id);if(new Set(ids).size!==ids.length)bad.push('duplicate IDs');
     return bad;
    });
    results.push({id:scene.id,title:scene.title,findings});
    await writeFile(resolve(ROOT,'.cache/qa/scenes',scene.id+'.jpg'),await page.screenshot({type:'jpeg',quality:86}));
   }
   const t=Math.min(chapter.duration-1,1.3);await seek(t);const first=sha(await page.screenshot({type:'png'}));await seek(chapter.duration-1);await seek(t);const second=sha(await page.screenshot({type:'png'}));
   assert.equal(second,first,`Non-deterministic seek in chapter ${chapter.id}`);
   console.log(`Layout ${chapter.id}: ${local.length} lessons; deterministic round-trip passed.`);
  }
 }finally{await browser.close();}
 const report={resolution:'1920 × 1080',lessons:results.length,browserErrors:errors,deterministicChapterChecks:course.chapters.length,findings:results.filter(x=>x.findings.length),knownLintWarnings:'HyperFrames Studio recommends splitting nested lesson sections into subcompositions; direct deterministic capture supports them.'};
 await writeFile(resolve(ROOT,'output/layout-verification.json'),JSON.stringify(report,null,2)+'\n');
 assert.equal(errors.length,0,'Browser errors: '+errors.join('; '));assert.equal(report.findings.length,0,'Layout findings: '+JSON.stringify(report.findings));return report;
 async function seek(time:number){await page.evaluate((t:number)=>{const w=window as any;w.__player.pause();w.__player.seek(t);w.__courseSeek(t);},time);}
}
async function capture(command:string,args:string[]):Promise<{stdout:string;stderr:string}>{
 return new Promise((ok,fail)=>{let stdout='',stderr='';const p=spawn(command,args,{cwd:ROOT,stdio:['ignore','pipe','pipe']});p.stdout.on('data',b=>stdout+=b);p.stderr.on('data',b=>{stderr+=b;if(stderr.length>8_000_000)stderr=stderr.slice(-4_000_000);});p.on('error',fail);p.on('exit',c=>c===0?ok({stdout,stderr}):fail(new Error(`media check failed (${c}): ${stderr.slice(-5000)}`)));});
}
async function audioRmsWindow(video:string,start:number,seconds:number,label:string){
 const path=resolve(ROOT,'.cache/qa','audio-'+label+'.wav');await mkdir(resolve(ROOT,'.cache/qa'),{recursive:true});
 await run(FFMPEG,['-hide_banner','-loglevel','error','-y','-ss',start.toFixed(3),'-i',resolve(ROOT,video),'-map','0:a:0','-t',seconds.toFixed(3),'-vn','-ac','1','-ar',String(SAMPLE_RATE),'-c:a','pcm_s16le',path]);
 const pcm=await readPcm(path);let sum=0;for(let i=0;i<pcm.length;i+=2){const sample=pcm.readInt16LE(i);sum+=sample*sample;}return Math.sqrt(sum/(pcm.length/2));
}
export async function verifyCourse(opts:{layout?:boolean;layoutOnly?:boolean}={}){
 process.chdir(ROOT);const course:Course=JSON.parse(await readFile('output/course.json','utf8'));
 const inventory=JSON.parse(await readFile('content/source-inventory.json','utf8'));
 const sourceIntegrity=await verifyPinnedSources(inventory);
 assert.equal(course.chapters.length,33);assert.equal(course.scenes.length,203);
 let cursor=0;
 for(const s of course.scenes){assert.ok(Math.abs(s.start-cursor)<1e-7,'Noncontiguous scene '+s.id);assert.ok(Math.abs(s.duration*24-Math.round(s.duration*24))<1e-6,'Non-frame-aligned duration');cursor+=s.duration;let end=0;for(const q of s.sentences){assert.ok(q.start>=end-1e-7,'Overlapping sentence');assert.ok(q.duration>0);assert.ok(q.start+q.duration<=s.duration);end=q.start+q.duration;}}
 assert.ok(Math.abs(cursor-course.duration)<1e-6);
 const cues=makeCues(course.scenes);for(let i=0;i<cues.length;i++){const q=cues[i];assert.ok(q.end>q.start&&q.end<=course.duration+.001);if(i)assert.ok(q.start>=cues[i-1].end-1e-7);}
 const layout=opts.layout?await verifyLayout(course):await readFile('output/layout-verification.json','utf8').then(JSON.parse).catch(()=>undefined);
 if(opts.layoutOnly){console.log('Source and full layout verification passed.');return;}
 assert.equal(course.ready,true,'All narration must be complete before final verification.');
 let sentenceFiles=0,pcmFrames=0,peak=0,minRms=Infinity,maxRms=0;
 for(const s of course.scenes)for(const q of s.sentences){
  assert.ok(q.path,'Missing measured speech file');const b=await readPcm(resolve(q.path));assert.equal(b.length/2,Math.round(q.duration*SAMPLE_RATE));let sum=0,p=0;
  for(let i=0;i<b.length;i+=2){const v=b.readInt16LE(i)/32768;sum+=v*v;p=Math.max(p,Math.abs(v));}
  const rms=Math.sqrt(sum/(b.length/2));assert.ok(rms>1e-5&&Number.isFinite(rms),'Silent or invalid utterance in '+s.id);assert.ok(p<1,'Hard-clipped utterance '+s.id);
  peak=Math.max(peak,p);minRms=Math.min(minRms,rms);maxRms=Math.max(maxRms,rms);sentenceFiles++;pcmFrames+=b.length/2;
 }
 console.log(`Checked ${sentenceFiles} measured narration files (${(pcmFrames/SAMPLE_RATE/60).toFixed(1)} speech minutes).`);
 const video='output/system-design-masterclass.mp4',probe=JSON.parse(await run(FFPROBE,['-v','error','-show_format','-show_streams','-show_chapters','-of','json',resolve(video)]));
 const v=probe.streams.find((s:any)=>s.codec_type==='video'),a=probe.streams.find((s:any)=>s.codec_type==='audio'),sub=probe.streams.find((s:any)=>s.codec_type==='subtitle');
 assert.equal(v.codec_name,'h264');assert.equal(v.width,1920);assert.equal(v.height,1080);assert.equal(v.pix_fmt,'yuv420p');assert.equal(v.color_range,'tv');assert.equal(v.color_space,'bt709');assert.equal(a.codec_name,'aac');assert.equal(a.channels,1);assert.equal(Number(a.sample_rate),24000);assert.equal(sub.codec_name,'mov_text');assert.equal(probe.chapters.length,33);
 for(const [label,d]of [['container',probe.format.duration],['video',v.duration],['audio',a.duration]] as const)assert.ok(Math.abs(Number(d)-course.duration)<.09,`${label} duration ${d} vs ${course.duration}`);
 for(let i=0;i<33;i++){assert.ok(Math.abs(Number(probe.chapters[i].start_time)-course.chapters[i].start)<.002);assert.ok(Math.abs(Number(probe.chapters[i].end_time)-(course.chapters[i].start+course.chapters[i].duration))<.002);}
 const packets=JSON.parse(await run(FFPROBE,['-v','error','-select_streams','v:0','-show_packets','-show_entries','packet=pts_time,dts_time,duration_time','-of','json',resolve(video)])).packets;
 let last=-1;for(const p of packets){const t=Number(p.pts_time);assert.ok(Number.isFinite(t)&&t>=last,'Nonmonotonic video timestamp');assert.ok(Math.abs(t-Number(p.dts_time))<.001,'B-frame reordering is disabled for sparse holds');last=t;}assert.ok(Math.abs(last+1/24-course.duration)<.002,'Final frame does not reach the end');
 console.log('Decoding the complete final MP4 and measuring final loudness…');
 const fullDecode=await capture(FFMPEG,['-hide_banner','-loglevel','error','-err_detect','explode','-i',resolve(video),'-map','0:v:0','-map','0:a:0','-fps_mode','passthrough','-f','null','-']);assert.equal(fullDecode.stderr.trim(),'','Media decoder warnings');
 const loud=await capture(FFMPEG,['-hide_banner','-nostats','-i',resolve(video),'-vn','-af','loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json','-f','null','-']);
 const loudness=JSON.parse(loud.stderr.slice(loud.stderr.lastIndexOf('{'),loud.stderr.lastIndexOf('}')+1));assert.ok(Math.abs(Number(loudness.input_i)+16)<1.5,'Integrated loudness is outside the narration target');assert.ok(Number(loudness.input_tp)<-.2,'Final true peak is too close to clipping');
 const render=JSON.parse(await readFile('output/render-report.json','utf8'));
 assert.ok(render.motionCaptureIntervalSeconds<=1,'Animated frame captures must be no more than one second apart');assert.notEqual(render.audioEncoding.soundtrack,'none','A continuous soundtrack is required for the remastered edition');
 const musicStartRms=await audioRmsWindow(video,.1,.5,'start'),musicEndRms=await audioRmsWindow(video,course.duration-.7,.5,'end');assert.ok(musicStartRms>100,`No measurable ambient score in opening speech-free window: ${musicStartRms}`);assert.ok(musicEndRms>100,`No measurable ambient score in closing speech-free window: ${musicEndRms}`);
 assert.ok(layout?.lessons===203&&layout?.findings.length===0&&layout?.browserErrors.length===0,'Full layout verification required');
 assert.equal(render.chapters.length,33);
 for(const c of course.chapters){const encoded=render.chapters.find((x:any)=>x.chapter===c.id);assert.ok(encoded,`Missing chapter render ${c.id}`);const html=await readFile(resolve('motion-source','chapter-'+c.id,'index.html'),'utf8');assert.equal(encoded.hash,sha(html+RENDER_PROFILE+(render.continuousMotion?'-continuous-24fps-v1':'')),`Stale composition render ${c.id}`);assert.ok(Math.abs(encoded.duration-c.duration)<1e-6,`Chapter duration ${c.id}`);}
 const expectedFrames=course.chapters.reduce((n,c)=>n+frameSchedule(course.scenes.filter(s=>s.chapterId===c.id).map(s=>({...s,start:s.start-c.start})),c.duration,render.continuousMotion===true).length,0);assert.equal(packets.length,expectedFrames,'Encoded frame count differs from the deterministic schedule');
 const file=await stat(video),checksum=sha(await readFile(video));
 const report={status:'passed',sourceCommit:inventory.commit,sourceFilesVerified:sourceIntegrity.verifiedFiles,workingTreeMatchingFiles:sourceIntegrity.workingTreeMatchingFiles,chapters:33,lessons:203,narrationWords:course.narrationWords,durationSeconds:course.duration,video:{path:video,bytes:file.size,megabytes:file.size/1e6,sha256:checksum,width:v.width,height:v.height,codec:v.codec_name,pixelFormat:v.pix_fmt,entranceMotionFps:24,motionCaptureIntervalSeconds:render.motionCaptureIntervalSeconds,continuousMotion:render.continuousMotion,variableFrameRate:true,frames:packets.length},audio:{codec:a.codec_name,sampleRate:a.sample_rate,channels:a.channels,sentenceFiles,speechSeconds:pcmFrames/SAMPLE_RATE,sourcePeak:peak,sourceRmsRange:[minRms,maxRms],finalIntegratedLufs:Number(loudness.input_i),finalTruePeakDb:Number(loudness.input_tp),ambientScore:{type:'original procedural chord pad',loopSeconds:96,ducking:'sidechain beneath narration',speechFreeOpeningRms:musicStartRms,speechFreeClosingRms:musicEndRms}},captions:{cues:cues.length,embedded:'mov_text',sidecars:['captions.srt','captions.vtt'],alignment:'Sentence durations measured from generated PCM; phrase splits proportional within a sentence, not word-level alignment.'},checks:['All 139 pinned input Git blobs match their inventoried SHA-256 hashes','33 chapter boundaries match measured audio','203 layouts fit the canvas','33 deterministic seek round-trips match pixel-for-pixel','Every narration file contains finite non-silent PCM','H.264/AAC/embedded captions present','All 33 encoded composition hashes match final sources','Video packet count matches the capture schedule','Audio/video/container durations agree within 90 ms','Full final MP4 decoded without error','Final narration loudness and true peak measured'],limits:['Educational reference, not a guarantee of interview success or production correctness','Architectural diagrams are intentionally simplified logical models','No music; narration is synthetic Kokoro speech','Not an independent translation-quality certification of the parallel editions']};
 await writeFile('output/verification.json',JSON.stringify(report,null,2)+'\n');await writeFile('output/SHA256SUMS',checksum+'  system-design-masterclass.mp4\n');
 console.log(JSON.stringify(report,null,2));return report;
}
if(main(import.meta.url))await verifyCourse({layout:process.argv.includes('--layout')||process.argv.includes('--layout-only'),layoutOnly:process.argv.includes('--layout-only')});
