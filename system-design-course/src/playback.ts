import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile,writeFile } from 'node:fs/promises';
import puppeteer from 'puppeteer-core';
import { browserOptions } from './browser.js';
import { startServer } from './serve.js';
import { ROOT,main } from './util.js';
import type { Course } from './build.js';

/** Actual H.264/AAC playback and HTTP range-backed seeks, not composition seeks. */
export async function verifyBrowserPlayback(){
 process.chdir(ROOT);
 const course:Course=JSON.parse(await readFile('output/course.json','utf8'));
 const verification=JSON.parse(await readFile('output/verification.json','utf8'));
 assert.equal(course.ready,true);assert.equal(verification.status,'passed');
 const server=startServer(0);await once(server,'listening');
 const browser=await puppeteer.launch(await browserOptions());
 const errors:string[]=[],rangeResponses:{status:number;contentRange:string}[]=[];
 try{
  const page=await browser.newPage();page.on('pageerror',e=>errors.push(String(e)));
  page.on('response',r=>{if(r.url().endsWith('system-design-masterclass.mp4'))rangeResponses.push({status:r.status(),contentRange:r.headers()['content-range']??''});});
  const port=(server.address() as any).port;await page.goto(`http://127.0.0.1:${port}/`,{waitUntil:'load'});
  await page.waitForFunction('document.querySelector("video").readyState >= 2 || document.querySelector("video").error',{timeout:60000});
  const metadata=await page.evaluate(()=>{const v=document.querySelector('video')!;return {duration:v.duration,width:v.videoWidth,height:v.videoHeight,error:v.error?.message,status:document.querySelector('[role=status]')?.textContent,chapterButtons:document.querySelectorAll('nav button:not(:disabled)').length};});
  assert.ok(!metadata.error,metadata.error);assert.equal(metadata.width,1920);assert.equal(metadata.height,1080);assert.ok(Math.abs(metadata.duration-course.duration)<.09);assert.equal(metadata.chapterButtons,33);assert.match(metadata.status??'',/Final MP4 verified/);
  await page.evaluate(()=>{
   const w=window as any,v=document.querySelector('video')!;
   const context=new AudioContext(),analyser=context.createAnalyser();analyser.fftSize=2048;
   context.createMediaElementSource(v).connect(analyser);analyser.connect(context.destination);
   w.__audioProbe={context,analyser};
  });
  await page.click('nav button');
  await page.evaluate(async()=>{await (window as any).__audioProbe.context.resume();});
  await page.waitForFunction('document.querySelector("video").currentTime > 1.5',{timeout:30000});
  const audio=await page.evaluate(async()=>{
   const {context,analyser}=(window as any).__audioProbe,values=new Float32Array(analyser.fftSize);let maxRms=0,maxPeak=0;const start=performance.now();
   while(performance.now()-start<1200){analyser.getFloatTimeDomainData(values);let sum=0;for(const value of values){sum+=value*value;maxPeak=Math.max(maxPeak,Math.abs(value));}maxRms=Math.max(maxRms,Math.sqrt(sum/values.length));await new Promise(requestAnimationFrame);}
   document.querySelector('video')!.pause();return {contextState:context.state,sampledSeconds:1.2,maxRms,maxPeak};
  });
  assert.equal(audio.contextState,'running');assert.ok(audio.maxRms>1e-4,'Browser decoded no audible AAC activity');
  const seeks:{chapter:string;target:number;actual:number}[]=[];
  for(const chapter of course.chapters){
   const target=chapter.start+Math.min(2,chapter.duration/2);
   await page.evaluate(t=>{const v=document.querySelector('video')!;v.pause();v.currentTime=t;},target);
   await page.waitForFunction('!document.querySelector("video").seeking && document.querySelector("video").readyState >= 2',{timeout:60000});
   const actual=await page.evaluate(()=>document.querySelector('video')!.currentTime);assert.ok(Math.abs(actual-target)<.09,`Browser seek ${chapter.id}`);seeks.push({chapter:chapter.id,target,actual});
  }
  await page.evaluate(t=>{document.querySelector('video')!.currentTime=t;},course.duration-.25);
  await page.waitForFunction('!document.querySelector("video").seeking && document.querySelector("video").readyState >= 2');
  const end=await page.evaluate(()=>{const v=document.querySelector('video')!;return {currentTime:v.currentTime,error:v.error?.message,quality:v.getVideoPlaybackQuality(),captionTracks:Array.from(v.textTracks).map(t=>({kind:t.kind,language:t.language,cues:t.cues?.length}))};});
  assert.ok(!end.error,end.error);assert.ok(Math.abs(end.currentTime-(course.duration-.25))<.09);
  assert.ok(end.captionTracks.some(t=>t.language==='en'&&(t.cues??0)>1000),'English caption track did not load');
  assert.ok(rangeResponses.some(r=>r.status===206&&r.contentRange.startsWith('bytes ')),'Browser did not use HTTP byte ranges');assert.equal(errors.length,0,errors.join('; '));
  const report={status:'passed',videoSha256:verification.video.sha256,browser:await browser.version(),metadata,audio,seeks,finalSeek:end.currentTime,captionTracks:end.captionTracks,rangeRequests:rangeResponses.length,browserErrors:errors,limits:['The 1.2-second Web Audio probe verifies decoded signal activity, not a full subjective listening review.','All chapter seeks are checked; every encoded frame is separately checked by the FFmpeg full-decode verifier.']};
  await writeFile('output/browser-verification.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));return report;
 }finally{await browser.close();server.closeAllConnections();await new Promise<void>((ok,fail)=>server.close(e=>e?fail(e):ok()));}
}
if(main(import.meta.url))await verifyBrowserPlayback();
