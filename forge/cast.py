"""Make a standalone native USDZ with ordinary PBR materials. No runtime
dependencies, scripts, private paths, remote assets or baked animation images."""
import os,sys,json,time,math,argparse
from pathlib import Path
from collections import defaultdict
import numpy as np
from pxr import Usd,Sdf,UsdSkel,UsdShade,UsdGeom,Gf,Vt
from enamel import family,materials,textures,Paint
p=argparse.ArgumentParser()
p.add_argument('folder',nargs='?',default='forge/stage')
p.add_argument('--target',default='Ticket')
p.add_argument('--quality',type=float,default=1.)
p.add_argument('--verbose',action='store_true')
p.add_argument('--static',action='store_true')
p.add_argument('--influences',default=2,type=int,choices=[2,4])
p.add_argument('--precision',default=7,type=int)
p.add_argument('--dump',action='store_true')
p.add_argument('--ink',default=1.,type=float,help='Light returned by the inlay under the base.')
args=p.parse_args()
os.chdir(args.folder)
ref='Cradle.usdc';start=time.time()
meta=json.loads(Path('rig.json').read_text())
fm=meta['fps'];total=fm*meta['seconds']
jc=len(meta['joints'])
binary=Path('object.bin').read_bytes()
def vec(T,a):return T.FromNumpy(np.ascontiguousarray(a))
def tr(a):
    return vec(Vt.Vec3fArray,a[:,:3]),vec(Vt.QuatfArray,a[:,3:7]),vec(Vt.Vec3hArray,a[:,7:].astype(np.float16))
def transforms(stage,root):
    full=root.GetPath().pathString
    paths=Vt.TokenArray([item['path'] for item in meta['joints']])
    topo=UsdSkel.Topology(paths)
    assert topo.Validate()[0]
    assert list(topo.GetParentIndices())==[part['parent'] for part in meta['joints']]
    # The default arrays carry the first picture even for readers that do not
    # explicitly request an animation time code.
    array=np.frombuffer(binary,dtype=np.float32,count=(total+2)*jc*10).reshape(total+2,jc,10)
    assert np.max(np.abs(array[1,:,:3]-array[-1,:,:3]))<.000001
    assert np.min(np.abs((array[1,:,3:7]*array[-1,:,3:7]).sum(1)))>.99999
    assert (array[:,:,7:]>0).all()
    local=UsdSkel.MakeTransforms(*tr(array[0]))
    glob=UsdSkel.ConcatJointTransforms(topo,local)
    sk=UsdSkel.Skeleton.Define(stage,full+'/Mechanism')
    sk.CreateJointsAttr().Set(paths)
    sk.CreateRestTransformsAttr().Set(local)
    sk.CreateBindTransformsAttr().Set(glob)
    an=UsdSkel.Animation.Define(stage,full+'/NightCrossing')
    an.CreateJointsAttr().Set(paths)
    attr=[an.CreateTranslationsAttr(),an.CreateRotationsAttr(),an.CreateScalesAttr()]
    for key,item in zip(attr,tr(array[1])):key.Set(item)
    for i,rec in enumerate(array[1:]):
        for key,item in zip(attr,tr(rec)):key.Set(item,float(i))
    UsdSkel.BindingAPI.Apply(sk.GetPrim()).CreateAnimationSourceRel().SetTargets([an.GetPath()])
    return sk
T=Sdf.ValueTypeNames
def mat(stage,path,file,rough,metal,em):
    m=UsdShade.Material.Define(stage,path)
    def create(key,kind):
        k=UsdShade.Shader.Define(stage,path+'/'+key)
        k.CreateIdAttr(kind)
        return k
    surf=create('Finish','UsdPreviewSurface')
    surf.CreateInput('roughness',T.Float).Set(rough)
    surf.CreateInput('metallic',T.Float).Set(metal)
    surf.CreateInput('ior',T.Float).Set(1.49)
    m.CreateSurfaceOutput().ConnectToSource(surf.CreateOutput('surface',T.Token))
    reader=create('Coordinates','UsdPrimvarReader_float2')
    reader.CreateInput('varname',T.String).Set('st')
    st=reader.CreateOutput('result',T.Float2)
    color=create('Paint','UsdUVTexture')
    color.CreateInput('file',T.Asset).Set(Sdf.AssetPath(file+'.png'))
    color.CreateInput('sourceColorSpace',T.Token).Set('sRGB')
    color.CreateInput('st',T.Float2).ConnectToSource(st)
    color.CreateInput('wrapS',T.Token).Set('clamp')
    color.CreateInput('wrapT',T.Token).Set('clamp')
    rgb=color.CreateOutput('rgb',T.Float3)
    surf.CreateInput('diffuseColor',T.Color3f).ConnectToSource(rgb)
    if em>0 or (file=='Postmark' and args.ink>0):
        emit=rgb
        if file=='Postmark' and args.ink<1:
            # Give the underside a small skylight even with a dark floor.
            x=create('Inlay','UsdUVTexture')
            x.CreateInput('file',T.Asset).Set(Sdf.AssetPath(file+'.png'))
            x.CreateInput('sourceColorSpace',T.Token).Set('sRGB')
            x.CreateInput('st',T.Float2).ConnectToSource(st)
            x.CreateInput('wrapS',T.Token).Set('clamp')
            x.CreateInput('wrapT',T.Token).Set('clamp')
            x.CreateInput('scale',T.Float4).Set(Gf.Vec4f(args.ink,args.ink,args.ink,1.))
            emit=x.CreateOutput('rgb',T.Float3)
        surf.CreateInput('emissiveColor',T.Color3f).ConnectToSource(emit)
    return m

def simplify(key,d,f):
    if args.quality>=.999 or key in ('chart','letter','dial','stamp'):return d,f
    from economy import economize
    return economize(key,d,f,args.quality)
def process_meshes():
    src=defaultdict(list)
    for b in meta['chunks']:
        k=b['key']
        a=np.frombuffer(binary,dtype=np.float32,count=b['count']*18,offset=b['offset']).reshape(-1,18)
        idx=np.frombuffer(binary,dtype=np.uint32,count=b['indexCount'],offset=b['tris']).reshape(-1,3)
        src[k].append((a,idx))
    groups=defaultdict(list)
    def merge(items):
        indices=[];verts=[];base=0
        for d,f in items:
            indices.append(f+base)
            verts.append(d);base+=len(d)
        return np.concatenate(verts),np.concatenate(indices)
    paint=Paint(not args.verbose)
    for k,items in src.items():
        group=materials[k]
        d,f=merge(items)
        # Eliminate true zero-area triangles from the poles of spheres and cones.
        pts=d[f,:3]
        area=np.linalg.norm(np.cross(pts[:,1]-pts[:,0],pts[:,2]-pts[:,0]),axis=1)
        f=f[area>4.e-15]
        d,f=simplify(k,d,f)
        uv=paint.lay(k,d)
        pts=np.round(d[:,:3],args.precision)
        norm=np.round(d[:,3:6],4)
        assert np.all(np.isfinite(norm))
        assert np.all(np.abs(np.linalg.norm(norm,axis=1)-1)<.001)
        norm/=np.linalg.norm(norm,axis=1)[:,None]
        vertices=np.concatenate((pts,norm,np.round(uv,6),d[:,[13,17]]),axis=1).astype(np.float32)
        groups[group].append((vertices,f))
    paint.save()
    for key,r,m,e,ds,_ in family:
        if not key in groups:continue
        d,f=merge(groups[key])
        yield key,r,m,e,ds,d,f

def generate():
    stage=Usd.Stage.CreateNew(ref)
    UsdGeom.SetStageUpAxis(stage,UsdGeom.Tokens.y)
    UsdGeom.SetStageMetersPerUnit(stage,1.)
    if not args.static:
        stage.SetStartTimeCode(0);stage.SetEndTimeCode(total)
        stage.SetTimeCodesPerSecond(fm);stage.SetFramesPerSecond(fm)
        root=UsdSkel.Root.Define(stage,'/WhaleFerry')
        sk=transforms(stage,root)
    else:
        root=UsdGeom.Xform.Define(stage,'/WhaleFerry')
    stage.SetDefaultPrim(root.GetPrim())
    path=root.GetPath().pathString
    UsdGeom.Scope.Define(stage,path+'/Lacquer')
    n=0;faces=0;extent=[]
    archive=[ref,'Pigments.png']
    for key,r,m,e,ds,d,f in process_meshes():
        if args.verbose:print('  %-18s   %6d verts  %6d faces'%(key,len(d),len(f)))
        if args.dump:np.savez('matrix-'+key+'.npz',d=d,f=f)
        file=textures.get(key,'Pigments')
        style=mat(stage,path+'/Lacquer/'+key,file,r,m,e)
        if not file+'.png' in archive:archive.append(file+'.png')
        geom=UsdGeom.Mesh.Define(stage,path+'/'+key)
        obj=geom.GetPrim()
        geom.CreateSubdivisionSchemeAttr().Set(UsdGeom.Tokens.none)
        geom.CreateDoubleSidedAttr().Set(ds)
        geom.CreateFaceVertexCountsAttr().Set(vec(Vt.IntArray,np.full(len(f),3,np.int32)))
        geom.CreateFaceVertexIndicesAttr().Set(vec(Vt.IntArray,f.astype(np.int32).flatten()))
        geom.CreatePointsAttr().Set(vec(Vt.Vec3fArray,d[:,:3]))
        geom.CreateNormalsAttr().Set(vec(Vt.Vec3fArray,d[:,3:6]))
        geom.SetNormalsInterpolation(UsdGeom.Tokens.vertex)
        ext=np.stack([d[:,:3].min(0),d[:,:3].max(0)])
        geom.CreateExtentAttr().Set(vec(Vt.Vec3fArray,ext));extent.append(ext)
        UsdGeom.PrimvarsAPI(obj).CreatePrimvar('st',T.TexCoord2fArray,UsdGeom.Tokens.vertex).Set(vec(Vt.Vec2fArray,d[:,6:8]))
        UsdShade.MaterialBindingAPI.Apply(obj).Bind(style)
        if not args.static:
            rel=UsdSkel.BindingAPI.Apply(obj)
            rel.CreateSkeletonRel().SetTargets([sk.GetPath()])
            rel.CreateGeomBindTransformAttr().Set(Gf.Matrix4d(1))
            num=args.influences
            ids=np.zeros((len(d),num),np.int32)
            w=np.zeros((len(d),num),np.float32)
            encoded=d[:,9].astype(np.int32)
            ids[:,0]=encoded%256;ids[:,1]=encoded//256
            w[:,1]=np.round(d[:,8]*2048.)/2048.
            w[:,0]=1.-w[:,1]
            ids[w==0.]=0
            assert ids.max()<jc and w.min()>=0 and np.all(w[:,0]>=.5)
            rel.CreateJointIndicesPrimvar(False,num).Set(vec(Vt.IntArray,ids.flatten()))
            rel.CreateJointWeightsPrimvar(False,num).Set(vec(Vt.FloatArray,w.flatten()))
        n+=len(d);faces+=len(f)
    ext=np.concatenate(extent)
    lo=ext.min(0);hi=ext.max(0)
    if not args.static:
        root.CreateExtentAttr().Set(Vt.Vec3fArray([Gf.Vec3f(*map(float,lo-[.013,0,.009])),Gf.Vec3f(*map(float,hi+[.013,.009,.009]))]))
    print('Rest extent (mm)',np.round(lo*1000,2),np.round(hi*1000,2))
    print('Total',n,'verts',faces,'triangles',jc,'joints')
    stage.GetRootLayer().Save()
    return archive

files=generate()
pkg=args.target+'.usdz'
with Sdf.ZipFileWriter.CreateNew(pkg) as output:
    for path in files:output.AddFile(path,path)
print('Packed',pkg,round(Path(pkg).stat().st_size/2**20,3),'MiB',round(time.time()-start,3),'sec')

