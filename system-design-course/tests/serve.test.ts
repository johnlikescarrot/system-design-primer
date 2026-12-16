import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdir,writeFile,rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { startServer } from '../src/serve.js';
import { ROOT } from '../src/util.js';

test('viewer supports bounded/suffix ranges, HEAD, and excludes source traversal',async()=>{
 const dir=resolve(ROOT,'output/.server-test');await mkdir(dir,{recursive:true});await writeFile(resolve(dir,'range.txt'),'0123456789');
 const server=startServer(0);await once(server,'listening');const base=`http://127.0.0.1:${(server.address() as any).port}`;
 try{
  const request=(path:string,init?:RequestInit)=>fetch(base+path,init);
  const p='/output/.server-test/range.txt';
  let r=await request(p);assert.equal(r.status,200);assert.equal(await r.text(),'0123456789');assert.equal(r.headers.get('accept-ranges'),'bytes');
  r=await request(p,{headers:{Range:'bytes=2-5'}});assert.equal(r.status,206);assert.equal(r.headers.get('content-range'),'bytes 2-5/10');assert.equal(await r.text(),'2345');
  r=await request(p,{headers:{Range:'bytes=-3'}});assert.equal(r.status,206);assert.equal(await r.text(),'789');
  r=await request(p,{headers:{Range:'bytes=7-99'}});assert.equal(r.status,206);assert.equal(await r.text(),'789');
  r=await request(p,{method:'HEAD',headers:{Range:'bytes=2-5'}});assert.equal(r.status,206);assert.equal(r.headers.get('content-length'),'4');assert.equal(await r.text(),'');
  for(const Range of ['bytes=10-','bytes=4-2','bytes=-0','bytes=-','bytes=0-1,3-4','bytes=99999999999999999999999-']){r=await request(p,{headers:{Range}});assert.equal(r.status,416,Range);assert.equal(r.headers.get('content-range'),'bytes */10');}
  for(const path of ['/package.json','/output/..%2fpackage.json','/motion-source/..%2fsrc/serve.ts','/output/%ZZ']){r=await request(path);assert.equal(r.status,404,path);}
  r=await request(p,{method:'POST'});assert.equal(r.status,405);assert.equal(r.headers.get('allow'),'GET, HEAD');
 }finally{server.closeAllConnections();await new Promise<void>((ok,fail)=>server.close(e=>e?fail(e):ok()));await rm(dir,{recursive:true,force:true});}
});
