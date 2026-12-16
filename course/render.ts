import {createCanvas} from '@napi-rs/canvas'
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'

// Read the palette directly from Open Design's video skill.
const template=readFileSync(`${process.env.OPEN_DESIGN}/skills/swiss-user-research-video-template/example.html`,'utf8')
function token(name:string){
  const value=template.match(new RegExp(`--${name}: (#[a-f0-9]+);`))?.[1]
  if(!value) throw Error(name)
  return value
}
const paper=token('paper'), ink=token('ink'), muted=token('muted'), accent='#ab3820'
const canvas=createCanvas(1600,900), c=canvas.getContext('2d')
const tmp=mkdtempSync(tmpdir()+'/primer-')
function box(x:number,y:number,w:number,h:number,color:string){
  c.fillStyle=color
  c.fillRect(x,y,w,h)
}
function text(s:string,x:number,y:number,size:number,width:number,color=ink,bold=false){
  do {c.font=`${bold?'bold':'normal'} ${size--}px DejaVu Sans`} while(c.measureText(s).width>width)
  if(size<16) throw Error(s)
  c.fillStyle=color
  c.fillText(s,x,y)
}
function paragraph(s:string,x:number,y:number,size:number,width:number){
  let line=''
  c.font=`${size}px DejaVu Sans`
  for(const word of s.split(' ')){
    if(c.measureText(line+' '+word).width>width){
      text(line,x,y,size,width)
      y+=size*1.45
      line=''
    }
    line=(line+' '+word).trim()
  }
  text(line,x,y,size,width)
  return y
}
let section='',chapter=0, time=0, playlist='',metadata=';FFMETADATA1\n'
let index='# Designing for scale — chapter guide\n\n'
const lessons=readFileSync('lessons.txt','utf8').trim().split('\n').flatMap(row=>{
  if(row.startsWith('# ')){section=row.slice(2);chapter++;return []}
  const [title,key,body,question]=row.split('|')
  return [{section,chapter,title,key,body,question}]
})
const stamp=(n:number)=>new Date(n*1000).toISOString().slice(14,19)
for(const [i,l] of lessons.entries()){
  const duration=Math.ceil(3+Object.values(l).join(' ').split(' ').length/2.65)
  if(l.chapter!==lessons[i-1]?.chapter) index+=`\n## ${l.section}\n\n`
  index+=`- ${stamp(time)} ${l.title}\n`
  metadata+=`[CHAPTER]\nTIMEBASE=1/1000\nSTART=${time*1000}\nEND=${(time+duration)*1000}\ntitle=${l.title}\n`
  time+=duration
  box(0,0,1600,900,paper)
  box(72,48,24,24,accent)
  text('SYSTEM DESIGN    /    FIELD NOTES',116,69,23,600,ink,true)
  text(`0${l.chapter}    /    ${l.section.toUpperCase()}`,1010,69,23,510,muted,true)
  box(72,103,1456,2,ink)
  text(l.title,68,220,89,1460,ink,true)
  const nodes=l.key.split(' → ')
  if(nodes.length===1) text(l.key,72,329,55,1456,accent,true)
  else nodes.forEach((node,j)=>{
    const x=72+j*510
    box(x,264,435,91,j===nodes.length-1?accent:ink)
    text(node,x+22,322,36,390,paper,true)
    if(j<nodes.length-1) text('→',x+450,322,45,60)
  })
  if(paragraph(l.body,72,437,37,1456)>666) throw Error(l.title)
  box(72,693,1456,1,muted)
  text(i===lessons.length-1?'SOURCES':'WORKBENCH',72,756,24,215,accent,true)
  if(paragraph(l.question,315,756,29,1210)>818) throw Error(l.question)
  box(72,845,1290,6,'#dad9ce')
  box(72,845,1290*(i+1)/lessons.length,6,accent)
  text(`${String(i+1).padStart(2,'0')} / ${lessons.length}`,1400,857,25,130,ink,true)
  writeFileSync(`${tmp}/${i}.png`,canvas.toBuffer('image/png'))
  playlist+=`file '${i}.png'\nduration ${duration}\n`
}
writeFileSync('chapters.md',index+`\nRuntime: ${stamp(time)}\n`)
writeFileSync(tmp+'/list',playlist+`file '${lessons.length-1}.png'\n`)
writeFileSync(tmp+'/meta',metadata)
execFileSync(process.env.FFMPEG||'ffmpeg',['-loglevel','error','-y','-f','concat','-i',tmp+'/list','-i',tmp+'/meta','-map_chapters','1','-fps_mode','vfr','-c:v','libx264','-g','1','-pix_fmt','yuv420p','-crf','17','-movflags','+faststart','Designing-for-scale.mp4'])
rmSync(tmp,{recursive:true})
