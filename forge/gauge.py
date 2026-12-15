"""Interrogate the finished USD object, not just the generation graph."""
from pxr import Usd,UsdSkel,UsdGeom,UsdShade,Gf,Sdf
import numpy as np
import sys,os,zipfile,json,time,argparse
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument('file')
p.add_argument('--fast',action='store_true')
p.add_argument('--report',default='')
args=p.parse_args()
u=Usd.Stage.Open(args.file)
root=UsdSkel.Root(u.GetDefaultPrim())
cache=UsdSkel.Cache();cache.Populate(root,Usd.PrimDefaultPredicate)
P=str(root.GetPath())
skeleton=UsdSkel.Skeleton.Get(u,P+'/Mechanism')
query=cache.GetSkelQuery(skeleton)
batch=[prim for prim in u.Traverse() if prim.IsA(UsdGeom.Mesh)]
def paths():return [str(q) for q in query.GetJointOrder()]
names=paths()
def number(start):
    return next(i for i,path in enumerate(names) if path.split('/')[-1].startswith(start))
total=round(u.GetEndTimeCode())
assert total/u.GetTimeCodesPerSecond()==24 and u.GetStartTimeCode()==0.
assert UsdGeom.GetStageMetersPerUnit(u)==1. and UsdGeom.GetStageUpAxis(u)=='Y'
checks={'materials':len(batch),'frames':total,'joints':len(names),'pieces':[]}
with zipfile.ZipFile(args.file) as z:
    assert z.testzip() is None
    for i,o in enumerate(z.infolist()):
        assert o.compress_type==0 and '/' not in o.filename and (i>0 or o.filename.endswith('.usdc'))
        assert (o.header_offset+30+len(o.filename.encode())+len(o.extra))%64==0

A=query.ComputeSkinningTransforms(0)
Z=query.ComputeSkinningTransforms(total)
delta=np.max(abs(np.array(A)-np.array(Z)))
assert delta<.000005
checks['loopError']=float(delta)
step=5 if args.fast else 1
tx=np.stack([np.array(query.ComputeSkinningTransforms(f),np.float32) for f in range(0,total+1,step)])
assert np.isfinite(tx).all()
assert np.linalg.det(tx[:,:,:3,:3]).min()>0
bbox=np.array(root.GetExtentAttr().Get())*1000
lo=np.array([100,100,100]);hi=-lo
moved=0;tri=0;edges=[]
def check_mesh(prim):
    global lo,hi,moved,tri
    bind=UsdSkel.BindingAPI(prim)
    n=prim.GetName()
    obj=UsdGeom.Mesh(prim)
    pts=np.array(obj.GetPointsAttr().Get())
    faces=np.array(obj.GetFaceVertexIndicesAttr().Get())
    assert min(faces)>=0 and max(faces)<len(pts) and np.isfinite(pts).all()
    assert len(pts)==len(obj.GetNormalsAttr().Get())
    assert np.all(np.array(obj.GetFaceVertexCountsAttr().Get())==3)
    uv=np.array(UsdGeom.PrimvarsAPI(prim).GetPrimvar('st').Get())
    assert len(uv)==len(pts) and uv.min()>=-.0001 and uv.max()<=1.0001
    j=np.array(bind.GetJointIndicesPrimvar().Get()).reshape(len(pts),-1)
    w=np.array(bind.GetJointWeightsPrimvar().Get()).reshape(len(pts),-1)
    assert np.all(abs(w.sum(1)-1)<.000001)
    assert np.min(j)>=0 and np.max(j)<len(names) and np.min(w)>=0
    q=cache.GetSkinningQuery(prim)
    assert q
    sample=obj.GetPointsAttr().Get()
    assert q.ComputeSkinnedPoints(A,sample,0.)
    initial=np.array(sample)
    peak=0
    for f in range(0,total,137 if args.fast else 30):
        sample=obj.GetPointsAttr().Get()
        assert q.ComputeSkinnedPoints(query.ComputeSkinningTransforms(f),sample,f)
        qx=np.array(sample)*1000
        lo=np.minimum(lo,qx.min(0));hi=np.maximum(hi,qx.max(0))
        peak=max(peak,float(np.max(abs(qx-initial*1000))))
    moved=max(moved,peak)
    tri+=len(faces)//3
    checks['pieces'].append([n,len(pts),len(faces)//3,round(peak,3)])
    if n=='Midnight':return pts,j,w
for prim in batch:
    out=check_mesh(prim)
    if out is not None:body=out
checks['triangles']=tri;checks['motion']=moved;checks['min']=lo.tolist();checks['max']=hi.tolist()
print('Motion envelope mm',np.round(lo,2),np.round(hi,2))
# Test the vertical gap above the winding drum. Use all the skinned triangles'
# vertices and a conservative cap on every toothed and pinned part.
pts,j,w=body
def region(mask):
    points=np.ones((mask.sum(),4),np.float32);points[:,:3]=pts[mask]
    indices=j[mask];weights=w[mask]
    def at(t):
        r=tx[t,:, :, :3]
        ans=np.einsum('ij,ijk->ik',points,r[indices[:,0]])*weights[:,0:1]
        for i in range(1,w.shape[1]):ans+=np.einsum('ij,ijk->ik',points,r[indices[:,i]])*weights[:,i:i+1]
        return ans/.012
    return at
large=region((j[:,0]>=number('flipper_1_'))&(j[:,0]<number('tram_0_')))
small=region(j[:,0]>=number('yearling_'))
rear=[100,0];front=[100,0];fluke=[100,0];lateral=[100,0]
for t in range(len(tx)):
    fin=large(t)
    x,y,z=fin.T
    # The sweeping envelope includes every stud, reed and screw head.
    zone=(x>=-3.9)&(x<=4.3)&(z<=-2.722)&(z>=-5.12)
    if zone.any():
        h=np.min(y[zone])-3.716
        if h<rear[0]:rear=[h,t*step]
    h=min(y[z>0])-2.297
    if h<front[0]:front=[h,t*step]
    pup=small(t)
    h=np.min(pup[:,1])-1.879
    if h<fluke[0]:fluke=[h,t*step]
    dif=np.min(pup[:,0])-np.max(x)
    if dif<lateral[0]:lateral=[dif,t*step]
for name,item in [('drum',rear),('cog',front),('calf',fluke),('between',lateral)]:
    gap=float(item[0])*12
    print('%s: %.3f mm at %d'%(name,gap,item[1]))
    checks[name]={'gap':gap,'frame':item[1]}
if args.report:Path(args.report).write_text(json.dumps(checks,indent=1))
assert rear[0]>.067 and front[0]>.13 and fluke[0]>.19 and lateral[0]>.025
assert np.min(lo-bbox[0])>-.01 and np.min(bbox[1]-hi)>-.01
assert moved>10 and lo[1]>=-.001
print('PASS',tri,'triangles,',len(names),'joints,',len(batch),'meshes')

