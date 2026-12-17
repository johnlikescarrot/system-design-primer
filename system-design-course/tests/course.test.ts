import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { loadChapters } from '../src/curriculum.js';
import { diagramNames,diagram } from '../src/diagrams.js';
import { splitSentences,normalizeSpeech } from '../src/speech.js';
import { makeCues } from '../src/build.js';
import { frameSchedule } from '../src/render.js';
import { ROOT,esc,subtitleTime } from '../src/util.js';
import { composition } from '../src/composition.js';
import { scaffoldHyperFramesComposition } from '../vendor/open-design/scaffold.js';
import type { TimedScene } from '../src/types.js';
const chapters=await loadChapters();
test('all 33 chapters and 203 substantial lessons are present',()=>{assert.equal(chapters.length,33);assert.equal(chapters.flatMap(c=>c.lessons).length,203);assert.equal(new Set(chapters.map(c=>c.id)).size,33);let words=0;for(const c of chapters){assert.ok(c.sources.length);for(const l of c.lessons){const n=l.narration.split(/\s+/).length;assert.ok(n>=70,`${c.id}: ${l.title} has ${n} words`);assert.equal(l.points.length,3);assert.ok(diagramNames.includes(l.visual),l.visual);words+=n;}}assert.ok(words>=20000);});
test('all eight full Primer system designs and six OO exercises are traceable',()=>{for(const name of ['pastebin','twitter','web_crawler','mint','social_graph','query_cache','sales_rank','scaling_aws'])assert.ok(chapters.some(c=>c.sources.some(s=>s.startsWith('solutions/system_design/'+name+'/'))));for(const name of ['hash_table','lru_cache','call_center','deck_of_cards','parking_lot','online_chat'])assert.ok(chapters.some(c=>c.sources.some(s=>s.includes('object_oriented_design/'+name+'/'))));});
test('every source reference names an actual pinned source file',async()=>{const inventory=JSON.parse(await readFile(resolve(ROOT,'content/source-inventory.json'),'utf8'));const paths=new Set(inventory.files.map((x:any)=>x.path));assert.equal(paths.size,139);assert.equal(inventory.totals.ankiNotes,56);for(const c of chapters)for(const s of c.sources)assert.ok(paths.has(s.split('#')[0]),s);});
test('semantic review is complete and matches the pinned inventory',async()=>{const review=JSON.parse(await readFile(resolve(ROOT,'content/source-review.json'),'utf8'));const inventory=JSON.parse(await readFile(resolve(ROOT,'content/source-inventory.json'),'utf8'));assert.equal(review.sourceCommit,inventory.commit);assert.equal(review.status,'complete');assert.deepEqual(review.pendingFiles,[]);assert.equal(review.reviewedFiles,inventory.files.length);assert.ok((await readFile(resolve(ROOT,'docs/SOURCE-REVIEW-NOTES.md'),'utf8')).includes('Parallel-edition and flashcard drift'));});
test('voice asset is pinned and model provenance is explicit',async()=>{const voice=await readFile(resolve(ROOT,'vendor/kokoro/af_heart.bin'));assert.equal(createHash('sha256').update(voice).digest('hex'),'d583ccff3cdca2f7fae535cb998ac07e9fcb90f09737b9a41fa2734ec44a8f0b');});
test('sentence segmentation preserves all script words and normalizes abbreviations',()=>{for(const c of chapters)for(const l of c.lessons)assert.equal(splitSentences(l.narration).join(' '),l.narration);assert.equal(normalizeSpeech('SQL and NoSQL use an API.'),'sequel and no sequel use an A P I.');});
function sample():TimedScene{return {...chapters[0].lessons[0],id:'x',chapterId:'01',chapterTitle:'Test',sources:['README.md'],part:'Test',extension:false,start:0,duration:20,sentences:[{text:'A short sentence.',spoken:'A short sentence.',start:1,duration:3},{text:'A longer sentence with enough words to test how captions are divided into bounded phrases without losing any of the original words.',spoken:'',start:5,duration:10}]};}
test('captions cover all words, stay in sentence bounds, and never overlap',()=>{const s=sample(),cues=makeCues([s]);assert.equal(cues.map(x=>x.text).join(' '),s.sentences.map(x=>x.text).join(' '));let end=-1;for(const q of cues){assert.ok(q.start>=end-1e-9);assert.ok(q.end>q.start);assert.ok(q.text.length<=76);assert.ok(q.end<=s.duration);end=q.end;}assert.equal(subtitleTime(3661.125),'01:01:01.125');});
test('capture schedule has 24fps entrances, semantic holds, and a bounded end',()=>{const times=frameSchedule([sample()],20);assert.equal(times[0],0);assert.equal(times[1],1/24);assert.ok(times.length<100);assert.ok(times.at(-1)!<20);assert.deepEqual(times,[...new Set(times)].sort((a,b)=>a-b));});
test('HTML is escaped and every diagram is renderable',()=>{assert.equal(esc('<script>"&'), '&lt;script&gt;&quot;&amp;');for(const name of diagramNames){const svg=diagram(name);assert.ok(svg.startsWith('<svg'));assert.ok(svg.endsWith('</svg>'));assert.ok(!svg.includes('undefined'));}});
test('composition implements OpenDesign metadata and registered paused timeline',()=>{const html=composition([sample()],'',20,'Test');for(const token of ['data-composition-id="main"','data-duration="20"','od-motion-output','gsap.timeline({paused:true})','window.__timelines.main=tl'])assert.ok(html.includes(token),token);assert.ok(!html.includes('index===total'));});
test('standalone OpenDesign scaffold rejects traversal and absolute composition paths',async()=>{for(const compositionDir of ['../escape','/tmp/escape','motion-source/../../escape','motion-source/a/b'])await assert.rejects(scaffoldHyperFramesComposition({projectDir:ROOT,compositionDir,html:'',name:'test'}));});

test('continuous schedule captures every 24 fps frame through the end',()=>{const times=frameSchedule([sample()],2.1,true);assert.equal(times.length,51);assert.equal(times[0],0);assert.equal(times.at(-1),50/24);assert.ok(times.at(-1)!<2.1);assert.throws(()=>frameSchedule([],0,true));});
