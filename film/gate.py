"""Scan a print for missing samples, jolts, transient flashes and frozen frames.
An outlier is a request for a person to look, never a substitute for projection."""
import sys, os, glob, json, subprocess, hashlib, time
from pathlib import Path
from itertools import pairwise
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import argparse
def call(*args):
    return subprocess.check_output(list(map(str,args)))
def info(p):
    return json.loads(call("ffprobe","-v","error","-show_streams","-show_format","-of","json",p))
def frames(p,scale=512):
    meta=info(p)
    v=meta["streams"][0]
    w,h=v["width"],v["height"]
    nw=scale; nh=round(h*(nw/w))
    if nh>scale:nw=round(w*(scale/h));nh=scale
    proc=subprocess.Popen(["ffmpeg","-v","error","-xerror","-threads","4","-i",str(p),"-map","0:v:0","-an","-filter_threads","2","-vf",f"scale={nw}:{nh}:flags=area:in_range=auto:out_range=pc,format=rgb24","-fps_mode","passthrough","-f","rawvideo","-"],stdout=subprocess.PIPE)
    count=0
    try:
        while True:
            b=proc.stdout.read(nw*nh*3)
            if not b:break
            frame=np.frombuffer(b,np.uint8).reshape(nh,nw,3)
            yield count,frame
            count+=1
    finally:
        proc.stdout.close()
        c=proc.wait()
    assert c==0, ("decoder",c)
    assert int(v['nb_frames'])==count,(v['nb_frames'],count,p)

def packets(p):
    pkt=json.loads(call('ffprobe','-v','error','-select_streams','v','-show_packets','-show_entries','packet=pts_time,dts_time,duration_time,flags','-of','json',p))['packets']
    ts=np.asarray([float(b['dts_time']) for b in pkt])
    ps=np.asarray(sorted([float(b['pts_time']) for b in pkt]))
    assert np.max(abs(np.diff(ps)-1/24))<.00015,'PTS'
    assert np.min(np.diff(ts))>.0,'DTS'
    assert abs(ps[0])<=.001,ps[0]
    return {'firstPTS':ps[0],'lastPTS':ps[-1],'long':len(ps)/24,'samples':len(ps),'keyframes':[round(float(b['pts_time'])*24) for b in pkt if 'K' in b['flags']]}
def luma(v):
    return (v[:,:,0]*.2126+v[:,:,1]*.7152+v[:,:,2]*.0722).astype(np.float32)
def blocks(frame):
    h,w=frame.shape
    m,n=h//8,w//12
    return frame[:m*8,:n*12].reshape(8,m,12,n).mean(axis=(1,3))
def inspect(p,root,offset=0,expected=None,per=12,cols=4,scale=512,stamp=True,cuts=None):
    meta=info(p);v=meta['streams'][0];data=packets(p)
    n=int(v['nb_frames']);color=[v.get(k) for k in ('color_space','color_transfer','color_primaries','color_range')]
    cuts=cuts or [0,n]
    if expected is not None:
        assert n==expected
        assert color==['bt709','iec61966-2-1','bt709','tv'],color
        assert [v['width'],v['height']]==[2048,928]
    prior=prior2=None;rows=[];snapshots=[]
    if n<=240:seq={round((n-1)*k/(per-1)) for k in range(per)}
    else:seq={round((n-1)*k/(per*3-1)) for k in range(per*3)}
    slices=[];prev=None
    for i,img in frames(p,scale):
        if i in seq:snapshots.append((i,img.copy()))
        curr=luma(img)
        delta=np.abs(curr-prior) if prior is not None else np.zeros_like(curr)
        t=blocks(curr)
        dev=0
        if prior2 is not None:
            dev=float(np.abs((t+prior2)*.5-prev).max())
        rows.append([curr.mean(),curr.std(),curr.min(),curr.max(),delta.mean(),delta.std(),(delta>12).mean(),(delta>48).mean(),dev])
        prior=curr;prior2=prev;prev=t
        slices.append(np.asarray(np.round(img.mean(axis=1)),np.uint8))
    m=np.asarray(rows);mu=m[:,0];d=m[:,4]
    flags=[];worst=[]
    for first,last in pairwise(cuts):
        local=d[first+1:last]
        for i in range(first+1,last):
            left=max(i-6,first+1);right=min(i+7,last);
            base=np.median(d[left:right])
            dip=d[i]/max(.0001,base)
            flash=np.abs(mu[i]-mu[i-1])
            if i+1<last and i>first:
                flick=m[i+1,8]
                globalpop=abs(mu[i]-.5*(mu[i-1]+mu[i+1]))
            else:flick=0;globalpop=0
            jolt=d[i]/max(.42,base)
            worst.append((round(float(jolt),3),i+offset))
            if (jolt>2.38 and d[i]>1.15) or (dip<.177 and base>.067 and d[i]<.075) or (flick>25 and globalpop>2.64) or flash>18.0:
                flags.append([i+offset,round(float(d[i]),3),round(float(base),3),round(float(globalpop),3),round(float(flick),3)])
    data.update(file=p.name,offset=offset,count=n,color=color,
        luma=np.round([np.min(mu),np.median(mu),np.max(mu)],2).tolist(),deltas=np.round(np.quantile(d[1:],[0,.5,.95,1]),3).tolist(),
        flags=flags,relative=sorted(worst,reverse=True)[:4],black=[int(x)+offset for x in np.where((mu<3.3)&(m[:,3]<50))[0]])
    out=root/p.stem
    root.mkdir(exist_ok=True,parents=True)
    Path(str(out)+'.json').write_text(json.dumps(data,indent=2,ensure_ascii=False))
    np.savetxt(str(out)+'.csv',m,fmt='%.5f',delimiter=',',header='mean,dev,min,max,mad,diff_std,over_12,over_48,block_flash')
    strip=Image.fromarray(np.stack(slices,axis=1))
    strip.save(str(out)+'-time.png')
    nw,nh=snapshots[0][1].shape[1],snapshots[0][1].shape[0]
    target=356 if nw>=nh else 189
    u=target;v=round(target*nh/nw)
    gap=3
    contact=Image.new('RGB',(cols*(u+gap)-gap,((len(snapshots)+cols-1)//cols)*(v+gap)-gap),'#382c24')
    for k,(i,arr) in enumerate(snapshots):
        segment=Image.fromarray(arr).resize((u,v),Image.Resampling.LANCZOS)
        if stamp:
            dr=ImageDraw.Draw(segment)
            dr.rectangle((2,2,34,14),fill='#101724');dr.text((5,2),str(i+offset).zfill(4),fill='#f8dead')
        contact.paste(segment,((k%cols)*(u+gap),(k//cols)*(v+gap)))
    contact.save(str(out)+'.jpg',quality=93,subsampling=0)
    print('%22s'%p.name,'%4d'%n,'Y',data['luma'],'MAD',data['deltas'],'flags',len(flags),flags[:3],flush=True)
    return data
def segments():
    code="import {cuts,slug} from './film/director.mjs';console.log(JSON.stringify({cuts:cuts.map(c=>c*24),slug}))"
    obj=json.loads(call('node','--input-type=module','-e',code))
    return obj['cuts'],obj['slug']
def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('files',nargs='*')
    ap.add_argument('--root',default='proof/gate')
    ap.add_argument('--force',action='store_true')
    ap.add_argument('--feature',action='store_true')
    ap.add_argument('--scale',type=int,default=512)
    ap.add_argument('--only',type=int,nargs='*')
    args=ap.parse_args();root=Path(args.root);cuts,slug=segments()
    if args.files:
        for name in args.files:
            p=Path(name);check=cuts if args.feature else None
            inspect(p,root,0,2304 if check else None,scale=args.scale,cuts=check)
    else:
        for i,shot in enumerate(slug):
            if args.only and i+1 not in args.only:continue
            p=Path('film')/os.environ.get('EDIT','reel')/f'{i+1:02}-{shot}.mp4'
            marker=root/(p.stem+'.json')
            if not p.is_file():continue
            if marker.exists() and not args.force and marker.stat().st_mtime>p.stat().st_mtime:continue
            inspect(p,root,cuts[i],cuts[i+1]-cuts[i],scale=args.scale)
if __name__=='__main__':main()
