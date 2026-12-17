import { readFile,writeFile,mkdir,copyFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import type { Chapter,TimedScene } from './types.js';
import { ROOT,exists,clock,subtitleTime,main } from './util.js';
import { splitSentences,normalizeSpeech } from './speech.js';
import { loadChapters } from './curriculum.js';
import { writeWave,writeAmbientScore,SAMPLE_RATE, type WavePart } from './audio.js';
import { composition } from './composition.js';
import { scaffoldHyperFramesComposition } from '../vendor/open-design/scaffold.js';
import { resolveHyperFramesBrowserRuntimePath } from '../vendor/open-design/hyperframes-runtime.js';
const require=createRequire(import.meta.url);
export interface Course {title:string;chapters:(Chapter&{start:number;duration:number;ready:boolean})[];scenes:TimedScene[];duration:number;ready:boolean;narrationWords:number;}
interface SpeechResult { id:string;sentences:{text:string;path:string;duration:number}[]; }
export interface Cue {start:number;end:number;text:string;sceneId:string;}
export function mountAudioTracks(html:string,duration:number,narrationReady:boolean):string {
 if(!Number.isFinite(duration)||duration<=0||!html.includes('</main>'))throw new Error('cannot mount audio without a finite composition duration and main root');
 const narration=narrationReady?`<audio id="narration" data-start="0" data-duration="${duration}" data-track-index="0" src="assets/narration.wav"></audio>`:'';
 const score=`<audio id="ambient-score" data-start="0" data-duration="${duration}" data-track-index="10" data-volume="0.2" loop src="assets/ambient-loop.wav"></audio>`;
 return html.replace('</main>',`${narration}${score}</main>`);
}
export function makeCues(scenes:TimedScene[]):Cue[]{
 const out:Cue[]=[];
 for(const s of scenes)for(const q of s.sentences){
  const chunks:string[]=[];let line='';for(const word of q.text.split(/\s+/)){if(line&&line.length+word.length+1>76){chunks.push(line);line=word;}else line+=(line?' ':'')+word;}if(line)chunks.push(line);
  const total=chunks.reduce((n,x)=>n+x.length,0);let at=q.start;
  chunks.forEach((text,i)=>{const end=i===chunks.length-1?q.start+q.duration:at+q.duration*text.length/total;out.push({start:s.start+at,end:s.start+end,text,sceneId:s.id});at=end;});
 }return out;
}
export async function buildCourse(opts:{requireAudio?:boolean;writeCompositions?:boolean}={}):Promise<Course>{
 process.chdir(ROOT);await mkdir('output',{recursive:true});await mkdir('.cache/audio',{recursive:true});
 const chapters=await loadChapters(),timed:Course['chapters']=[],scenes:TimedScene[]=[];
 let cursorFrames=0,allReady=true;const hashes:Record<string,string>=await readFile('.cache/audio/hashes.json','utf8').then(JSON.parse).catch(()=>({}));
 const saveAudio=async(key:string,frames:number,parts:WavePart[],hash:string)=>{const path=resolve('.cache/audio',key+'.wav');if(hashes[key]!==hash||!await exists(path)){await writeWave(path,frames,parts);hashes[key]=hash;}return path;};
 for(const c of chapters){const chapterStart=cursorFrames/24;let chapterReady=true;const chapterParts:WavePart[]=[];
  for(let i=0;i<c.lessons.length;i++){
   const l=c.lessons[i],id=`${c.id}-${String(i+1).padStart(2,'0')}`,texts=splitSentences(l.narration);
   let raw:SpeechResult|undefined=await readFile(resolve('.cache/speech',id+'.json'),'utf8').then(JSON.parse).catch(()=>undefined);
   if(raw&&(raw.sentences.length!==texts.length||raw.sentences.some((x,j)=>x.text!==normalizeSpeech(texts[j]))))raw=undefined;
   if(!raw){allReady=false;chapterReady=false;if(opts.requireAudio)throw new Error(`Narration missing or stale: ${id}`);}
   let localFrames=19200;const parts:WavePart[]=[{frames:localFrames}];
   const sentences=texts.map((text,j)=>{const speech=raw?.sentences[j],duration=speech?.duration??Math.max(1,text.split(/\s+/).length/2.5),frames=Math.round(duration*SAMPLE_RATE),start=localFrames/SAMPLE_RATE;
    if(speech)parts.push({path:resolve(speech.path)});localFrames+=frames;
    if(j<texts.length-1){parts.push({frames:2880});localFrames+=2880;}
    return {text,spoken:normalizeSpeech(text),start,duration:frames/SAMPLE_RATE,...(speech?{path:speech.path}:{})};
   });
   const sceneFrames=Math.ceil((localFrames+19200)/1000);const duration=sceneFrames/24;parts.push({frames:sceneFrames*1000-localFrames});
   const s:TimedScene={...l,id,chapterId:c.id,chapterTitle:c.title,part:c.part,sources:c.sources,extension:c.extension,start:cursorFrames/24,duration,sentences};scenes.push(s);cursorFrames+=sceneFrames;
   if(raw){const hash=createHash('sha256').update(JSON.stringify(raw)+duration).digest('hex');const path=await saveAudio(id,sceneFrames*1000,parts,hash);chapterParts.push({path});}
  }
  const duration=cursorFrames/24-chapterStart;timed.push({...c,start:chapterStart,duration,ready:chapterReady});
  if(chapterReady){const h=createHash('sha256').update(c.lessons.map((_,i)=>hashes[`${c.id}-${String(i+1).padStart(2,'0')}`]).join('|')).digest('hex');await saveAudio('chapter-'+c.id,Math.round(duration*SAMPLE_RATE),chapterParts,h);}
 }
 await writeFile('.cache/audio/hashes.json',JSON.stringify(hashes,null,2)+'\n');
 const course:Course={title:'System Design: From First Principles to Production',chapters:timed,scenes,duration:cursorFrames/24,ready:allReady,narrationWords:scenes.reduce((n,s)=>n+s.narration.split(/\s+/).length,0)};
 await writeFile('output/course.json',JSON.stringify(course,null,2)+'\n');
 const cues=makeCues(scenes);
 await writeFile('output/captions.vtt','WEBVTT\n\n'+cues.map((q,i)=>`${i+1}\n${subtitleTime(q.start)} --> ${subtitleTime(q.end)}\n${q.text}\n`).join('\n'));
 await writeFile('output/captions.srt',cues.map((q,i)=>`${i+1}\n${subtitleTime(q.start,true)} --> ${subtitleTime(q.end,true)}\n${q.text}\n`).join('\n'));
 await writeFile('output/chapters.json',JSON.stringify(timed.map(({id,title,start,duration,ready})=>({id,title,start,duration,timing:ready?'measured':'estimated'})),null,2)+'\n');
 await writeFile('output/chapters.txt',(allReady?'MEASURED FINAL CHAPTERS':'PROVISIONAL · SOME TIMINGS STILL ESTIMATED')+'\n\n'+timed.map(c=>`${clock(c.start)}  ${c.title}`).join('\n')+'\n');
 await writeFile('output/transcript.md',`# ${course.title}\n\n${allReady?'Measured narration timing.':'Production draft: some timing remains estimated.'} ${course.narrationWords.toLocaleString('en')} spoken words.\n\nAdapted from Donne Martin and contributors, System Design Primer (CC BY 4.0). Extensions and corrections are identified in the source map. Synthetic local Kokoro narration.\n\n`+scenes.map(s=>`## ${clock(s.start)} · ${s.id} · ${s.title}\n\n${s.narration}\n\nSource: ${s.sources.join(', ')}\n`).join('\n'));
 await writeFile('output/study-guide.md',`# Study guide and interview workbook\n\nUse each final lesson as an active-recall drill. Pause before hearing the solution. Do not treat any architecture as a universal template.\n\n`+timed.map(c=>`## ${c.id} · ${c.title}\n\nWatch from ${clock(c.start)} (${c.ready?'measured':'estimated'}).\n\n${c.lessons.map(l=>`- **${l.title}** — ${l.points.join('; ')}.`).join('\n')}\n\n**Practice:** redraw the core path; change one consistency or capacity constraint; inject a failure; explain the rejected alternative.\n\n**Sources:** ${c.sources.map(x=>'`'+x+'`').join(', ')}\n`).join('\n'));
 const meta=';FFMETADATA1\n'+`title=${course.title}\nartist=System Design Primer adaptation\ncomment=CC BY 4.0; synthetic Kokoro narration; TypeScript + OpenDesign HyperFrames\n`+timed.map(c=>`[CHAPTER]\nTIMEBASE=1/24000\nSTART=${Math.round(c.start*SAMPLE_RATE)}\nEND=${Math.round((c.start+c.duration)*SAMPLE_RATE)}\ntitle=${c.title.replace(/[=;#\\\n]/g,' ')}\n`).join('');
 await writeFile('.cache/chapters.ffmeta',meta);
 if(opts.writeCompositions!==false){
  const ambientPath=resolve('.cache/audio/ambient-loop.wav');await writeAmbientScore(ambientPath);
  const css=await readFile('src/course.css','utf8');
  const assets=[['node_modules/gsap/dist/gsap.min.js','gsap.min.js'],...['400','500','700'].map(w=>[`node_modules/@fontsource/dm-sans/files/dm-sans-latin-${w}-normal.woff2`,`dm-sans-latin-${w}-normal.woff2`]),['node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2','ibm-plex-mono-latin-400-normal.woff2']];
  for(const c of timed){
   const local=scenes.filter(s=>s.chapterId===c.id).map(s=>({...s,start:s.start-c.start}));
   const html=mountAudioTracks(composition(local,css,c.duration,c.title),c.duration,c.ready);
   const dir=await scaffoldHyperFramesComposition({projectDir:ROOT,compositionDir:'motion-source/chapter-'+c.id,html,name:c.title});
   await mkdir(resolve(dir,'assets'),{recursive:true});for(const [src,name]of assets)await copyFile(resolve(src),resolve(dir,'assets',name));
   await copyFile(ambientPath,resolve(dir,'assets/ambient-loop.wav'));
   if(c.ready)await copyFile(resolve('.cache/audio','chapter-'+c.id+'.wav'),resolve(dir,'assets/narration.wav'));
  }
 }
 if(allReady){const h=createHash('sha256').update(timed.map(c=>hashes['chapter-'+c.id]).join('|')).digest('hex');await saveAudio('master',Math.round(course.duration*SAMPLE_RATE),timed.map(c=>({path:resolve('.cache/audio','chapter-'+c.id+'.wav')})),h);await writeFile('.cache/audio/hashes.json',JSON.stringify(hashes,null,2)+'\n');}
 await writeCoverage(course);
 console.log(JSON.stringify({chapters:timed.length,scenes:scenes.length,ready:allReady,readyChapters:timed.filter(c=>c.ready).length,duration:clock(course.duration),narrationWords:course.narrationWords}));return course;
}
async function writeCoverage(course:Course){
 const inventory=JSON.parse(await readFile('content/source-inventory.json','utf8'));
 const mapped=(p:string):string[]=>{
  if(p==='README.md')return course.chapters.map(c=>c.id);
  const match=p.match(/^solutions\/system_design\/([^/]+)\//),m:Record<string,string>={pastebin:'16',twitter:'17',web_crawler:'18',mint:'19',social_graph:'20',query_cache:'21',sales_rank:'22',scaling_aws:'23',template:'23'};
  if(match)return [m[match[1]]];
  if(p.includes('object_oriented_design/hash_table')||p.includes('object_oriented_design/lru_cache'))return ['30'];
  if(p.includes('object_oriented_design/'))return ['31'];
  if(p.includes('flash_cards/OO'))return ['30','31','33'];
  if(p.includes('flash_cards/System Design Exercises'))return ['16','17','18','19','20','21','22','23','33'];
  if(p.includes('flash_cards'))return [...course.chapters.filter(c=>Number(c.id)<=23).map(c=>c.id),'33'];
  if(p.includes('study_guide'))return ['01','33'];
  if(p.startsWith('README-'))return course.chapters.map(c=>c.id);
  const images:Record<string,string[]>={jj3A5N8:['23'],zdCAkB3:['33'],b4YtAEN:['33'],jrUBAF7:['17'],OfVllex:['01','33'],'4edXG0T':['16'],bWxPtQA:['18'],V5q57vU:['19'],cdCv5g7:['20'],'4j99mhe':['21'],MzExP06:['22'],bgLMI2u:['05'],IOyLj4i:['07'],h9TAuGI:['07'],h81n9iK:['07'],n41Azff:['07'],yB5SYwm:['08'],Xkm5CXz:['09','10'],C9ioGtn:['06','09'],krAHLGg:['06','09'],U3qV33e:['10'],wU8x5Id:['10'],n16iOGk:['10'],fNcl65g:['10'],wXGqG5f:['10'],Q6z24La:['11'],ONjORqk:['11'],'0vBc0hN':['11'],rgSrvjG:['11'],kxtjqgE:['11'],'54GYsSx':['12'],'5KeocQs':['08'],JdAsdvG:['08'],yzDrJtA:['08'],iF4Mkb5:['08'],TcUo2fw:['33']};
  if(p.startsWith('images/'))return images[p.split('/').at(-1)!.split('.')[0]]??['01'];
  return [];
 };
 const review=JSON.parse(await readFile('content/source-review.json','utf8'));
 const pending=new Set<string>(review.pendingFiles);
 const rows=inventory.files.map((f:any)=>({path:f.path,chapters:mapped(f.path),review:pending.has(f.path)?'in progress':'reviewed',treatment:['.png','.jpg'].includes(f.kind)?'Image decoded and visually reviewed; teaching concepts redrawn, not an exact diagram reproduction':f.kind==='.graffle'?'Structured diagram labels decoded and read; supporting source':f.kind==='.apkg'?'Anki SQLite fronts and backs decoded; repeated exercises cross-checked':f.kind==='.ipynb'?'All notebook cells decoded; requirements and differences from paired skeleton reviewed':f.path.startsWith('README-')||f.path.includes('README-zh')?'Parallel-edition content review; not separate narration or translation-quality certification':mapped(f.path).length?'Text read and inventoried; instructional concepts mapped':'Supporting metadata read/inventoried; not separately narrated',sha256:f.sha256}));
 const coverage={commit:inventory.commit,reviewStatus:review.status,pendingFiles:review.pendingFiles,totals:inventory.totals,boundary:inventory.boundary,files:rows,corrections:['CAP is a partition-time consistency/availability trade-off, not a universal pick-two menu.','Isolation level, quorum protocol, and session guarantees must be specified.','NoSQL is not a synonym for eventual consistency or absence of transactions.','TCP can fail; UDP is not a drop-in replacement for ordinary HTTP crawling.','Crawler count==1 is not deduplication; emit each distinct URL once.','GraphQL is an API language, not a graph database or shortest-path algorithm.','A password hash cannot recover third-party bank login credentials.','Base62 is encoding; truncated MD5 is not a secure ID strategy or collision proof.','Parse numeric MapReduce values; publish descending stable rankings.','Five billion social adjacency entries are not necessarily five billion undirected friendships.','Educational OO snippets are incomplete and contain inconsistencies; tested references are separate.','Historic hardware numbers and database limits are not current production benchmarks.']};
 await writeFile('output/source-coverage.json',JSON.stringify(coverage,null,2)+'\n');
 await writeFile('docs/SOURCE-COVERAGE.md',`# Source coverage and limits\n\nInput: \`${inventory.commit}\`. All **${inventory.totals.files}** checked-in files are hashed in \`content/source-inventory.json\`. The audit decodes **${inventory.totals.images} images, ${inventory.totals.graffleDocuments} Graffle documents, ${inventory.totals.notebookCells} notebook cells, and ${inventory.totals.ankiNotes} Anki notes**. Images were visually reviewed using local audit contact sheets. **Semantic review: ${review.status}; ${review.pendingFiles.length} source files remain in progress.** See \`content/source-review.json\`. Concrete findings are documented in [the reading notes](SOURCE-REVIEW-NOTES.md). Translations are parallel editions, not extra English lessons or an independently certified translation audit.\n\n**Boundary:** ${inventory.boundary} This is not a claim to have watched or read every external linked resource. Supporting metadata, contact links, contribution instructions, and translated duplicates are inventoried rather than recited.\n\n## Important corrections and qualifications\n\n${coverage.corrections.map((s:string)=>'- '+s).join('\n')}\n\n## File-level traceability\n\n| Source file | Course chapter(s) | Review | Treatment |\n|---|---|---|---|\n${rows.map((r:any)=>'| `'+r.path+'` | '+(r.chapters.join(', ')||'—')+' | '+r.review+' | '+r.treatment+' |').join('\n')}\n\nThe exact per-lesson references are in \`output/course.json\` and the transcript. Extensions are explicitly marked in the video; historical case studies are augmented with corrections and production discussion.\n`);
}
if(main(import.meta.url))await buildCourse({requireAudio:process.argv.includes('--final')});
