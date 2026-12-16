#!/usr/bin/env python3
"""Local neural inference worker. All production decisions live in TypeScript.

Input: a JSON file with {id, sentences:[...]} jobs. Output: per-sentence WAVs
and exact sentence durations, cached by content hash. No network access.
"""
import hashlib,json,os,sys,time
from pathlib import Path
import numpy as np
import onnxruntime as ort
import soundfile as sf
import espeakng_loader
from kokoro_onnx import Kokoro
from kokoro_onnx.config import EspeakConfig

ROOT=Path(__file__).resolve().parents[1]
CACHE=ROOT/'.cache/speech';CACHE.mkdir(parents=True,exist_ok=True)
MODEL=CACHE/'model_quantized.onnx'
EXPECTED='fbae9257e1e05ffc727e951ef9b9c98418e6d79f1c9b6b13bd59f5c9028a1478'
VOICE='af_heart';SPEED=0.96

def load():
    if not MODEL.exists():
        with MODEL.open('wb') as f:
            for i in range(6):f.write((ROOT/f'node_modules/kokoro-q8-shards/kokoro-q8.part{i}.bin').read_bytes())
    if hashlib.sha256(MODEL.read_bytes()).hexdigest()!=EXPECTED:raise ValueError('Model checksum mismatch')
    voicefile=CACHE/'voices.npz'
    if not voicefile.exists():
        v=np.fromfile(ROOT/f'vendor/kokoro/{VOICE}.bin',dtype=np.float32).reshape(-1,1,256)
        np.savez(voicefile,**{VOICE:v})
    opts=ort.SessionOptions();opts.intra_op_num_threads=int(os.environ.get('TTS_THREADS','2'));opts.inter_op_num_threads=1
    opts.log_severity_level=3
    session=ort.InferenceSession(str(MODEL),sess_options=opts,providers=['CPUExecutionProvider'])
    engine=Kokoro.__new__(Kokoro)
    cfg=EspeakConfig(lib_path=espeakng_loader.get_library_path(),data_path=espeakng_loader.get_data_path())
    engine._setup(session,str(MODEL),str(voicefile),cfg,None)
    return engine

def main():
    jobs=json.loads(Path(sys.argv[1]).read_text());engine=load();start=time.monotonic()
    for ji,job in enumerate(jobs):
        timings=[]
        for sentence in job['sentences']:
            digest=hashlib.sha256(f'{VOICE}|{SPEED}|{EXPECTED}|{sentence}'.encode()).hexdigest()[:24]
            path=CACHE/f'{digest}.wav'
            cached = False
            if path.exists():
                try:
                    info=sf.info(path)
                    cached=(info.frames > 0 and info.samplerate == 24000
                            and info.channels == 1 and info.subtype == 'PCM_16'
                            and path.stat().st_size >= info.frames * 2 + 44)
                    if cached: frames=info.frames;sr=info.samplerate
                except (RuntimeError, ValueError):
                    cached = False
            if not cached:
                audio,sr=engine.create(sentence,voice=VOICE,speed=SPEED,lang='en-us')
                if not len(audio) or not np.isfinite(audio).all():raise ValueError(f'Invalid audio: {job["id"]}')
                temporary=path.with_suffix('.partial.wav')
                sf.write(temporary,audio,sr,subtype='PCM_16')
                temporary.replace(path);frames=len(audio)
            timings.append(dict(text=sentence,path=str(path.relative_to(ROOT)),duration=frames/sr))
        metadata=CACHE/f'{job["id"]}.json'
        temporary=metadata.with_suffix('.partial.json')
        temporary.write_text(json.dumps(dict(id=job['id'],voice=VOICE,speed=SPEED,sentences=timings),indent=2)+'\n')
        temporary.replace(metadata)
        print(json.dumps(dict(scene=job['id'],done=ji+1,total=len(jobs),audioSeconds=round(sum(t['duration'] for t in timings),2),elapsed=round(time.monotonic()-start,1))),flush=True)

if __name__=='__main__':main()
