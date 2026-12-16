import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import { lessons } from './course.js';
import { renderScene, wrap, escape } from './scene.js';
import { architecture } from './architectures.js';
import { wavDuration } from './media-utils.js';
import { LruCache, TokenBucket, uniqueUrls, base62, rankSales, Sale } from './exercises.js';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
test('all 23 chapters have substantive narrated lessons and unique titles',()=>{
  assert.equal(new Set(lessons.map(l=>l.chapter)).size,23);
  assert.equal(new Set(lessons.map(l=>l.title)).size,lessons.length);
  assert.ok(lessons.length>=70);
  for(const l of lessons) {
    assert.ok(l.narration.split(/\s+/).length>=80,l.title);
    assert.equal(l.points.length,4,l.title); assert.equal(l.flow.length,4,l.title);
    assert.ok(existsSync(resolve(root,l.source)),l.source);
    assert.ok(wrap(l.title,47).length<=2,l.title);
    assert.ok(l.takeaway.length<100,l.title);
    assert.ok(l.points.every(p=>wrap(p,48).length<=2),l.title);
    assert.ok(l.flow.every(p=>p.length<=30),l.title);
  }
});
test('all eight worked systems and six object models are covered',()=>{
  for(const n of ['pastebin','twitter','web_crawler','mint','social_graph','query_cache','sales_rank','scaling_aws']) assert.ok(lessons.some(l=>l.source===`solutions/system_design/${n}/README.md`),n);
  const text=lessons.filter(l=>l.chapter.startsWith('19')).map(l=>l.title+' '+l.narration).join(' ').toLowerCase();
  for(const n of ['deck','parking','call center','hash table','lru','online chat']) assert.ok(text.includes(n),n);
});
test('all 228 scene states are valid renderable SVG',()=>{
  for(const [i,l] of lessons.entries()) for(let phase=0;phase<3;phase++) {
    const svg=renderScene(l,i,lessons.length,phase);
    const png=new Resvg(svg,{fitTo:{mode:'width',value:128},font:{loadSystemFonts:true}}).render();
    assert.equal(png.width,128);assert.equal(png.height,72);
  }
});
test('eight original architecture diagrams render',()=>{
  let count=0;
  for(const [i,l] of lessons.entries()) {
    const svg=architecture(l.title,i,lessons.length); if(!svg)continue;
    count++;assert.ok(new Resvg(svg,{fitTo:{mode:'width',value:128}}).render().asPng().length>100);
  }
  assert.equal(count,8);
});
test('SVG text escaping blocks markup injection',()=>{
  assert.equal(escape('<&"\'>'),'&lt;&amp;&quot;&apos;&gt;');
});
test('LRU get updates recency and eviction removes least recent',()=>{
  const c=new LruCache<string,number>(2);c.set('a',1);c.set('b',2);assert.equal(c.get('a'),1);c.set('c',3);assert.equal(c.get('b'),undefined);assert.equal(c.size,2);
});
test('LRU overwrites, zero capacity and undefined values',()=>{
  const c=new LruCache<string,number|undefined>(2);c.set('a',1);c.set('b',undefined);assert.equal(c.get('b'),undefined);c.set('a',2);c.set('c',3);assert.equal(c.get('a'),2);assert.equal(c.size,2);
  const empty=new LruCache(0);empty.set('x',1);assert.equal(empty.size,0);
  assert.throws(()=>new LruCache(-1),RangeError);assert.throws(()=>new LruCache(.5),RangeError);
});
test('token bucket allows burst, refills and caps capacity',()=>{
  const b=new TokenBucket(2,1,0);assert.equal(b.allow(0),true);assert.equal(b.allow(0),true);assert.equal(b.allow(0),false);assert.equal(b.allow(.5),false);assert.equal(b.allow(1),true);assert.equal(b.allow(100,2),true);assert.equal(b.allow(100),false);
});
test('token bucket backward clock cannot create tokens',()=>{
  const b=new TokenBucket(1,1,10);assert.equal(b.allow(10),true);assert.equal(b.allow(0),false);assert.equal(b.allow(10),false);assert.equal(b.allow(11),true);assert.throws(()=>b.allow(NaN));assert.throws(()=>b.allow(12,0));assert.throws(()=>new TokenBucket(0,1,0));
});
test('crawler dedup keeps one copy even when input count exceeds one',()=>{
  assert.deepEqual(uniqueUrls(['a','b','a','a','b','c']),['a','b','c']);assert.deepEqual(uniqueUrls([]),[]);
});
test('base62 supports zero and values above Number precision',()=>{
  assert.equal(base62(0n),'0');assert.equal(base62(61n),'Z');assert.equal(base62(62n),'10');assert.equal(base62(62n**7n),'10000000');assert.throws(()=>base62(-1n));
  const n=2n**80n;const encoded=base62(n);let decoded=0n;for(const c of encoded)decoded=decoded*62n+BigInt('0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'.indexOf(c));assert.equal(decoded,n);
});
const sale=(id:string,product:string,eventTime:number,quantity=1n,category='books'):Sale=>({id,product,category,eventTime,quantity});
test('event window is half-open, deduplicated and exactly aggregated',()=>{
  const a=sale('1','a',10,9007199254740993n);
  assert.deepEqual(rankSales([a,a,sale('2','a',15,2n),sale('3','b',20),sale('4','c',9)],10,20),[{category:'books',product:'a',quantity:9007199254740995n}]);
});
test('ranking uses deterministic ties and supports return corrections',()=>{
  assert.deepEqual(rankSales([sale('1','b',1,3n),sale('2','a',2,2n),sale('3','b',3,-1n)],0,10).map(x=>x.product),['a','b']);assert.throws(()=>rankSales([],10,0));
});
test('WAV duration parser handles PCM and rejects other files',()=>{
  const b=Buffer.alloc(44+44100);b.write('RIFF',0);b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(22050,24);b.writeUInt32LE(44100,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(44100,40);assert.equal(wavDuration(b),1);assert.throws(()=>wavDuration(Buffer.from('not wave')));
});
test('provenance inventory contains all original source files and hashes',()=>{
  const inv=JSON.parse(readFileSync(resolve(root,'reasoning-masterclass/source-inventory.json'),'utf8'));
  assert.equal(inv.base,'ae9bbd7b02d90b9866215de185217d33f39ab733');assert.equal(inv.files.length,139);
  for(const f of inv.files)assert.match(f.sha256,/^[0-9a-f]{64}$/);
});
