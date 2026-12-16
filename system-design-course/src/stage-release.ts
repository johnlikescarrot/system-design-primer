import { open,readFile,writeFile,mkdir,rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { ROOT,run,main } from './util.js';
import { resolve } from 'node:path';

/** Transport only: no binary part is committed or attached to a Git ref. */
export async function stageRelease(){
 process.chdir(ROOT);await mkdir('.cache',{recursive:true});
 const report=JSON.parse(await readFile('output/verification.json','utf8'));
 const course=JSON.parse(await readFile('output/course.json','utf8'));
 assert.equal(report.status,'passed');assert.equal(course.ready,true);
 const notes=await readFile('output/RELEASE-NOTES.md','utf8');assert.ok(notes.includes(report.video.sha256),'Measured release notes must identify the exact verified MP4');
 const browser=JSON.parse(await readFile('output/browser-verification.json','utf8'));assert.equal(browser.status,'passed');assert.equal(browser.videoSha256,report.video.sha256);
 const review=JSON.parse(await readFile('content/source-review.json','utf8'));assert.equal(review.status,'complete');assert.deepEqual(review.pendingFiles,[]);
 const repo=(await run('gh',['repo','view','--json','nameWithOwner','--jq','.nameWithOwner'])).trim();assert.match(repo,/^[\w.-]+\/[\w.-]+$/);
 const cache:Record<string,string>=await readFile('.cache/release-staging.json','utf8').then(JSON.parse).catch(()=>({}));
 const parts:{sha:string;bytes:number}[]=[],digest=createHash('sha256'),file=await open('output/system-design-masterclass.mp4','r');let total=0;
 try{
  while(true){
   const buffer=Buffer.alloc(40_000_000),{bytesRead}=await file.read(buffer,0,buffer.length,null);if(!bytesRead)break;
   const bytes=buffer.subarray(0,bytesRead),partSha256=createHash('sha256').update(bytes).digest('hex'),key=repo+':'+partSha256;
   const expected=createHash('sha1').update(`blob ${bytesRead}\0`).update(bytes).digest('hex');
   let sha=cache[key];digest.update(bytes);total+=bytesRead;
   if(!sha){
    const input=resolve('.cache/release-part.json');
    await writeFile(input,JSON.stringify({content:bytes.toString('base64'),encoding:'base64'}));
    try{
     for(let attempt=1;attempt<=5;attempt++){
      try{const response=JSON.parse(await run('gh',['api','--method','POST',`repos/${repo}/git/blobs`,'--input',input]));sha=response.sha;assert.equal(sha,expected);break;}
      catch(error){if(attempt===5||!/HTTP (?:429|5\d\d)|EOF|connection reset|timed?\s*out/i.test(String(error)))throw error;console.warn(`Transient staging failure; retry ${attempt}/4 for part ${parts.length+1}.`);await new Promise(r=>setTimeout(r,attempt*2000));}
     }
     cache[key]=sha;await writeFile('.cache/release-staging.json',JSON.stringify(cache,null,2)+'\n');
    }finally{await rm(input,{force:true});}
   }
   assert.equal(sha,expected);parts.push({sha,bytes:bytesRead});console.log(`Staged binary part ${parts.length}: ${(bytesRead/1e6).toFixed(2)} MB (${sha})`);
  }
 }finally{await file.close();}
 assert.equal(total,report.video.bytes);assert.equal(digest.digest('hex'),report.video.sha256);
 await writeFile('output/publish-request.json',JSON.stringify({state:'publish',format:'github-git-blobs-v1',sha256:report.video.sha256,bytes:total,parts},null,2)+'\n');
 console.log('Release request prepared. Commit and push it on the current branch to run the checksum-gated publisher.');
}
if(main(import.meta.url))await stageRelease();
