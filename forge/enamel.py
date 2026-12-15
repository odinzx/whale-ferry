"""Offline reflectance bake. Reduce the paint variations of each family to a
2D chart, respecting the lack of custom shaders in an ordinary USD viewer."""
import numpy as np
import struct, zlib, binascii
from pathlib import Path

def png(path,arr):
    h,w=arr.shape[:2]
    def chunk(id,payload):
        return struct.pack('>I',len(payload))+id+payload+struct.pack('>I',binascii.crc32(id+payload))
    data=(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))
          +chunk(b'sRGB',b'\x00')+chunk(b'IDAT',zlib.compress(b''.join(b'\0'+row.tobytes() for row in arr),8))
          +chunk(b'IEND',b''))
    Path(path).write_bytes(data)

keys='skin gold rim iron tile jade oak walnut silk lime leaf coal horn onyx candle star glaze wick tide flame'.split()
# name, roughness, metal, emission gain, double sided
family=[
 ('Midnight',.345,.17,0,False,'skin'),
 ('TarnishedBrass',.259,.727,0,False,'gold rim'),
 ('GlazedTile',.39,.17,0,False,'tile'),
 ('Iron',.374,.502,0,False,'iron coal'),
 ('Enamel',.198,.26,0,False,'jade onyx'),
 ('Timber',.568,.048,0,False,'oak walnut lime horn'),
 ('Foliage',.583,.061,0,True,'leaf silk'),
 ('Lanterns',.254,.13,.907,False,'glaze wick star candle tide flame'),
 ('Meridian',.31,.239,0,False,'chart'),
 ('Signature',.46,.081,0,False,'letter'),
 ('Slumber',.259,.227,0,False,'stamp'),
 ('Cartouche',.218,.427,0,False,'dial')
]
materials={k:row[0] for row in family for k in row[-1].split()}
textures={'Signature':'Postmark','Meridian':'Nautical','Cartouche':'Seal','Slumber':'Reeds'}
idx={key:i for i,key in enumerate(keys)}
def sat(x):return np.maximum(0.,np.minimum(1.,x))
def encoded(linear):
    d=sat(linear)
    return np.where(d>.0031308,1.055*d**(1./2.4)-.055,d*12.92).astype(np.float32)
def pigments(key,data):
    color=data[:,6:9].copy()
    a=data[:,9:10]
    bounce=data[:,10:13]**2
    brass=key in ('gold','rim')
    if materials[key]=='Lanterns':
        amounts={'star':1.43,'glaze':.988,'wick':.998,'flame':1.01,'candle':1.09,'tide':.858}
        return encoded(color*amounts[key]*(.9+a*.145))
    fac=.32+.68*a
    if brass:fac=.436+.63*a
    if key=='skin':fac=.524+.54*a
    if key=='iron':fac=.382+.64*a
    if key=='walnut':
        p=data[:,14:17]
        # Gentle streaking around the turned skirt.
        f=p[:,1]*32+.861*np.sin(p[:,0]*.638+p[:,2]*.97)
        color*=(.936+.13*np.sin(f)+.075*np.cos(f*2.431)).reshape(-1,1)
    adj={'skin':[1.039,1.075,1.122],'gold':[1.083,1.096,1.071],'rim':[1.094,1.103,1.096],'tile':[1.332,1.35,1.33],'iron':[1.081,1.114,1.143],'oak':[1.147,1.102,1.043]}.get(key,[1.1,1.069,1.059])
    warm=(bounce[:,0:1]+bounce[:,1:2])
    spill=warm*[1.986,.687,.159]+bounce[:,2:3]*[.19,.99,1.094]
    return encoded(color*adj*(fac+spill*(.873 if brass else 1.03))+.024*spill)
def box(d,radius):
    x=d
    for ax in [0,1]:
        x=np.swapaxes(x,0,ax)
        scan=np.cumsum(np.pad(x,((radius+1,radius),(0,0)),mode='edge'),0,dtype=np.float64)
        x=(scan[2*radius+1:]-scan[:-2*radius-1])/(2*radius+1)
        x=np.swapaxes(x,0,ax)
    return x

class Paint:
    def __init__(self,quiet=False):
        self.page=np.zeros((1024,1024,3),np.uint8)
        self.quiet=quiet

    def lay(self,key,d):
        v=d[:,14:17]
        if key=='chart' or key=='letter':
            # The underside reads left-to-right when turned over on X.
            scale=9.314 if key=='chart' else 9.27
            uv=v[:,[0,2]]/[2*scale,2*scale*.679]
            if key=='chart':uv[:,1]*=-1.
            return (uv+.5).astype(np.float32)
        if key in ('dial','stamp'):
            return v[:,0:2].copy()*0+[[0.,0.],[1.,0.],[1.,1.],[0.,1.]]
        # The broad grey and teal range on the whale is close to planar.
        # Use two eigenvectors for the ramp. Follow the remaining component
        # with a multiscale normalized convolution (including sparse regions).
        col=pigments(key,d)
        avg=np.mean(col,axis=0,dtype=np.float64)
        dev=col.astype(np.float64)-avg
        ev,P=np.linalg.eigh(dev.T@dev)
        k=idx[key];u0=k%5*204;v0=k//5*204
        amp=98;lo=53
        values=dev@P
        bottom=values[:,1:].min(0)-.00051
        scale=(values[:,1:].max(0)-bottom+.00051)/(amp-1)
        uv=(values[:,1:]-bottom)/scale+lo
        ix=np.rint(uv).astype(np.int32)
        indices=ix[:,1]*204+ix[:,0]
        counts=np.bincount(indices,minlength=204*204).reshape(204,204).astype(np.float64)
        sums=np.bincount(indices,weights=values[:,0],minlength=204*204).reshape(204,204)
        # Use residuals only where samples support the estimate.
        field=np.zeros_like(sums)
        for r in [34,14,6,2,1,0]:
            C=box(counts,r) if r else counts;S=box(sums,r) if r else sums
            lam=.375/(1+2*r)
            field=(S+lam*field)/(C+lam)
        line=np.stack(np.meshgrid(np.arange(204),np.arange(204)),axis=2).astype(np.float32)
        line=np.clip(line-lo,0,amp-1)*scale+bottom
        ind=np.clip(np.arange(204),lo,lo+amp-1)
        full=np.concatenate([field[ind[:,None],ind[None,:],None],line],2)
        image=np.round(sat(full@P.T+avg)*255)
        self.page[v0:v0+204,u0:u0+204]=image
        mae=np.abs(image[ix[:,1],ix[:,0]]-col*255)
        if not self.quiet:print('  %-8s n=%6d  mean %5.2f   95%% %4.2f'%(key,len(col),np.mean(mae),np.quantile(mae,.95)))
        uv=(uv+[u0+.5,v0+.5])/1024
        uv[:,1]=1-uv[:,1]
        return uv.astype(np.float32)
    def save(self):
        png('Pigments.png',self.page)

