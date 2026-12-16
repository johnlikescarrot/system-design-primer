import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';
import type { Chapter } from './types.js';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(root);
const follow = process.argv.includes('--follow');
const normalize = (s: string) => s.replace(/\bp99\b/gi,'ninety ninth percentile').replace(/\bp95\b/gi,'ninety fifth percentile').replace(/\bRPS\b/g,'requests per second').replace(/\bSQL\b/g,'sequel').replace(/\bNoSQL\b/g,'no sequel').replace(/\bAPI\b/g,'A P I').replace(/\bAPIs\b/g,'A P I s').replace(/\bCDN\b/g,'C D N').replace(/\bDNS\b/g,'D N S').replace(/\bTCP\b/g,'T C P').replace(/\bUDP\b/g,'U D P').replace(/\bHTTP\b/g,'H T T P').replace(/\bTLS\b/g,'T L S').replace(/\bSLO\b/g,'S L O').replace(/\bTTL\b/g,'T T L').replace(/\bLRU\b/g,'L R U').replace(/\bCRDTs?\b/g,'C R D T').replace(/\bGC\b/g,'garbage collection');
export function splitSentences(text: string): string[] {
  return text.match(/[^.!?]+[.!?]+(?:[”"']|$)?|[^.!?]+$/g)?.map(x=>x.trim()).filter(Boolean) ?? [text];
}
await mkdir('.cache/speech',{recursive:true});
const completed = new Set<string>();
while (true) {
  const files = (await readdir('content')).filter(x=>/^\d+.*\.ts$/.test(x)).sort();
  const chapters: Chapter[] = [];
  for (const f of files) chapters.push(...(await import(pathToFileURL(resolve('content',f)).href)).default);
  const all = chapters.flatMap(c=>c.lessons.map((l,i)=>({id:`${c.id}-${String(i+1).padStart(2,'0')}`,sentences:splitSentences(l.narration).map(normalize)})));
  const pending = all.filter(j=>!completed.has(j.id));
  if (pending.length) {
    await writeFile('.cache/speech/jobs.json',JSON.stringify(pending,null,2));
    console.log(`Narrating ${pending.length} scenes; ${all.length} authored so far.`);
    await new Promise<void>((ok,fail)=>{
      const p=spawn('python3',['scripts/speech_worker.py','.cache/speech/jobs.json'],{cwd:root,stdio:'inherit',env:{...process.env,TTS_THREADS:process.env.TTS_THREADS??'2'}});
      p.on('error',fail);p.on('exit',c=>c===0?ok():fail(new Error(`speech worker exited ${c}`)));
    });
    for(const j of pending) completed.add(j.id);
  }
  if(!follow) break;
  try { await readFile('.cache/content-complete'); if(all.every(j=>completed.has(j.id))) break; } catch {}
  await new Promise(r=>setTimeout(r,5000));
}
console.log('Narration complete.');
