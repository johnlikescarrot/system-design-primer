#!/usr/bin/env python3
"""Audit every file in the immutable input commit, including binary teaching assets.

Never executes upstream notebooks or Python skeletons. Run from the course project directory.
"""
from pathlib import Path
import argparse, gzip, hashlib, io, json, plistlib, re, sqlite3, subprocess, tempfile, zipfile
from PIL import Image, ImageDraw, ImageFont

BASE = 'ae9bbd7b02d90b9866215de185217d33f39ab733'
ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parents[1] / 'content/source-inventory.json'
CACHE = ROOT / '.cache/audit'

def git(*args):
    return subprocess.check_output(['git', '-C', str(ROOT), *args])

def main():
    CACHE.mkdir(parents=True, exist_ok=True)
    paths = git('ls-tree', '-r', '--name-only', '-z', BASE).decode().split('\0')[:-1]
    entries, notebooks, code, cards, diagrams, images = [], [], [], [], [], []
    for name in paths:
        raw = git('show', f'{BASE}:{name}')
        suffix = Path(name).suffix
        entry = dict(path=name, bytes=len(raw), sha256=hashlib.sha256(raw).hexdigest(), kind=suffix or 'text')
        if suffix == '.ipynb':
            cells = json.loads(raw)['cells']
            text = '\n\n'.join(''.join(c.get('source', [])) for c in cells)
            notebooks.append(f'\n# {name}\n{text}')
            entry.update(cells=len(cells), markdownCells=sum(c['cell_type']=='markdown' for c in cells), codeCells=sum(c['cell_type']=='code' for c in cells))
        elif suffix == '.apkg':
            with zipfile.ZipFile(io.BytesIO(raw)) as z, tempfile.TemporaryDirectory() as td:
                dbpath=Path(td)/'cards.db'; dbpath.write_bytes(z.read('collection.anki2'))
                with sqlite3.connect(dbpath) as db:
                    notes=db.execute('select flds,tags from notes order by id').fetchall()
                entry.update(notes=len(notes), archiveFiles=len(z.namelist()))
                for fields,tags in notes: cards.append(dict(file=name, fields=fields.split('\x1f'), tags=tags))
        elif suffix == '.graffle':
            data = gzip.decompress(raw) if raw[:2] == b'\x1f\x8b' else raw
            doc=plistlib.loads(data);labels=[]
            def walk(x):
                if isinstance(x,dict):
                    for k,v in x.items():
                        if k=='Text' and isinstance(v,str):labels.append(v)
                        else:walk(v)
                elif isinstance(x,list):
                    for v in x:walk(v)
            walk(doc); entry['labels']=len(labels);diagrams.append(dict(path=name,labels=labels))
        elif suffix in ('.png','.jpg'):
            im=Image.open(io.BytesIO(raw)).convert('RGB'); entry['dimensions']=list(im.size)
            images.append((name,im))
        else:
            text=raw.decode('utf-8');entry['lines']=len(text.splitlines())
            if suffix=='.md':entry['headings']=re.findall(r'^#{1,6} (.+)$',text,re.M)
            if suffix=='.py' and text:code.append(f'\n# {name}\n{text}')
        entries.append(entry)
    payload=dict(repository='https://github.com/johnlikescarrot/system-design-primer',commit=BASE,files=entries,
      totals=dict(files=len(entries),bytes=sum(x['bytes'] for x in entries),ankiNotes=len(cards),notebookCells=sum(x.get('cells',0) for x in entries),images=len(images),graffleDocuments=len(diagrams)),
      boundary='All files at the pinned commit; external linked pages, Git history, issues, and pull requests are not included.')
    OUT.parent.mkdir(parents=True,exist_ok=True);OUT.write_text(json.dumps(payload,ensure_ascii=False,indent=2)+'\n')
    for filename,value in [('notebooks.txt','\n'.join(notebooks)),('code.txt','\n'.join(code)),('flashcards.json',json.dumps(cards,ensure_ascii=False,indent=2)),('diagrams.json',json.dumps(diagrams,ensure_ascii=False,indent=2))]:
        (CACHE/filename).write_text(value)
    for batch in range(0,len(images),18):
        sheet=Image.new('RGB',(1440,1260),'#eef0f4');d=ImageDraw.Draw(sheet)
        for j,(name,im) in enumerate(images[batch:batch+18]):
            x=(j%3)*480;y=(j//3)*210
            im.thumbnail((464,174));sheet.paste(im,(x+(480-im.width)//2,y+23+(180-im.height)//2))
            d.text((x+8,y+4),name[-69:],fill='black',font=ImageFont.load_default())
        sheet.save(CACHE/f'images-{batch//18+1}.jpg',quality=90)
    print(json.dumps(payload['totals'],indent=2))
    print('Anki decks:',[(x['path'],x.get('notes')) for x in entries if 'notes' in x])
    print('All source bytes decoded or image-verified; inventory:',OUT.relative_to(ROOT))

if __name__=='__main__':main()
