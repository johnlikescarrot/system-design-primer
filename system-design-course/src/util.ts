import { spawn,execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { access } from 'node:fs/promises';
const require=createRequire(import.meta.url);
export const ROOT=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const imageioFfmpeg=()=>{try{return execFileSync('python3',['-c','import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();}catch{return resolve(dirname(require.resolve('@ffmpeg-installer/linux-x64/package.json')),'ffmpeg');}};
export const FFMPEG=process.env.FFMPEG_PATH??imageioFfmpeg();
export const FFPROBE=process.env.FFPROBE_PATH??resolve(dirname(require.resolve('@ffprobe-installer/linux-x64/package.json')),'ffprobe');
export const esc=(s:unknown)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export const jsonForHtml=(x:unknown)=>JSON.stringify(x).replace(/</g,'\\u003c');
export const clock=(seconds:number)=>{const n=Math.floor(seconds);return [Math.floor(n/3600),Math.floor(n%3600/60),n%60].map(x=>String(x).padStart(2,'0')).join(':');};
export const subtitleTime=(s:number,comma=false)=>{const ms=Math.round(s*1000);return clock(Math.floor(ms/1000))+(comma?',':'.')+String(ms%1000).padStart(3,'0');};
export const quantize=(s:number)=>Math.ceil(s*24)/24;
export async function exists(path:string){try{await access(path);return true;}catch{return false;}}
export async function run(command:string,args:string[],opts:{cwd?:string;quiet?:boolean}={}):Promise<string>{
 return await new Promise((ok,fail)=>{let out='',err='';const p=spawn(command,args,{cwd:opts.cwd??ROOT,stdio:['ignore','pipe','pipe']});
  p.stdout.on('data',b=>{out+=b;if(out.length>4_000_000)out=out.slice(-2_000_000);});
  p.stderr.on('data',b=>{err+=b;if(err.length>4_000_000)err=err.slice(-2_000_000);});
  p.on('error',fail);p.on('exit',c=>c===0?ok(out):fail(new Error(`${command} exited ${c}\n${err.slice(-10000)}\n${out.slice(-2000)}`)));
 });
}
export const main=(url:string)=>process.argv[1]&&fileURLToPath(url)===resolve(process.argv[1]);
