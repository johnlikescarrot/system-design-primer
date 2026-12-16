import { readFile,open,mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
export const SAMPLE_RATE=24000;
export async function readPcm(path:string):Promise<Buffer> {
 const b=await readFile(path);if(b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WAVE')throw new Error(`not WAV: ${path}`);
 let pcm:Buffer|undefined,valid=false;
 for(let p=12;p+8<=b.length;){const tag=b.toString('ascii',p,p+4),size=b.readUInt32LE(p+4),start=p+8;
  if(start+size>b.length)throw new Error(`truncated WAV ${path}`);
  if(tag==='fmt '){valid=b.readUInt16LE(start)===1&&b.readUInt16LE(start+2)===1&&b.readUInt32LE(start+4)===SAMPLE_RATE&&b.readUInt16LE(start+14)===16;}
  if(tag==='data')pcm=b.subarray(start,start+size);p=start+size+(size%2);
 }
 if(!valid||!pcm)throw new Error(`expected mono PCM16 at 24kHz: ${path}`);return pcm;
}
export type WavePart={path:string}|{frames:number};
export async function writeWave(path:string,frames:number,parts:WavePart[]):Promise<void>{
 if(!Number.isSafeInteger(frames)||frames<0||frames*2+36>0xffffffff)throw new Error('invalid WAV length');
 await mkdir(dirname(path),{recursive:true});const f=await open(path,'w'),h=Buffer.alloc(44);
 h.write('RIFF',0);h.writeUInt32LE(frames*2+36,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(1,22);h.writeUInt32LE(SAMPLE_RATE,24);h.writeUInt32LE(SAMPLE_RATE*2,28);h.writeUInt16LE(2,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(frames*2,40);
 let written=0;const zero=Buffer.alloc(65536);
 try {await f.writeFile(h);for(const part of parts){if('path'in part){const b=await readPcm(part.path);await f.writeFile(b);written+=b.length/2;}else {if(!Number.isSafeInteger(part.frames)||part.frames<0)throw new Error('invalid silence');let n=part.frames*2;while(n){const chunk=zero.subarray(0,Math.min(zero.length,n));await f.writeFile(chunk);n-=chunk.length;}written+=part.frames;}}
 if(written!==frames)throw new Error(`WAV count mismatch: ${written} != ${frames}`);
 }finally {await f.close();}
}
