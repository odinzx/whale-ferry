"""An optional reduced mesh for compact players. Run simplification per
paint, weighting normals, palette and occlusion to preserve gilded detail."""
from pathlib import Path
import os
import ctypes as C
from ctypes import c_size_t as N,c_void_p as P,c_float as F,c_uint as U
import numpy as np
lib=C.CDLL(os.getenv('MESHOPT','/Applications/Blender.app/Contents/Resources/lib/libmeshoptimizer.dylib'))
def sig(key,args,ret):
    func=getattr(lib,'meshopt_'+key)
    func.argtypes=args
    func.restype=ret
    return func
reduce=sig('simplifyWithAttributes',[P,P,N,P,N,N,P,N,P,N,P,N,F,U,C.POINTER(F)],N)
remap=sig('generateVertexRemap',[P,P,N,P,N,N],N)
reorder=sig('optimizeVertexCache',[P,P,N,N],None)
fetch=sig('optimizeVertexFetch',[P,P,N,P,N,N],N)
def data(a):
    assert a.flags['C_CONTIGUOUS']
    return a.ctypes.data
def compact(d,f):
    # Weld equivalent render vertices without smoothing the crease at a rim.
    key=np.empty((len(d),15),np.int32)
    key[:,:3]=np.rint(d[:,:3]*2.e6)
    key[:,3:6]=np.rint(d[:,3:6]*2048)
    key[:,6:13]=np.rint(d[:,6:13]*114)
    key[:,13]=np.rint(d[:,13]*2048.)
    key[:,14]=d[:,17]
    change=np.empty(len(d),np.uint32)
    size=remap(data(change),data(f),f.size,data(key),len(key),key.strides[0])
    useful=np.flatnonzero(change<size)
    dense=np.empty((size,d.shape[1]),np.float32)
    dense[change[useful]]=d[useful]
    return dense,change[f]
def economize(key,d,f,quality):
    d,f=compact(d,f)
    # Keep all the onyx pupils, conducting pins, reeds and roof ridges.
    size={'skin':.831,'gold':.904,'rim':.87,'jade':.873,'walnut':1.26,
          'horn':1.33,'iron':1.079,'tide':1.211,'glaze':1.23,'flame':1.16,'onyx':1.327,
          'leaf':1.375,'tile':1.22,'silk':1.464,'candle':2.,'star':2.}.get(key,1.085)
    proportion=min(1.,max(.18,quality*size))
    faces=np.empty(f.shape,dtype=np.uint32)
    accu=F()
    extent=np.ptp(d[:,:3],axis=0).max()
    normal=.082 if key=='skin' else .036
    # Color and brightness are also in the edge-collapse energy.
    weights=np.asarray([normal]*3+[.139]*3+[.016,.023,.021,.024],np.float32)
    attr=d[:,3:13].copy()
    error=min(.025,.00023/extent)
    if proportion < .99:
        n=reduce(data(faces),data(f),f.size,data(d),len(d),d.strides[0],data(attr),attr.strides[0],
                 data(weights),len(weights),None,round(len(f)*proportion)*3,error,0,C.byref(accu))
        assert n and n%3==0
        faces=faces[:n//3]
    else:faces=f.copy()
    reorder(data(faces),data(faces),faces.size,len(d))
    out=np.empty_like(d)
    n=fetch(data(out),data(faces),faces.size,data(d),len(d),d.strides[0])
    assert 0<n<=len(d) and faces.max()<n
    if os.getenv('MESHBENCH'):
        print('Mesh %-8s   %d -> %d,  %.4f mm'%(key,len(f),len(faces),accu.value*extent*1000))
    return out[:n],faces

