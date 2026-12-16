import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { readFile,stat } from 'node:fs/promises';
import { extname,resolve,sep } from 'node:path';
import { ROOT,main,esc,clock } from './util.js';
export function startServer(port=3000){
 const mime:Record<string,string>={'.html':'text/html; charset=utf-8','.json':'application/json','.mp4':'video/mp4','.wav':'audio/wav','.woff2':'font/woff2','.js':'text/javascript','.css':'text/css','.vtt':'text/vtt','.png':'image/png','.jpg':'image/jpeg','.md':'text/plain; charset=utf-8','.txt':'text/plain; charset=utf-8','.srt':'application/x-subrip'};
 const server=createServer(async(req,res)=>{
  try{
   if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405,{'Allow':'GET, HEAD'});res.end();return;}
   const raw=decodeURIComponent(new URL(req.url??'/','http://local').pathname);
   if(raw==='/'){const html=await player();res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Length':Buffer.byteLength(html)});res.end(req.method==='HEAD'?undefined:html);return;}
   const prefix=/^\/(output|motion-source)\//.exec(raw);
   if(!prefix){res.writeHead(404);res.end('Not found');return;}
   const path=resolve(ROOT,'.'+raw),base=resolve(ROOT,prefix[1]);
   if(!path.startsWith(base+sep))throw new Error('forbidden');
   const st=await stat(path);if(!st.isFile())throw new Error('not a file');
   const headers:Record<string,string|number>={'Content-Type':mime[extname(path)]??'application/octet-stream','Accept-Ranges':'bytes','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'};
   const range=req.headers.range;
   if(range){const m=/^bytes=(\d*)-(\d*)$/.exec(range);
    if(!m||(!m[1]&&!m[2])){res.writeHead(416,{'Content-Range':`bytes */${st.size}`});res.end();return;}
    const suffix=!m[1];let start=suffix?Math.max(0,st.size-Number(m[2])):Number(m[1]),end=suffix?st.size-1:(m[2]?Number(m[2]):st.size-1);
    if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||end<0||(suffix&&Number(m[2])===0)||start>end||start>=st.size){res.writeHead(416,{'Content-Range':`bytes */${st.size}`});res.end();return;}
    end=Math.min(end,st.size-1);res.writeHead(206,{...headers,'Content-Range':`bytes ${start}-${end}/${st.size}`,'Content-Length':end-start+1});
    if(req.method==='HEAD'){res.end();return;}createReadStream(path,{start,end}).on('error',()=>res.destroy()).pipe(res);
   }else{res.writeHead(200,{...headers,'Content-Length':st.size});if(req.method==='HEAD'){res.end();return;}createReadStream(path).on('error',()=>res.destroy()).pipe(res);}
  }catch{if(!res.headersSent){res.writeHead(404);res.end('Not found');}else res.destroy();}
 });
 server.listen(port,'0.0.0.0',()=>console.log(`Course viewer listening on 0.0.0.0:${(server.address() as any)?.port??port}`));return server;
}
async function player(){
 const course=JSON.parse(await readFile(resolve(ROOT,'output/course.json'),'utf8').catch(()=>'{}'));
 const report=await readFile(resolve(ROOT,'output/render-report.json'),'utf8').then(JSON.parse).catch(()=>undefined);
 const verification=await readFile(resolve(ROOT,'output/verification.json'),'utf8').then(JSON.parse).catch(()=>undefined);
 const bytes=await stat(resolve(ROOT,'output/system-design-masterclass.mp4')).then(x=>x.size).catch(()=>0);
 const rendered=bytes>0&&report?.bytes===bytes;
 const verified=rendered&&verification?.status==='passed'&&verification.video?.bytes===bytes&&verification.durationSeconds===course.duration;
 const status=verified?`Final MP4 verified · ${clock(course.duration)} · ${(bytes/1e6).toFixed(2)} MB · 1920 × 1080 H.264 / AAC. Full-file decode, audio levels, chapters, and captions checked.`:rendered?'The MP4 has rendered. Final media checks are running; the download is not yet marked verified.':course.ready?'Narration is complete and all chapter timings are measured. Final video encoding is still in progress.':'Production in progress. Narration and video are being generated; chapter timings marked estimated will be replaced with measured audio.';
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>System Design · Masterclass</title><style>*{box-sizing:border-box}body{margin:0;background:#091321;color:#f1f5f8;font:16px/1.55 system-ui,sans-serif}header,main{max-width:1480px;margin:auto;padding:32px}header{padding-bottom:0}.tag{color:#76e5c1;letter-spacing:2px;font-size:12px}h1{font-size:clamp(28px,4vw,52px);letter-spacing:-1.5px;line-height:1.1;margin:12px 0}p{color:#b6c7d9}main{display:grid;grid-template-columns:minmax(0,1fr) 345px;gap:26px}video{width:100%;aspect-ratio:16/9;background:#102136;border:1px solid #2b435d;border-radius:12px}a{color:#76e5c1}.links{display:flex;gap:20px;flex-wrap:wrap;padding:18px 0}nav{max-height:720px;overflow:auto;background:#102136;padding:10px;border-radius:12px}button{display:block;width:100%;text-align:left;background:transparent;color:#d6e5f2;border:0;padding:12px;border-radius:8px;cursor:pointer;font:inherit}button:hover:not(:disabled),button.active{background:#1c3b47;color:#a0ffe1}button:disabled{cursor:default}.small{font-size:13px}.status{border:1px solid #42675f;padding:16px;background:#12302d;border-radius:10px;margin-top:20px} @media(max-width:950px){main{grid-template-columns:1fr}nav{max-height:400px}}</style></head><body><header><div class="tag">SYSTEM DESIGN / FIELD GUIDE · TYPESCRIPT + OPENDESIGN HYPERFRAMES</div><h1>From first principles<br>to production systems.</h1><p>33 chapters · 203 lessons · All eight Primer designs · Captions, transcript, and interview workbook</p></header><main><section><video id="video" controls preload="metadata" poster="/output/poster.jpg">${rendered?'<source src="/output/system-design-masterclass.mp4" type="video/mp4"><track kind="captions" src="/output/captions.vtt" srclang="en" label="English" default>':''}</video><div class="links">${rendered?'<a href="/output/system-design-masterclass.mp4" download>Download MP4</a>':''}<a href="/output/transcript.md">Transcript</a><a href="/output/study-guide.md">Study guide</a><a href="/output/captions.srt" download>Captions</a><a href="/output/chapters.txt">Chapter times</a>${verified?'<a href="/output/verification.json">Verification</a><a href="/output/SHA256SUMS" download>SHA-256</a>':''}</div><div class="status" role="status">${status}</div><p class="small">Adapted from Donne Martin and contributors, CC BY 4.0. Original explanations, corrections, and labeled extensions. Synthetic local Kokoro narration. No finite course guarantees every interview outcome.</p></section><nav aria-label="Course chapters">${(course.chapters??[]).map((c:any)=>`<button ${rendered?'':'disabled'} data-start="${c.start}"><span class="tag">${esc(c.id)} · ${c.ready?'MEASURED':'ESTIMATED'}</span><br>${esc(c.title)}</button>`).join('')}</nav></main><script>const v=document.getElementById('video');document.querySelectorAll('button[data-start]').forEach(b=>b.onclick=()=>{v.currentTime=Number(b.dataset.start);v.play().catch(()=>{});});v.addEventListener('timeupdate',()=>{const bs=[...document.querySelectorAll('button[data-start]')];bs.forEach((b,i)=>b.classList.toggle('active',v.currentTime>=Number(b.dataset.start)&&(!bs[i+1]||v.currentTime<Number(bs[i+1].dataset.start))));});</script></body></html>`;
}
if(main(import.meta.url))startServer(Number(process.argv[process.argv.indexOf('--port')+1])||3000);
