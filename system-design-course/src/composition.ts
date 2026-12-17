import type { TimedScene } from './types.js';
import { diagram } from './diagrams.js';
import { esc,jsonForHtml } from './util.js';
export function renderScene(s:TimedScene,index:number,total:number):string {
 const classes=['scene','clip',s.kind==='cover'?'cover':'',s.kind==='metric'?'metric-scene':'',s.kind==='comparison'?'compare':''].filter(Boolean).join(' ');
 const code=s.code?`<div class="codebox"><div class="code-label">REFERENCE PATTERN · VERIFY THE BOUNDARY</div><pre>${esc(s.code).replace(/\b(export|function|const|let|return|if|else|throw|new|while|BEGIN|COMMIT|UPDATE|WHERE|SELECT|FROM|ORDER BY|LIMIT|CREATE INDEX|ON)\b/g,'<span class="keyword">$1</span>')}</pre></div>`:'';
 return `<section id="s-${s.id}" class="${classes}" data-start="${s.start}" data-duration="${s.duration+(index===total-1?0:.45)}" data-track-index="${index+1}"><svg class="ambient-motion" viewBox="0 0 1920 1080" aria-hidden="true"><path class="signal-path" d="M-30 900 C260 650 430 1020 700 820 S1120 560 1330 790 S1680 1050 1950 650"/><circle class="signal-dot" cx="0" cy="0" r="13"/><circle class="signal-orbit" cx="1770" cy="190" r="72"/><circle class="signal-orbit-inner" cx="1770" cy="190" r="34"/><path class="signal-grid" d="M0 145H1920M0 940H1920"/></svg><div class="scene-inner"><div class="topline"><div class="brand"><i class="mark"></i>SYSTEM DESIGN / FIELD GUIDE</div><div class="part">${esc(s.part)}</div><div class="lesson-number">${String(index+1).padStart(2,'0')} / ${String(total).padStart(2,'0')}</div></div><header class="heading"><div class="chapter-label">${esc(s.chapterId+' / '+s.chapterTitle)}</div><h1>${esc(s.title)}</h1></header><div class="main-grid"><div class="principles">${s.points.map((p,i)=>`<div class="point"><span class="point-num">0${i+1}</span><span>${esc(p)}</span></div>`).join('')}</div><div class="visual">${s.kind==='exercise'?'<div class="challenge">PAUSE · DECIDE · DEFEND THE TRADE-OFF</div>':''}${s.metric?`<div class="metric">${esc(s.metric)}</div>`:''}${code||`<div class="visual-label"><span>ARCHITECTURE / REASONING MODEL</span><span>FIG ${esc(s.id)}</span></div>${diagram(s.visual).replace(/id="([^"]+)"/g, (_m, id) => `id="s-${s.id}-${id}"`).replace(/url\(#([^)]+)\)/g, (_m, id) => `url(#s-${s.id}-${id})`)}`}</div></div><footer class="footer"><span class="source">${esc(s.sources[0])}</span><span class="scope">${s.extension?'LABELED EXTENSION':'PRIMER + CORRECTIONS'} · CC BY 4.0</span></footer></div><div class="timeline-track"><div class="timeline-fill"></div></div></section>`;
}
export function composition(scenes:TimedScene[],css:string,duration:number,title:string):string {
 const data=scenes.map(s=>({id:s.id,start:s.start,duration:s.duration,sentences:s.sentences.map(x=>({start:x.start,duration:x.duration}))}));
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=1920,height=1080"><meta name="od-motion-output" content="video"><title>${esc(title)}</title><style>${css}</style><script src="assets/gsap.min.js"></script></head><body><main id="root" data-composition-id="main" data-root="true" data-start="0" data-duration="${duration}" data-width="1920" data-height="1080" data-fps="24">${scenes.map((s,i)=>renderScene(s,i,scenes.length)).join('')}</main><script>
window.__timelines=window.__timelines||{};
const tl=gsap.timeline({paused:true});
const scenes=${jsonForHtml(data)};
scenes.forEach(s=>{
 const el=document.getElementById('s-'+s.id);
 tl.fromTo(el,{opacity:0},{opacity:1,duration:.42,ease:'power2.out',immediateRender:false},s.start);
 tl.fromTo(el.querySelector('.heading'),{y:22,opacity:0},{y:0,opacity:1,duration:.65,ease:'power3.out',immediateRender:false},s.start+.08);
 tl.fromTo(el.querySelectorAll('.point'),{x:-18,opacity:0},{x:0,opacity:1,stagger:.1,duration:.48,ease:'power2.out',immediateRender:false},s.start+.16);
 tl.fromTo(el.querySelector('.visual'),{y:16,opacity:0},{y:0,opacity:1,duration:.65,ease:'sine.out',immediateRender:false},s.start+.18);
 // A restrained four-second camera breathe keeps the explanatory canvas alive
 // during long spoken beats; the independently captured progress edge and
 // sentence-led node focus supply additional deterministic movement.
 const breatheCycles=Math.max(1,Math.floor(Math.max(1,s.duration-.8)/4));
 tl.fromTo(el.querySelector('.visual'),{scale:1},{scale:1.008,duration:2,ease:'sine.inOut',repeat:breatheCycles*2-1,yoyo:true,transformOrigin:'50% 50%',immediateRender:false},s.start+.8);
});
tl.to({clock:0},{clock:1,duration:${duration},ease:'none'},0);
window.__timelines.main=tl;
window.__courseSeek=function(t){
 tl.totalTime(Math.max(0,Math.min(t,${duration}-.001)),false);
 scenes.forEach((s,i)=>{
  const el=document.getElementById('s-'+s.id),local=t-s.start;
  const on=local>=0&&local<s.duration,previous=local>=0&&local<s.duration+.45;
  el.style.display=previous?'block':'none';
  if(previous){
   const nodes=el.querySelectorAll('[data-node]');
   const sentence=Math.max(0,s.sentences.findIndex(q=>local>=q.start&&local<q.start+q.duration));
   const active=Math.min(5,Math.floor(sentence/Math.max(1,s.sentences.length)*6));
   nodes.forEach((n,j)=>n.classList.toggle('active',j===active));
   el.querySelector('.timeline-fill').style.width=(Math.max(0,Math.min(1,local/s.duration))*100)+'%';
   const path=el.querySelector('.signal-path'),dot=el.querySelector('.signal-dot'),length=path.getTotalLength(),point=path.getPointAtLength((Math.max(0,local)*105)%length);
   dot.setAttribute('cx',String(point.x));dot.setAttribute('cy',String(point.y));
   const pulse=.5+.5*Math.sin(Math.max(0,local)*Math.PI*2);
   el.querySelector('.signal-orbit').setAttribute('opacity',String(.35+.45*pulse));
   el.querySelector('.signal-orbit-inner').setAttribute('r',String(30+7*pulse));
   el.querySelector('.signal-grid').setAttribute('stroke-dashoffset',String(-Math.max(0,local)*26));
  }
 });
};
window.__courseReady=true;
</script><!-- HyperFrames runtime is supplied by OpenDesign or the TypeScript capture host. --></body></html>`;
}
