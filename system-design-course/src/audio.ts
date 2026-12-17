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
function pcm16Header(frames:number):Buffer {
 if(!Number.isSafeInteger(frames)||frames<0||frames*2+36>0xffffffff)throw new Error('invalid WAV length');
 const h=Buffer.alloc(44);h.write('RIFF',0);h.writeUInt32LE(frames*2+36,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(1,22);h.writeUInt32LE(SAMPLE_RATE,24);h.writeUInt32LE(SAMPLE_RATE*2,28);h.writeUInt16LE(2,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(frames*2,40);return h;
}
export async function writeWave(path:string,frames:number,parts:WavePart[]):Promise<void>{
 const h=pcm16Header(frames);
 await mkdir(dirname(path),{recursive:true});const f=await open(path,'w');
 let written=0;const zero=Buffer.alloc(65536);
 try {await f.writeFile(h);for(const part of parts){if('path'in part){const b=await readPcm(part.path);await f.writeFile(b);written+=b.length/2;}else {if(!Number.isSafeInteger(part.frames)||part.frames<0)throw new Error('invalid silence');let n=part.frames*2;while(n){const chunk=zero.subarray(0,Math.min(zero.length,n));await f.writeFile(chunk);n-=chunk.length;}written+=part.frames;}}
 if(written!==frames)throw new Error(`WAV count mismatch: ${written} != ${frames}`);
 }finally {await f.close();}
}

const AMBIENT_BARS:number[][]=[
 [50,57,62,66],[47,54,59,62],[43,50,55,59],[45,52,57,59],
 [50,57,62,66],[47,54,59,62],[40,47,52,55],[45,52,57,59],
 [43,50,55,59],[42,50,54,57],[40,47,52,55],[45,52,57,59],
 [47,54,59,62],[43,50,55,59],[45,52,57,59],[50,57,62,66],
];
const hz=(midi:number)=>440*2**((midi-69)/12);
/** A quiet, original 64-second ambient motif. The exact loop length and gentle edge envelopes avoid clicks. */
export function ambientScorePcm():Buffer {
 const frames=SAMPLE_RATE*64,out=Buffer.allocUnsafe(frames*2),tau=2*Math.PI;
 for(let i=0;i<frames;i++){
  const t=i/SAMPLE_RATE,bar=Math.floor(t/4)%AMBIENT_BARS.length,within=t%4,notes=AMBIENT_BARS[bar];
  const edge=Math.min(1,within/.12,(4-within)/.18),padEdge=Math.max(0,edge);
  let sample=0;
  for(let n=0;n<notes.length;n++){
   const f=hz(notes[n]);sample+=padEdge*(Math.sin(tau*f*t)*.020+Math.sin(tau*f*2*t)*.0035);
  }
  sample+=padEdge*Math.sin(tau*hz(notes[0]-12)*t)*.025;
  const beat=Math.floor(within),note=notes[(beat*2+bar)%notes.length],leadAge=within-beat;
  const lead=Math.exp(-leadAge*3.8)*Math.max(0,1-leadAge/.86);
  sample+=Math.sin(tau*hz(note+12)*t)*lead*.018;
  const level=Math.max(-.22,Math.min(.22,sample));out.writeInt16LE(Math.round(level*32767),i*2);
 }
 return out;
}
export async function writeAmbientScore(path:string):Promise<void>{
 const pcm=ambientScorePcm(),frames=pcm.length/2;
 await mkdir(dirname(path),{recursive:true});const f=await open(path,'w');
 try{await f.writeFile(pcm16Header(frames));await f.writeFile(pcm);}finally{await f.close();}
}
