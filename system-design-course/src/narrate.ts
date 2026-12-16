import { readdir, readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';
import type { Chapter } from './types.js';
import { normalizeSpeech as normalize, splitSentences } from './speech.js';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(root);
const follow = process.argv.includes('--follow');
await mkdir('.cache/speech',{recursive:true});
const completed = new Map<string,string>();
while (true) {
  const files = (await readdir('content')).filter(x=>/^\d+.*\.ts$/.test(x)).sort();
  const chapters: Chapter[] = [];
  for (const f of files) {
    const path=resolve('content',f),version=(await stat(path)).mtimeMs;
    chapters.push(...(await import(pathToFileURL(path).href+'?version='+version)).default);
  }
  const all = chapters.flatMap(c=>c.lessons.map((l,i)=>({id:`${c.id}-${String(i+1).padStart(2,'0')}`,sentences:splitSentences(l.narration).map(normalize)})));
  const signature=(j:typeof all[number])=>JSON.stringify(j.sentences);
  const pending = all.filter(j=>completed.get(j.id)!==signature(j));
  if (pending.length) {
    await writeFile('.cache/speech/jobs.json',JSON.stringify(pending,null,2));
    console.log(`Narrating ${pending.length} scenes; ${all.length} authored so far. Cached utterances are reused.`);
    await new Promise<void>((ok,fail)=>{
      const p=spawn('python3',['scripts/speech_worker.py','.cache/speech/jobs.json'],{cwd:root,stdio:'inherit',env:{...process.env,TTS_THREADS:process.env.TTS_THREADS??'2'}});
      p.on('error',fail);p.on('exit',c=>c===0?ok():fail(new Error(`speech worker exited ${c}`)));
    });
    for(const j of pending) completed.set(j.id,signature(j));
  }
  if(!follow) break;
  // Re-read the directory after every batch: more content may have been authored
  // while the long-running worker was speaking. Never finish against an old list.
  if(!pending.length){try{await readFile('.cache/content-complete');break;}catch{}}
  await new Promise(r=>setTimeout(r,5000));
}
console.log('Narration complete.');
