export function wavDuration(buffer: Buffer): number {
  if (buffer.toString('ascii',0,4)!=='RIFF' || buffer.toString('ascii',8,12)!=='WAVE') throw new Error('Expected PCM RIFF WAV');
  let byteRate=0;
  for(let p=12;p+8<=buffer.length;) {
    const id=buffer.toString('ascii',p,p+4), len=buffer.readUInt32LE(p+4);
    if(id==='fmt ') byteRate=buffer.readUInt32LE(p+16);
    if(id==='data') { if(!byteRate) throw new Error('Missing fmt chunk'); return Math.min(len,buffer.length-p-8)/byteRate; }
    p+=8+len+(len%2);
  }
  throw new Error('No WAV data chunk');
}
