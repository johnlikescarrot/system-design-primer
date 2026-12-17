/** Optional post-production treatment for an existing master, not a course rebuild. */
import { open, realpath, rename, rm } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { randomUUID } from 'node:crypto';
import { FFMPEG, FFPROBE, main, run } from './util.js';

// Four quiet original oscillators with a slow envelope. No external music asset.
export const MUSIC = 'aevalsrc=0.012*(sin(2*PI*110*t)+0.75*sin(2*PI*164.81*t)+0.55*sin(2*PI*220*t)+0.3*sin(2*PI*329.63*t))*(0.8+0.2*sin(2*PI*0.07*t)):s=48000';
export const FILTER = [
  '[0:v:0]fps=24,format=yuv420p[base]',
  '[1:v:0]format=rgba,colorchannelmixer=aa=0.72[beacon]',
  "[base][beacon]overlay=x='mod(t*90\\,W+w)-w':y='H-h-8':shortest=1,format=yuv420p[v]",
  '[0:a:0]aresample=48000,aformat=channel_layouts=stereo,volume=0.90[voice]',
  '[2:a:0]aformat=channel_layouts=stereo[music]',
  '[voice][music]amix=inputs=2:duration=first:dropout_transition=0:normalize=0,alimiter=limit=0.90:level=0:latency=1[a]',
].join(';');

export async function enhance(inputPath: string, outputPath: string) {
  const input = await realpath(inputPath), output = resolve(outputPath);
  if (input === output || extname(output).toLowerCase() !== '.mp4') throw new Error('Provide a distinct .mp4 output path');
  const probe = JSON.parse(await run(FFPROBE, ['-v','error','-show_streams','-show_format','-of','json',input]));
  const video = probe.streams.find((s: {codec_type: string}) => s.codec_type === 'video');
  const audio = probe.streams.find((s: {codec_type: string}) => s.codec_type === 'audio');
  const duration = Number(probe.format.duration);
  if (!video || !audio || !Number.isFinite(duration) || duration <= 0) throw new Error('Input needs video, narration audio, and a finite duration');
  // Reserve output exclusively: an existing master must never be overwritten, even on failure.
  const reservation = await open(output, 'wx'); await reservation.close();
  const temporary = `${output}.${randomUUID()}.tmp.mp4`;
  try {
    await run(FFMPEG, ['-hide_banner','-loglevel','error','-y','-i',input,
      '-f','lavfi','-i','color=c=0x5eead4:s=14x6:r=24', '-f','lavfi','-i',MUSIC,
      '-filter_complex',FILTER,'-map','[v]','-map','[a]','-map','0:s?',
      '-map_metadata','0','-map_chapters','0','-c:v','libx264','-preset','medium','-crf','18',
      '-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-c:s','copy',
      '-t',String(duration),'-movflags','+faststart',temporary]);
    await rename(temporary, output);
  } catch (error) { await rm(temporary,{force:true}); await rm(output,{force:true}); throw error; }
}

if (main(import.meta.url)) {
  const [input, output, ...extra] = process.argv.slice(2);
  if (!input || !output || extra.length) throw new Error('Usage: npm run enhance -- INPUT.mp4 NEW-OUTPUT.mp4');
  await enhance(input, output);
  console.log(`Created ${resolve(output)}. Verify and review before publication.`);
}
