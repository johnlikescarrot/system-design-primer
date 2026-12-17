/** Technical inventory of tracked MP4s. Metadata is not a substitute for watching. */
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { stat, writeFile } from 'node:fs/promises';
import { resolve, relative } from 'node:path';
import { ROOT, FFPROBE, main, run } from './util.js';

export type VideoProbe = { format?: { duration?: string }; streams?: Array<{ codec_type?: string; codec_name?: string; width?: number; height?: number; avg_frame_rate?: string; sample_rate?: string; channels?: number }> };
export function summarizeProbe(probe: VideoProbe) {
 const video=probe.streams?.find(s=>s.codec_type==='video');
 if(!video) throw new Error('MP4 has no video stream');
 const duration=Number(probe.format?.duration);
 if(!Number.isFinite(duration)||duration<=0) throw new Error('MP4 has no valid duration');
 const audio=probe.streams?.filter(s=>s.codec_type==='audio')??[];
 return {durationSeconds:duration,video:{codec:video.codec_name??null,width:video.width??null,height:video.height??null,averageFrameRate:video.avg_frame_rate??null},audio:audio.map(s=>({codec:s.codec_name??null,sampleRate:s.sample_rate?Number(s.sample_rate):null,channels:s.channels??null}))};
}
async function sha256(path:string):Promise<string>{
 const hash=createHash('sha256');for await(const chunk of createReadStream(path))hash.update(chunk);return hash.digest('hex');
}
export async function inventoryVideos(){
 const repo=resolve(ROOT,'..');
 // NUL delimiters keep spaces and newlines in tracked paths unambiguous.
 const files=(await run('git',['ls-files','-z','--','*.mp4','*.MP4'],{cwd:repo})).split('\0').filter(Boolean);
 const videos=[];
 for(const path of files){
  const absolute=resolve(repo,path);
  const [info,digest,raw]=await Promise.all([stat(absolute),sha256(absolute),run(FFPROBE,['-v','error','-show_entries','format=duration:stream=codec_type,codec_name,width,height,avg_frame_rate,sample_rate,channels','-of','json',absolute])]);
  videos.push({path,bytes:info.size,sha256:digest,...summarizeProbe(JSON.parse(raw))});
 }
 videos.sort((a,b)=>b.bytes-a.bytes||a.path.localeCompare(b.path));
 const report={scope:'Tracked MP4 files present in this checkout; excludes GitHub release assets and untracked files.',limitations:['Technical metadata only; this does not establish that the videos were watched or that their content, motion or soundtracks were reviewed.','Audio stream presence does not establish continuous background music.'],count:videos.length,videos};
 const out=resolve(ROOT,'output/video-inventory.json');await writeFile(out,JSON.stringify(report,null,2)+'\n');
 console.log(`Inventoried ${videos.length} tracked MP4 files in ${relative(repo,out)}`);
 return report;
}
if(main(import.meta.url)) inventoryVideos().catch(error=>{console.error(error);process.exitCode=1;});
