// SPDX-License-Identifier: Apache-2.0
// Adapted from nexu-io/open-design apps/daemon/src/media/hyperframes-scaffold.ts.
// See provenance.json. Changes: standalone Node contracts, local assets, explicit course HTML.
import { mkdir, lstat, writeFile } from 'node:fs/promises';
import path from 'node:path';
export async function scaffoldHyperFramesComposition(input:{projectDir:string;compositionDir:string;html:string;name:string}):Promise<string> {
  if(!path.isAbsolute(input.projectDir))throw new Error('projectDir must be absolute');
  const normalized=path.normalize(input.compositionDir.trim()),parts=normalized.split(path.sep);
  if(parts.length!==2||!new Set(['.hyperframes-cache','motion-source']).has(parts[0])||!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(parts[1]))throw new Error('invalid composition directory');
  const root=path.join(input.projectDir,parts[0]);await mkdir(root,{recursive:true});
  const st=await lstat(root);if(!st.isDirectory()||st.isSymbolicLink())throw new Error('composition root must be a real directory');
  const dir=path.join(root,parts[1]);await mkdir(dir,{recursive:true});
  const dst=await lstat(dir);if(!dst.isDirectory()||dst.isSymbolicLink())throw new Error('composition must be a real directory');
  await Promise.all([
    writeFile(path.join(dir,'hyperframes.json'),JSON.stringify({paths:{blocks:'compositions',components:'compositions/components',assets:'assets'},media:{autoProxy:false}},null,2)+'\n'),
    writeFile(path.join(dir,'meta.json'),JSON.stringify({id:parts[1],name:input.name,createdAt:'2026-12-16T00:00:00.000Z'},null,2)+'\n'),
    writeFile(path.join(dir,'index.html'),input.html),
  ]);return dir;
}
