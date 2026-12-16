import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { ROOT } from '../src/util.js';
import { verifyPinnedSources,type SourceInventory } from '../src/source-integrity.js';
const inventory:SourceInventory=JSON.parse(await readFile(resolve(ROOT,'content/source-inventory.json'),'utf8'));
test('the complete 139-file immutable source tree matches the audit, independent of newer working-tree additions',async()=>{
 const result=await verifyPinnedSources(inventory);assert.equal(result.verifiedFiles,139);assert.equal(result.commit,inventory.commit);
});
test('immutable-source verification rejects altered checksums and omitted source files',async()=>{
 const changed=structuredClone(inventory);changed.files[0].sha256='0'.repeat(64);
 await assert.rejects(verifyPinnedSources(changed),/Pinned source checksum mismatch/);
 await assert.rejects(verifyPinnedSources({...inventory,files:inventory.files.slice(1)}),/entire pinned tree/);
 await assert.rejects(verifyPinnedSources({...inventory,commit:'master'}),/immutable object ID/);
});
