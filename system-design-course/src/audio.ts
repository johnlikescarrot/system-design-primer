import { readFile,open,mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
export const SAMPLE_RATE=24000;
/** Final mux filter; input 1 is narration and input 2 is the looping score. */
export const MUSIC_MIX_FILTER="[2:a]aformat=sample_fmts=fltp:sample_rates=24000:channel_layouts=mono,volume=1.0[bed];[1:a]aformat=sample_fmts=fltp:sample_rates=24000:channel_layouts=mono,asplit=2[sidechain][voice];[bed][sidechain]sidechaincompress=threshold=0.04:ratio=4:attack=100:release=900:makeup=1[ducked];[voice][ducked]amix=inputs=2:duration=first:dropout_transition=0:weights='1 1',loudnorm=I=-16:TP=-3.5:LRA=11[aout]";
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

/**
 * Generate an original 96-second ambient score loop as deterministic PCM16.
 * Every oscillator and modulation is an integer number of cycles per loop, so
 * the repeat boundary has no arbitrary clip, imported sample, or soundtrack
 * licensing dependency. The slow chord cadence is intentionally unobtrusive
 * under spoken instruction.
 */
export async function writeAmbientLoop(path:string,seconds=96):Promise<void>{
 if(!Number.isSafeInteger(seconds)||seconds<48||seconds>300)throw new Error('ambient loop must be 48–300 whole seconds');
 const frames=seconds*SAMPLE_RATE;if(frames*2+36>0xffffffff)throw new Error('ambient loop is too large');
 await mkdir(dirname(path),{recursive:true});const file=await open(path,'w'),header=Buffer.alloc(44);
 header.write('RIFF',0);header.writeUInt32LE(frames*2+36,4);header.write('WAVEfmt ',8);header.writeUInt32LE(16,16);header.writeUInt16LE(1,20);header.writeUInt16LE(1,22);header.writeUInt32LE(SAMPLE_RATE,24);header.writeUInt32LE(SAMPLE_RATE*2,28);header.writeUInt16LE(2,32);header.writeUInt16LE(16,34);header.write('data',36);header.writeUInt32LE(frames*2,40);
 const progression:number[][]=[[50,57,61,64,69],[47,54,57,62,66],[43,50,54,59,64],[45,52,56,59,64],[40,47,50,55,59],[47,54,57,62,66],[43,50,54,59,66],[45,52,57,61,64]],
  weights=[.32,.25,.19,.14,.10],framesPerChord=frames/progression.length,fadeHalf=Math.round(SAMPLE_RATE*.8),
  cycles=progression.map(chord=>chord.map(midi=>Math.round(440*2**((midi-69)/12)*frames/SAMPLE_RATE))),
  chunkFrames=8192,chunk=Buffer.alloc(chunkFrames*2),tau=Math.PI*2;
 const note=(chord:number[],frame:number)=>{let value=0;for(let i=0;i<chord.length;i++){const phase=tau*chord[i]*frame/frames;value+=weights[i]*(Math.sin(phase)+.16*Math.sin(phase*2));}return value;};
 try{
  await file.writeFile(header);
  for(let first=0;first<frames;first+=chunkFrames){const count=Math.min(chunkFrames,frames-first);
   for(let j=0;j<count;j++){
    const frame=first+j,slot=Math.floor(frame/framesPerChord),local=frame-slot*framesPerChord;
    let value=note(cycles[slot],frame);
    if(local<fadeHalf){const p=(local+fadeHalf)/(2*fadeHalf),ease=.5-.5*Math.cos(Math.PI*p);value=note(cycles[(slot+progression.length-1)%progression.length],frame)*(1-ease)+value*ease;}
    else if(local>framesPerChord-fadeHalf){const p=(local-(framesPerChord-fadeHalf))/(2*fadeHalf),ease=.5-.5*Math.cos(Math.PI*p);value=value*(1-ease)+note(cycles[(slot+1)%progression.length],frame)*ease;}
    const swell=.82+.10*Math.sin(tau*4*frame/frames)+.08*Math.sin(tau*9*frame/frames+1.1);
    const sample=Math.max(-1,Math.min(1,value*swell*.052));chunk.writeInt16LE(Math.round(sample*32767),j*2);
   }
   await file.write(chunk,0,count*2,null);
  }
 }finally{await file.close();}
}
export async function writeWave(path:string,frames:number,parts:WavePart[]):Promise<void>{
 if(!Number.isSafeInteger(frames)||frames<0||frames*2+36>0xffffffff)throw new Error('invalid WAV length');
 await mkdir(dirname(path),{recursive:true});const f=await open(path,'w'),h=Buffer.alloc(44);
 h.write('RIFF',0);h.writeUInt32LE(frames*2+36,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(1,22);h.writeUInt32LE(SAMPLE_RATE,24);h.writeUInt32LE(SAMPLE_RATE*2,28);h.writeUInt16LE(2,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(frames*2,40);
 let written=0;const zero=Buffer.alloc(65536);
 try {await f.writeFile(h);for(const part of parts){if('path'in part){const b=await readPcm(part.path);await f.writeFile(b);written+=b.length/2;}else {if(!Number.isSafeInteger(part.frames)||part.frames<0)throw new Error('invalid silence');let n=part.frames*2;while(n){const chunk=zero.subarray(0,Math.min(zero.length,n));await f.writeFile(chunk);n-=chunk.length;}written+=part.frames;}}
 if(written!==frames)throw new Error(`WAV count mismatch: ${written} != ${frames}`);
 }finally {await f.close();}
}
