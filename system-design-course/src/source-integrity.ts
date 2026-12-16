import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { ROOT } from './util.js';

export interface SourceInventory {commit:string;files:{path:string;bytes:number;sha256:string}[];}
const sha=(bytes:Uint8Array)=>createHash('sha256').update(bytes).digest('hex');

/** Verify the actual immutable Git inputs, not later courses merged into the working tree. */
export async function verifyPinnedSources(inventory:SourceInventory){
 assert.match(inventory.commit,/^[0-9a-f]{40}$/,'Source commit must be an immutable object ID');
 const cwd=resolve(ROOT,'..');
 const paths=execFileSync('git',['ls-tree','-r','--name-only','-z',inventory.commit],{cwd,encoding:'utf8'}).split('\0').filter(Boolean);
 assert.deepEqual([...inventory.files.map(f=>f.path)].sort(),paths.sort(),'Inventory must cover the entire pinned tree');
 let workingTreeMatchingFiles=0;
 for(const file of inventory.files){
  const bytes=execFileSync('git',['show',`${inventory.commit}:${file.path}`],{cwd,maxBuffer:32_000_000});
  assert.equal(bytes.length,file.bytes,`Pinned source size changed: ${file.path}`);
  assert.equal(sha(bytes),file.sha256,`Pinned source checksum mismatch: ${file.path}`);
  const working=await readFile(resolve(cwd,file.path)).catch(()=>undefined);
  if(working&&sha(working)===file.sha256)workingTreeMatchingFiles++;
 }
 return {commit:inventory.commit,verifiedFiles:inventory.files.length,workingTreeMatchingFiles};
}
