"""Independently read the score back from a finished music box with USD.
The shape of the brass, the joint at each time and the expected score all
have to agree. No access to the writer's address list or source mesh."""
from pathlib import Path
import json,sys,math,zipfile,hashlib
import numpy as np
from pxr import Usd,UsdGeom,UsdSkel
tau=math.tau
def pinmask(file):
    stage=Usd.Stage.Open(file)
    path=stage.GetDefaultPrim().GetPath().pathString
    skeleton=UsdSkel.Skeleton.Get(stage,path+'/Mechanism')
    names=[str(k).split('/')[-1] for k in skeleton.GetJointsAttr().Get()]
    idx=next(i for i,k in enumerate(names) if k.startswith('pinned_barrel_'))
    basis=np.array(skeleton.GetBindTransformsAttr().Get()[idx])
    metal=UsdGeom.Mesh.Get(stage,path+'/TarnishedBrass')
    points=np.array(metal.GetPointsAttr().Get())
    joint=np.array(UsdSkel.BindingAPI(metal.GetPrim()).GetJointIndicesPrimvar().Get()).reshape(len(points),-1)
    points=points[joint[:,0]==idx]
    local=np.hstack([points,np.ones((len(points),1))])@np.linalg.inv(basis)
    x,y,z=local[:,:3].T/.012
    raised=(np.hypot(y,z)>.715)&(np.abs(x)<2.36)
    theta=np.arctan2(-z[raised],y[raised])
    beats=np.round(theta*16/tau).astype(int)%16
    bars=np.round(x[raised]/.839+2.5).astype(int)
    count=np.zeros((16,6),int)
    for b,k in zip(beats,bars):count[b,k]+=1
    assert np.all((count==70)|(count==0)),count
    mask=np.sum((count>0)*(2**np.arange(6)),axis=1)
    clip=UsdSkel.Animation.Get(stage,path+'/NightCrossing')
    times=clip.GetRotationsAttr().GetTimeSamples()
    assert times==list(range(721))
    j=[next(i for i,n in enumerate(names) if n.startswith('reed_'+str(k)+'_')) for k in range(6)]
    coords=np.array([np.array(clip.GetRotationsAttr().Get(t))[j] for t in times])
    assert coords.shape==(721,6,4)
    assert np.max(np.abs(coords[:,:,1:3]))<1.e-7
    # The comb oscillates independently. At the transition between pins,
    # reverse its observed quaternion to recover a signed bend in radians.
    bend=-2*np.arctan2(coords[:,:,0],coords[:,:,3])
    assert np.max(abs(bend[360:]-bend[:361]))<1.e-6
    positions=np.arange(721)/360*tau
    expected=np.zeros_like(bend,dtype=float)
    for b in range(16):
        a=(positions-b*tau/16+math.pi)%tau-math.pi
        t=np.maximum(0,a-.019)*12/tau
        force=np.clip((.812*np.cos(a)-.762)/(1.104+.77*np.sin(a)),0,.061)
        wave=.044*np.cos(t*41.47)*np.exp(-12.193*t)
        struck=np.where((a<-.36)|(a>.348),0,np.where(a<.019,force,wave))
        for k in range(6):
            if count[b,k]:expected[:,k]+=struck
    err=np.max(abs(expected-bend))
    assert err<1.e-6,(err,mask)
    with zipfile.ZipFile(file) as archive:
        personal=archive.read('Postmark.png')
        assert personal[:8]==b'\x89PNG\r\n\x1a\n'
    print(file,len(times),'samples',sum(mask>0),'beats',int(count.sum()/70),'pins',round(err,10),'rad',hashlib.sha256(personal).hexdigest()[:12])
    return mask.tolist()
for n in sys.argv[1:]:
    p=Path(n)
    score=pinmask(str(p.resolve()))
    expected=json.loads(p.with_suffix('.json').read_bytes()) if p.with_suffix('.json').exists() else [1,0,0,4,0,2,0,0,8,0,0,32,0,0,16,0]
    assert score==expected,(score,expected)

