/** Minimal PCM16 WAV writer/reader that works without native addons. */

export function encodeWav(samples: Float32Array, sampleRate: number, channels = 1): Buffer {
  const bytesPerSample = 2;
  const dataSize = samples.length * bytesPerSample;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(channels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * channels * bytesPerSample, 28);
  buffer.writeUInt16LE(channels * bytesPerSample, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);
  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]!));
    buffer.writeInt16LE(Math.round(s < 0 ? s * 0x8000 : s * 0x7fff), offset);
    offset += 2;
  }
  return buffer;
}

export interface DecodedWav {
  sampleRate: number;
  channels: number;
  /** Interleaved PCM16 samples converted to Float32 in [-1, 1]. */
  samples: Float32Array;
}

export function decodeWav(buffer: Buffer): DecodedWav {
  if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WAVE') {
    throw new Error('Not a RIFF/WAVE file');
  }
  let offset = 12;
  let sampleRate = 24000;
  let channels = 1;
  let bitsPerSample = 16;
  let dataStart = -1;
  let dataLength = 0;
  while (offset + 8 <= buffer.length) {
    const id = buffer.toString('ascii', offset, offset + 4);
    const size = buffer.readUInt32LE(offset + 4);
    if (id === 'fmt ') {
      channels = buffer.readUInt16LE(offset + 10);
      sampleRate = buffer.readUInt32LE(offset + 12);
      bitsPerSample = buffer.readUInt16LE(offset + 22);
    } else if (id === 'data') {
      dataStart = offset + 8;
      dataLength = Math.min(size, buffer.length - dataStart);
      break;
    }
    offset += 8 + size + (size % 2);
  }
  if (dataStart < 0) throw new Error('WAV has no data chunk');
  if (bitsPerSample !== 16) throw new Error(`Unsupported WAV bit depth: ${bitsPerSample}`);
  const count = Math.floor(dataLength / 2);
  const samples = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    samples[i] = buffer.readInt16LE(dataStart + i * 2) / 0x8000;
  }
  return { sampleRate, channels, samples };
}

/** Join Float32 chunks with a silence gap and gentle edge fades. */
export function joinWithSilence(chunks: Float32Array[], sampleRate: number, gapSeconds = 0.28): Float32Array {
  const gap = Math.max(1, Math.round(gapSeconds * sampleRate));
  const fade = Math.min(Math.round(0.012 * sampleRate), gap >> 1);
  let total = 0;
  chunks.forEach((c, i) => {
    total += c.length + (i < chunks.length - 1 ? gap : 0);
  });
  const out = new Float32Array(total);
  let pos = 0;
  chunks.forEach((chunk, i) => {
    out.set(chunk, pos);
    const end = pos + chunk.length;
    // short fades to avoid clicks
    for (let k = 0; k < fade && k < chunk.length; k++) {
      out[pos + k]! *= k / fade;
      out[end - 1 - k]! *= k / fade;
    }
    pos = end;
    if (i < chunks.length - 1) pos += gap;
  });
  return out;
}
