import { test } from 'node:test';
import { deepStrictEqual, strictEqual } from 'node:assert';
import { summarize } from '../src/inventory-videos.js';
test('summarizes streams without treating audio as video', () => {
 const result = summarize('film.mp4', 42, { format: { duration: '12.5' }, streams: [
  { codec_type: 'audio', codec_name: 'aac', channels: 2, sample_rate: '48000' },
  { codec_type: 'video', codec_name: 'h264', width: 1920, height: 1080, avg_frame_rate: '24/1' }
 ] });
 strictEqual(result.durationSeconds, 12.5);
 deepStrictEqual(result.video, { codec: 'h264', width: 1920, height: 1080, averageFrameRate: '24/1' });
 deepStrictEqual(result.audio, [{ codec: 'aac', channels: 2, sampleRate: '48000' }]);
});
test('represents absent streams and unknown duration explicitly', () => {
 deepStrictEqual(summarize('unknown.mp4', 0, {}), { path: 'unknown.mp4', bytes: 0, durationSeconds: null, video: null, audio: [] });
});
