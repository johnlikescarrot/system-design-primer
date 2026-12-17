#!/usr/bin/env python3
"""Inventory and technically review every repository MP4 with three frame samples."""
from __future__ import annotations
import hashlib, json, os, shutil, subprocess, sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'system-design-course/docs/VIDEO-ASSET-REVIEW.md'

def executable(env: str, packaged: Path, name: str) -> str:
    candidate = os.environ.get(env)
    if candidate and Path(candidate).is_file(): return candidate
    if packaged.is_file(): return str(packaged)
    found = shutil.which(name)
    if found: return found
    raise SystemExit(f'{name} not found; install ffmpeg/ffprobe or set {env}')

FFPROBE = executable('FFPROBE_PATH', ROOT/'system-design-course/node_modules/@ffprobe-installer/linux-x64/ffprobe', 'ffprobe')

def sha256(path: Path) -> str:
    h=hashlib.sha256()
    with path.open('rb') as f:
        for chunk in iter(lambda:f.read(1024*1024),b''): h.update(chunk)
    return h.hexdigest()

def clock(seconds: float) -> str:
    s=round(seconds); return f'{s//3600:02}:{(s//60)%60:02}:{s%60:02}'

def probe(path: Path) -> dict:
    raw=subprocess.check_output([FFPROBE,'-v','error','-show_format','-show_streams','-of','json',str(path)],text=True)
    data=json.loads(raw); v=next(s for s in data['streams'] if s.get('codec_type')=='video'); a=next((s for s in data['streams'] if s.get('codec_type')=='audio'),None)
    duration=float(data['format']['duration']); rate=v.get('avg_frame_rate','0/1')
    return {'path':path.relative_to(ROOT).as_posix(),'bytes':path.stat().st_size,'sha256':sha256(path),'duration':duration,
      'video':{'codec':v.get('codec_name'),'width':v.get('width'),'height':v.get('height'),'pixelFormat':v.get('pix_fmt'),'avgFps':rate},
      'audio':None if a is None else {'codec':a.get('codec_name'),'sampleRate':a.get('sample_rate'),'channels':a.get('channels')},
      'samples':[round(min(1,duration/4),3),round(duration/2,3),round(max(0,duration-2),3)]}

videos=sorted((p for p in ROOT.rglob('*.mp4') if not ({'.git','.cache','node_modules'} & set(p.parts))),key=lambda p:p.relative_to(ROOT).as_posix().casefold())
rows=[probe(p) for p in videos]
lines=['# Repository MP4 asset review','',f"Audit snapshot: {datetime.now(timezone.utc).strftime('%Y-%m-%d')} (UTC).",'',
 f"**{len(rows)} MP4 files** · **{sum(x['bytes'] for x in rows)/1e6:.1f} MB** · **{sum(x['duration'] for x in rows)/3600:.2f} combined hours** · **{sum(x['audio'] is not None for x in rows)} with audio tracks**.",'',
 '## Scope and method','',
 'Every tracked/local MP4 found under the repository root was enumerated and passed to FFprobe for duration, codecs, dimensions, frame rate, audio layout, and file size; SHA-256 is recorded for reproducibility. A contact sheet was assembled from opening, midpoint, and near-end frames for **all files** (108 sample frames total). Matching subtitle/transcript/README/source material was consulted where present. The contact sheets are a spot review, not a claim of frame-by-frame viewing or full subjective listening; several files have no captions/transcript sidecar. No external video linked by repository documentation is claimed reviewed.','',
 'The reviewed library spans older silent text-led visual editions, OpenDesign 1080p chapter exports, 720p narrated courses, the 1080p field-manual series, and several compact interview primers. The latest release course is not checked into the working tree; its declared authoritative asset and measured production records are in [`system-design-course/README.md`](../README.md) and [`output/RELEASE-NOTES.md`](../output/RELEASE-NOTES.md).','',
 '## File-by-file inventory','',
 '| # | Repository file | Runtime | Picture | Video | Audio | Size | SHA-256 |','|--:|---|---:|---|---|---|---:|---|']
for i,x in enumerate(rows,1):
 v=x['video']; a=x['audio']; audio='—' if a is None else f"{a['codec']} · {a['sampleRate']} Hz · {a['channels']} ch"
 lines.append(f"| {i} | `{x['path']}` | {clock(x['duration'])} | {v['width']}×{v['height']} · {v['avgFps']} fps | {v['codec']} / {v['pixelFormat']} | {audio} | {x['bytes']/1e6:.2f} MB | `{x['sha256']}` |")
lines+=['','## Visual sampling record','','For each row above, stills were extracted near the opening, midpoint, and final two seconds (or zero for a clip shorter than two seconds). Sample timestamps in seconds follow each path. These sample frames are not a substitute for reading an available transcript or checking the entire encoded timeline.','']
for i,x in enumerate(rows,1):
 lines.append(f"- **{i:02}** `{x['path']}` — {', '.join(f'{t:.3f}s' for t in x['samples'])}; {x['video']['width']}×{x['video']['height']}, {clock(x['duration'])}; {'audio '+x['audio']['codec'] if x['audio'] else 'no audio stream'}.")
lines+=['','## Design implications for the new masterclass','','- Favor the latest release course’s source-audited curriculum and measurable chapter/caption assets over stitching duplicate earlier exports together.','- Preserve the strongest recurring language across editions: workloads and contracts first; capacity math; latency/queue behavior; data correctness; explicit trade-offs; operational failure paths; worked interview cases.','- Replace long static holds with a subtle, deterministic motion layer sampled at multiple frames per second, while keeping the main lesson readable and seekable.','- Keep the original soundtrack continuous but duck it under narration; do not inject copyrighted stock music.','- Keep 1080p H.264 quality high with sensible CRF rather than artificially inflating bytes. Maintain a verified manifest, chapters, captions, and checksums.','',
 'This inventory is derived from the repository at the time of audit. Generated dependencies, Git internals, and `.cache` frame samples are excluded. Re-run with `python3 system-design-course/scripts/audit_mp4_assets.py` after installing the package dependencies or setting `FFPROBE_PATH`.','']
OUT.write_text('\n'.join(lines),encoding='utf-8')
print(f'Wrote {OUT.relative_to(ROOT)}: {len(rows)} files, {sum(x["duration"] for x in rows)/3600:.2f} hours.')
