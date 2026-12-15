"""Half-frame shutter. Interpolate evaluated local transforms across exposures, never across a cut."""
import bpy, json, sys, os, math, time
import numpy as np
from mathutils import Euler, Quaternion, Vector
from pathlib import Path
import studio as S

def key(obj, prop, f, values):
    data=np.array(values,dtype=np.float32)
    if data.ndim==1:data=data.reshape(-1,1)
    if np.max(np.abs(data-data[0]))<1.e-8:
        setattr(obj,prop,data[0] if data.shape[1]>1 else float(data[0,0]))
        return
    obj.keyframe_insert(data_path=prop,frame=f[0])
    db=obj.id_data
    path=obj.path_from_id(prop)
    ad=db.animation_data
    curves=ad.action.layers[0].strips[0].channelbag(ad.action_slot).fcurves
    for j in range(data.shape[1]):
        curve=curves.find(path,index=j)
        keys=curve.keyframe_points
        keys.add(len(f)-1)
        keys.foreach_set('co',np.column_stack((f,data[:,j])).astype(np.float32).ravel())
        interp=bpy.types.Keyframe.bl_rna.properties['interpolation'].enum_items['LINEAR'].value
        keys.foreach_set('interpolation',np.full(len(f),interp,np.int32))
        curve.update()

def quats(seq):
    last=None
    for a in seq:
        q=Euler(a,'ZYX').to_quaternion()
        if last and last.dot(q)<0:q.negate()
        last=q
        yield tuple(q)

def prepare(sc,parts,frames):
    start=time.time()
    seq=sorted(frames,key=lambda q:q['frame'])
    f=[q['frame'] for q in seq]
    for p in parts:
        if p['parent']<0:continue
        i=p['index']
        block=[q['poses'][i] for q in seq]
        root=p['root'];root.rotation_mode='QUATERNION'
        key(root,'location',f,[x[0] for x in block])
        key(root,'rotation_quaternion',f,list(quats(x[1] for x in block)))
        key(root,'scale',f,[x[2] for x in block])
        for j,k in p['keys']:
            key(k,'value',f,[x[3][j] for x in block])
    c=sc.camera
    c.rotation_mode='QUATERNION'
    loc=[];lens=[];rot=[];prev=None
    for frame in seq:
        cam=frame['cam'];p=S.xyz(cam['p'])
        q=(S.xyz(cam['a'])-p).to_track_quat('-Z','Y') @ Quaternion((0,0,1),cam['roll'])
        if prev and prev.dot(q)<0:q.negate()
        prev=q;loc.append(tuple(p));lens.append(cam['f']);rot.append(tuple(q))
    key(c,'location',f,loc);key(c,'rotation_quaternion',f,rot);key(c.data,'lens',f,lens)
    c.data.dof.use_dof=True;c.data.dof.aperture_blades=7
    sc.render.use_motion_blur=True
    sc.render.motion_blur_shutter=.48
    bpy.context.view_layer.update()
    print('Animated',len(parts),'groups for',len(f),'frames in',round(time.time()-start,3),flush=True)
    return {x['frame']:x['id'] for x in seq}

def focus(sc,q,lookup):
    data=sc.camera.data;f=q['frame'];p=q['cam']
    # Cut-boundary exposure is deliberately much shorter.
    edge=lookup.get(f-1)!=q['id'] or lookup.get(f+1)!=q['id']
    sc.render.motion_blur_shutter=.00015 if edge else .457
    data.dof.aperture_fstop=p['ap']
    data.dof.focus_distance=(S.xyz(p['p'])-S.xyz(p['focus'])).length
    assert (S.xyz(p['p'])-sc.camera.location).length<.0001, (p['p'],sc.camera.location)
