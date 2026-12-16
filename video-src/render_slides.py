"""Fallback offline MP4 renderer for the TypeScript-authored HyperFrames course.

HyperFrames HTML remains the authoring source; this emits a readable, silent
slide-film MP4 when the sandbox cannot run Chrome (e.g. missing shared libs).
"""
from PIL import Image, ImageDraw, ImageFont
import json, os, subprocess

ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA=os.path.join(ROOT,'.hyperframes-cache/tutorial/scenes.json')
OUT=os.path.join(ROOT,'system-design-field-guide.mp4')
CACHE=os.path.join(ROOT,'.hyperframes-cache/tutorial/raster')
os.makedirs(CACHE,exist_ok=True)
W,H=1920,1080
BG=(17,21,25); FG=(245,240,230); MUTED=(182,184,178); AMBER=(240,164,91); TEAL=(117,201,180); LINE=(65,69,65); PANEL=(29,37,37)
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; BOLD='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; SERIF='/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'; MONO='/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'
def font(path,size): return ImageFont.truetype(path,size)
def wrap(draw,text,f,maxw):
    words=text.split(); lines=[]; line=''
    for word in words:
        test=(line+' '+word).strip()
        if draw.textbbox((0,0),test,font=f)[2] <= maxw: line=test
        else:
            if line: lines.append(line)
            line=word
    if line: lines.append(line)
    return lines

def draw_scene(s,i,n):
    im=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(im)
    # Editorial depth: restrained corner light, fine grid, oversized chapter numeral.
    for x in range(50,W,96): d.line((x,0,x,H),fill=(22,27,29),width=1)
    for y in range(50,H,96): d.line((0,y,W,y),fill=(22,27,29),width=1)
    d.ellipse((1450,-320,2190,420),fill=(20,31,31))
    d.ellipse((-400,760,380,1540),fill=(28,26,25))
    d.text((1510,165),f'{i+1:02}',font=font(BOLD,320),fill=(31,37,39))
    # Header + hairline.
    d.text((94,57),s['section'],font=font(MONO,20),fill=AMBER)
    tag=f'SYSTEM DESIGN FIELD GUIDE     /     {i+1:02} — {n:02}'
    box=d.textbbox((0,0),tag,font=font(MONO,18)); d.text((W-94-(box[2]-box[0]),59),tag,font=font(MONO,18),fill=MUTED)
    d.line((94,112,W-94,112),fill=TEAL,width=2)
    # Heading and lead.
    titlefont=font(SERIF,76)
    titlelines=wrap(d,s['title'],titlefont,1250)
    y=158
    for line in titlelines:
        d.text((110,y),line,font=titlefont,fill=FG,stroke_width=0); y+=87
    y+=8
    leadfont=font(FONT,30)
    for line in wrap(d,s['lead'],leadfont,1260): d.text((112,y),line,font=leadfont,fill=TEAL); y+=42
    y+=22
    # Teaching points; variable line wraps respect the 9:16? no, 16:9 safe frame.
    bodyfont=font(FONT,25); numberfont=font(MONO,19)
    for j,point in enumerate(s['points']):
        d.text((116,y+3),f'{j+1:02}',font=numberfont,fill=AMBER)
        lines=wrap(d,point,bodyfont,1170)
        for k,line in enumerate(lines):
            d.text((172,y+k*34),line,font=bodyfont,fill=(224,222,214))
        y += max(43,len(lines)*34+10)
    # Bottom process diagram. Four nodes with arrows, compact enough for any labels.
    labels=s['diagram']; count=len(labels); left=96; right=1824; gap=26; nodew=(right-left-gap*(count-1))/count
    top=790; bottom=940
    for j,label in enumerate(labels):
        x=left+j*(nodew+gap)
        d.rounded_rectangle((x,top,x+nodew,bottom),radius=6,fill=PANEL,outline=(89,97,93),width=2)
        d.text((x+18,top+15),f'{j+1:02}',font=font(MONO,18),fill=AMBER)
        label_font=font(MONO,21)
        wrapped=wrap(d,label,label_font,nodew-34)
        for k,line in enumerate(wrapped[:3]): d.text((x+18,bottom-40-(len(wrapped[:3])-1-k)*28),line,font=label_font,fill=FG)
        if j<count-1:
            ax=x+nodew+5; d.line((ax,top+75,ax+14,top+75),fill=TEAL,width=3)
            d.polygon([(ax+14,top+68),(ax+23,top+75),(ax+14,top+82)],fill=TEAL)
    # Footer, section progress, timeline.
    d.line((94,986,W-94,986),fill=LINE,width=1)
    d.text((94,1007),'SYSTEM DESIGN PRIMER   ·   ARCHITECTURE + INTERVIEW MASTERCLASS',font=font(MONO,16),fill=MUTED)
    stamp=f'{int(i*8.72//60):02}:{int(i*8.72%60):02}'
    box=d.textbbox((0,0),stamp,font=font(MONO,18)); d.text((W-94-(box[2]-box[0]),1005),stamp,font=font(MONO,18),fill=AMBER)
    # chapter progress band
    d.rectangle((94,1051,1826,1057),fill=(43,49,48)); d.rectangle((94,1051,94+int(1732*(i+1)/n),1057),fill=TEAL)
    return im

with open(DATA,encoding='utf-8') as f: data=json.load(f)
scenes=data['scenes']; images=[]
for i,s in enumerate(scenes):
    path=os.path.join(CACHE,f'{i:03}.png'); draw_scene(s,i,len(scenes)).save(path,optimize=True); images.append(path)
# concat demuxer duration records; explicit repeated final frame preserves the final hold.
manifest=os.path.join(CACHE,'slides.txt')
with open(manifest,'w') as f:
    for i,path in enumerate(images):
        f.write(f"file '{path}'\n")
        f.write(f"duration {data['cadence'] if i<len(images)-1 else data['duration']}\n")
    f.write(f"file '{images[-1]}'\n")
    f.write('duration 0.04\n')
    f.write(f"file '{images[-1]}'\n")
ffmpeg='/usr/local/lib/python3.11/dist-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2'
subprocess.run([ffmpeg,'-y','-hide_banner','-loglevel','warning','-f','concat','-safe','0','-i',manifest,'-vf','fps=24,format=yuv420p','-c:v','libx264','-preset','medium','-crf','20','-movflags','+faststart',OUT],check=True)
print(f'Created {OUT} ({len(scenes)} chapters, {data["total"]:.1f}s)')
