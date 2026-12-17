import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { enhance } from '../src/enhance.js';
import { FFMPEG, FFPROBE, run } from '../src/util.js';

test('enhancement produces motion and an audible bed without overwriting the input', {timeout:120000}, async () => {
 const dir=await mkdtemp(join(tmpdir(),'course-enhance-'));
 try {
  const input=join(dir,'input.mp4'),output=join(dir,'output.mp4');
  const metadata=join(dir,'chapters.ffmeta'),subtitles=join(dir,'captions.srt');
  await writeFile(metadata,';FFMETADATA1\n[CHAPTER]\nTIMEBASE=1/1000\nSTART=0\nEND=3000\ntitle=Opening\n');
  await writeFile(subtitles,'1\n00:00:00,000 --> 00:00:02,500\nHello world\n');
  await run(FFMPEG,['-hide_banner','-loglevel','error','-y','-f','lavfi','-i','color=black:s=320x180:r=24:d=3','-f','lavfi','-i','anullsrc=r=48000:cl=stereo','-f','ffmetadata','-i',metadata,'-i',subtitles,'-map','0:v','-map','1:a','-map','3:s','-map_metadata','2','-map_chapters','2','-t','3','-c:v','libx264','-pix_fmt','yuv420p','-c:a','aac','-c:s','mov_text',input]);
  await enhance(input,output);
  const probe=JSON.parse(await run(FFPROBE,['-v','error','-show_streams','-show_format','-show_chapters','-of','json',output]));
  assert.ok(Math.abs(Number(probe.format.duration)-3)<0.1);
  assert.ok(probe.streams.some((s:any)=>s.codec_type==='video'&&s.codec_name==='h264'));
  assert.ok(probe.streams.some((s:any)=>s.codec_type==='audio'&&s.codec_name==='aac'));
  assert.equal(probe.chapters.length,1); assert.equal(probe.chapters[0].tags.title,'Opening');
  assert.ok(probe.streams.some((s:any)=>s.codec_type==='subtitle'&&s.codec_name==='mov_text'));
  const srt=join(dir,'export.srt'); await run(FFMPEG,['-hide_banner','-loglevel','error','-i',output,'-map','0:s:0',srt]);
  assert.match(await readFile(srt,'utf8'),/Hello world/);
  const frames=await run(FFMPEG,['-hide_banner','-loglevel','error','-i',output,'-vf','fps=1','-an','-f','framemd5','-']);
  const hashes=frames.split('\n').filter(s=>s&&!s.startsWith('#')).map(s=>s.split(',').at(-1)!.trim());
  assert.equal(hashes.length,3); assert.equal(new Set(hashes).size,3,'each second should contain a different image');
  const pcm=join(dir,'sound.raw');
  await run(FFMPEG,['-hide_banner','-loglevel','error','-i',output,'-vn','-ac','1','-ar','8000','-f','s16le',pcm]);
  const b=await readFile(pcm);
  for(let second=0;second<3;second++) { let sum=0; for(let i=second*16000;i<(second+1)*16000&&i+1<b.length;i+=2) sum+=Math.abs(b.readInt16LE(i)); assert.ok(sum>1000,`silent second ${second}`); }
  const old=await readFile(output); await assert.rejects(enhance(input,output)); assert.deepEqual(await readFile(output),old);
  await assert.rejects(enhance(input,input));
  const bad=join(dir,'bad.mp4');await writeFile(bad,'not a video');await assert.rejects(enhance(bad,join(dir,'bad-output.mp4')));
 } finally { await rm(dir,{recursive:true,force:true}); }
});
