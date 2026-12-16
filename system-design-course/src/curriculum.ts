import { readdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import type { Chapter } from './types.js';
import { ROOT } from './util.js';
export async function loadChapters():Promise<Chapter[]> {
 const files=(await readdir(resolve(ROOT,'content'))).filter(x=>/^\d+.*\.ts$/.test(x)).sort();
 const all:Chapter[]=[];for(const f of files)all.push(...(await import(pathToFileURL(resolve(ROOT,'content',f)).href)).default);return all;
}
