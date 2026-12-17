import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarizeProbe } from '../src/inventory-videos.js';

test('summarizes video and all audio streams',()=>{
 assert.deepEqual(summarizeProbe({format:{duration:'2.5'},streams:[{codec_type:'video',codec_name:'h264',width:1920,height:1080,avg_frame_rate:'24/1'},{codec_type:'audio',codec_name:'aac',sample_rate:'48000',channels:2},{codec_type:'audio',codec_name:'aac'}]}),{durationSeconds:2.5,video:{codec:'h264',width:1920,height:1080,averageFrameRate:'24/1'},audio:[{codec:'aac',sampleRate:48000,channels:2},{codec:'aac',sampleRate:null,channels:null}]});
});
test('rejects missing video or invalid duration',()=>{
 assert.throws(()=>summarizeProbe({format:{duration:'1'},streams:[]}));
 assert.throws(()=>summarizeProbe({format:{duration:'N/A'},streams:[{codec_type:'video'}]}));
 assert.throws(()=>summarizeProbe({format:{duration:'0'},streams:[{codec_type:'video'}]}));
});
