from pathlib import Path
import time,sys,os,json,math,traceback
from datetime import datetime
sys.path.insert(0,str(Path(__file__).resolve().parent))
from studio import load,render,prop,animate,camera,clear,BASE,HOME
import studio as S
from set import Weather
import bpy,shutter
tag=prop('job','a')
blur=prop('blur','')
record=[json.loads(u) for u in open(BASE/f'jobs-{blur}.jsonl') if u.strip()] if blur and blur!=tag else None
dest=prop('dir','dailies')
root=BASE/dest
root.mkdir(exist_ok=True)
W=int(prop('w',704));H=int(prop('h',320));N=int(prop('n',5))
F0=int(prop('first',0));F1=int(prop('last',2303))
mode=prop('mode','both');rebuild=prop('redo','no')=='yes'
frames=[json.loads(u) for u in open(BASE/f'jobs-{tag}.jsonl') if u.strip()]
todo=[f for f in frames if F0<=f['frame']<=F1]
t0=time.time()
completed=0
def run(room):
 global completed
 what='studio' if room else 'film'
 pool=[q for q in todo if q['room']==room and (rebuild or not (root/f"neg{q['frame']:04d}.png").exists())]
 if not pool:return
 head=prop('lead','')
 if head:
    lead={json.loads(u)['frame'] for u in open(BASE/f'jobs-{head}.jsonl') if u.strip()}
    pool.sort(key=lambda q:(int(q['frame'] not in lead),q['frame']))
 clear(W,H,N);sc=S.scene
 sc.render.film_transparent=not room
 sc.render.image_settings.compression=13
 sc.cycles.seed=612
 sc.cycles.use_animated_seed=False
 sc.cycles.adaptive_threshold=.031 if N>25 else .062
 sc.cycles.use_denoising=True
 sc.cycles.max_bounces=4 if N>10 else 2
 sc.render.image_settings.color_depth='8'
 sc.render.image_settings.color_mode='RGB' if room else 'RGBA'
 parts,mats=load(what)
 weather=Weather(parts,mats,room)
 if blur:lookup=shutter.prepare(sc,parts,[x for x in (record or frames) if x['room']==room])
 start=time.time()
 for q in pool:
    f=q['frame']
    step=time.time()
    if (HOME/'logs'/('pause-'+tag)).is_file():
        print('PAUSED after',completed,flush=True)
        sys.exit(0)
    sc.frame_set(f)
    if blur:shutter.focus(sc,q,lookup)
    else:animate(parts,q['poses'])
    weather.set(q['state'])
    for p in parts:
        if p['motion']=='shoal':p['root'].hide_render=q['poses'][p['index']][2][0]<.002
    if not blur:
        c=q['cam'];camera(c['p'],c['a'],c['f'],c['ap'],c['focus'],c['roll'])
    sc.view_settings.exposure=.06 if not room else 0
    temp=root/f"pending-{f:04d}.png";final=root/f"neg{f:04d}.png"
    render(temp);os.replace(temp,final)
    completed+=1
    message=f"{datetime.now().isoformat(timespec='seconds')} {f:04d} {q['name']} {(time.time()-step):.3f}s   {completed}/{len(todo)}   {time.time()-t0:.1f}s"
    print(message,flush=True)
    with open(HOME/'logs'/(tag+'-progress.txt'),'a') as log:print(message,file=log)
 print('Complete',what,len(pool),time.time()-start,flush=True)
if mode in ('both','desk'):run(True)
if mode in ('both','sky'):run(False)
print('COMPLETE',completed,round(time.time()-t0,3),flush=True)
