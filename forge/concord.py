"""Create a single reusable piece of stock. Locate only the two runs of
stud vertices and six tongue quaternions from each discrete time sample,
using our exporter's actual arrays. Nothing depends on a fixed file offset.
This step never reads a third-party USD file or contains a general parser.
The browser can only form copies of the sculpture from this print run.
"""
import os,json,struct,sys,zlib
from pathlib import Path
import numpy as np
root=Path(sys.argv[1] if len(sys.argv)>1 else 'forge/stock')
stock=Path(sys.argv[2] if len(sys.argv)>2 else 'forge/negative.bin')
meta=json.loads((root/'rig.json').read_text())
metal=(root/'Cradle.usdc').read_bytes()
layouts=[]
def span(bytes_,start=0):
    base=metal.find(bytes_,start)
    assert base>=0 and base%4==0 and metal.find(bytes_,base+1)==-1
    return base
offsets=set()
def cover(index,length):
    assert index>=0 and index+length<=len(metal)
    for k in range(index,index+length,4):
        assert k not in offsets
        offsets.add(k)
for c in meta['chunks']:
    if 'slides' not in c:continue
    info=c['slides']
    first,n=info
    assert first+96*n==c['count']
    p=np.fromfile(root/'object.bin',np.float32,count=c['count']*18,offset=c['offset']).reshape(-1,18)
    assert np.all(p[first:,17]%256==c['node'])
    a=np.round(p[first:,:3],7).copy()
    j=span(a.tobytes())
    cover(j,a.nbytes)
    v=a.reshape(16,6,n,3)/meta['scale']
    assert abs(v.mean(2)[:,:,0]-(.19+.839*(np.arange(6)-2.5))).max()<.008
    t=np.arange(16)*np.pi/8
    x=(v[:,:,:,1]-2.768)*np.cos(t[:,None,None])-(v[:,:,:,2]+3.58)*np.sin(t[:,None,None])
    assert x.max()<.813 and x.min()>.641
    layouts.append([j,n])
assert len(layouts)==2
nc=len(meta['joints'])
r=np.fromfile(root/'object.bin',np.float32,count=722*nc*10).reshape(722,nc,10)[1:]
ind=[i for i,o in enumerate(meta['joints']) if o['leaf'].startswith('reed ')]
assert ind==list(range(ind[0],ind[0]+6))
assert [meta['joints'][i]['leaf'] for i in ind]==['reed '+str(i) for i in range(6)]
# Quatf arrays are stored x,y,z,w. Read back the *whole* sample, then
# address just the six reeds, which rotate around the cylinder axis.
rows=[]
last=0
for i,q in enumerate(r):
    seq=q[:,3:7].copy()
    a=metal.find(seq.tobytes(),last)
    assert a>=0 and a%4==0
    if i==0:assert span(seq.tobytes())==a
    idx=a+ind[0]*16
    cover(idx,6*16)
    assert np.max(abs(seq[ind,1:3]))<1.e-7 and np.min(seq[ind,3])>.999
    rows.append(idx);last=a+seq.nbytes
assert len(rows)==721
# Store the immutable structure and paint once. The last plate, personalised
# walnut, is printed in the browser; it is deliberately not in this file.
frames=zlib.compress(metal,9)
body=[frames]
info=dict(edition=1,length=len(metal),compressed=len(frames),scale=meta['scale'],pins=layouts,reeds=rows,tiles=[])
for tile in ['Pigments','Nautical','Reeds','Seal']:
    data=(root/(tile+'.png')).read_bytes()
    info['tiles'].append([tile+'.png',len(data)])
    body.append(data)
index=json.dumps(info,separators=(',',':')).encode('utf8')
data=b'W063'+struct.pack('<I',len(index))+index+b''.join(body)
stock.write_bytes(data)
print('Made',stock,len(data),'bytes;',len(rows),'poses.',len(offsets),'addressed floats.',layouts)

