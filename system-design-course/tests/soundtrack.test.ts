import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp,rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { AMBIENT_SOURCE, AMBIENT_MIX } from '../src/soundtrack.js';
import { readPcm, SAMPLE_RATE } from '../src/audio.js';
import { FFMPEG, run } from '../src/util.js';

test('ambient bed spans a silent narration',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'course-audio-'));
 try {
  const file=join(dir,'mix.wav');
  // Match the input indices used by the final mux.
  await run(FFMPEG,['-hide_banner','-loglevel','error','-y',
   '-f','lavfi','-i','color=c=black:s=16x16:r=1:d=5',
   '-f','lavfi','-t','5','-i','anullsrc=r=24000:cl=mono',
   '-f','lavfi','-t','5','-i','anullsrc=r=24000:cl=mono',
   '-f','lavfi','-t','5','-i','anullsrc=r=24000:cl=mono',
   '-f','lavfi','-i',AMBIENT_SOURCE,
   '-filter_complex',AMBIENT_MIX,'-map','[a]','-t','5','-ar','24000','-ac','1','-c:a','pcm_s16le',file]);
  const pcm=await readPcm(file);
  assert.equal(pcm.length,5*SAMPLE_RATE*2);
  for(let second=0;second<5;second++){
   let energy=0;
   for(let i=second*SAMPLE_RATE;i<(second+1)*SAMPLE_RATE;i++)energy+=pcm.readInt16LE(i*2)**2;
   assert.ok(Math.sqrt(energy/SAMPLE_RATE)>20,`silent second ${second}`);
  }
 } finally { await rm(dir,{recursive:true,force:true}); }
});
