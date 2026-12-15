import bpy, math, json, os, sys, time
from pathlib import Path
from mathutils import Vector, Matrix, Euler, Quaternion
import numpy as np
from math import pi, sin, cos
from functools import lru_cache
BASE=Path(__file__).resolve().parent
HOME=BASE.parent
sys.path.insert(0,str(BASE))
def prop(key,default):
    k='--'+key
    return sys.argv[sys.argv.index(k)+1] if k in sys.argv else default
def xyz(p): return Vector((p[0],-p[2],p[1]))
def node(tree,kind,**args):
    v=tree.nodes.new(kind)
    for prop,v0 in args.items(): setattr(v,prop,v0)
    return v
def connect(tree,a,b): tree.links.new(a,b)
def hexcol(col):
    if isinstance(col,(tuple,list)): return tuple(col)
    return tuple(((col>>s&255)/255)**2.2 for s in (16,8,0))
def point(obj,at): obj.rotation_euler=(at-obj.location).to_track_quat('-Z','Y').to_euler()
def add(name,data=None,parent=None):
    o=bpy.data.objects.new(name,data)
    scene.collection.objects.link(o)
    if parent: o.parent=parent
    return o
def clear(w,h,samples):
    global scene,cam
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.render.engine='CYCLES'
    prefs=bpy.context.preferences.addons['cycles'].preferences
    try:
        prefs.compute_device_type='METAL';prefs.refresh_devices()
        for d in prefs.devices: d.use=d.type=='METAL'
        scene.cycles.device='GPU'
        print([(d.name,d.use) for d in prefs.devices])
    except Exception as e: print('CPU',e)
    scene.render.resolution_x=w;scene.render.resolution_y=h
    scene.render.resolution_percentage=100
    scene.render.use_persistent_data=True
    scene.render.image_settings.file_format='PNG'
    scene.render.image_settings.color_mode='RGBA';scene.render.image_settings.color_depth='8'
    scene.render.fps=24
    scene.render.film_transparent=True
    scene.render.use_motion_blur=False
    scene.cycles.samples=samples;scene.cycles.max_bounces=4
    scene.cycles.diffuse_bounces=2;scene.cycles.glossy_bounces=3
    scene.cycles.transmission_bounces=2;scene.cycles.transparent_max_bounces=4
    scene.cycles.use_denoising=True;scene.cycles.use_adaptive_sampling=True
    scene.cycles.adaptive_threshold=.032;scene.cycles.sample_clamp_indirect=8
    scene.view_settings.view_transform='AgX'
    try:scene.view_settings.look='AgX - Medium High Contrast'
    except:pass
    scene.view_settings.exposure=0
    world=bpy.data.worlds.new('deep field');scene.world=world
    world.use_nodes=True
    bg=world.node_tree.nodes.get('Background')
    bg.inputs['Color'].default_value=(.093,.169,.218,1)
    bg.inputs['Strength'].default_value=.48
    cam=add('Voigt',bpy.data.cameras.new('Apochromat'))
    scene.camera=cam;cam.data.sensor_width=36;cam.data.clip_end=500
    return scene
def material(key,d,roughen=True):
    m=bpy.data.materials.new(key);m.use_nodes=True;tree=m.node_tree
    bs=tree.nodes.get('Principled BSDF')
    a=node(tree,'ShaderNodeVertexColor',layer_name='Color')
    connect(tree,a.outputs['Color'],bs.inputs['Base Color'])
    bs.inputs['Roughness'].default_value=d.get('rough',.5)
    bs.inputs['Metallic'].default_value=d.get('metal',0)
    if 'em' in d:
        connect(tree,a.outputs['Color'],bs.inputs['Emission Color'])
        bs.inputs['Emission Strength'].default_value=d['em']
    if d.get('map'):
        image=node(tree,'ShaderNodeTexImage')
        image.image=bpy.data.images.load(str(HOME/'art'/(d['map']+'.png')),check_existing=True)
        image.name='printed plate'
        connect(tree,image.outputs['Color'],bs.inputs['Base Color'])
    if key=='crystal':
        # A polished, thin shell. Keep transmission colorless and let specular glints define the contour.
        out=tree.nodes['Material Output']
        clear=node(tree,'ShaderNodeBsdfTransparent')
        fres=node(tree,'ShaderNodeFresnel');fres.inputs['IOR'].default_value=1.267
        bs.inputs['Metallic'].default_value=.998
        mix=node(tree,'ShaderNodeMixShader')
        connect(tree,fres.outputs[0],mix.inputs[0])
        connect(tree,clear.outputs[0],mix.inputs[1]);connect(tree,bs.outputs[0],mix.inputs[2])
        connect(tree,mix.outputs[0],out.inputs['Surface'])
    if key=='walnut':
        scale=node(tree,'ShaderNodeVectorMath',operation='MULTIPLY')
        scale.inputs[1].default_value=(.074,1.12,1.94)
        uv=node(tree,'ShaderNodeTexCoord')
        connect(tree,uv.outputs['Object'],scale.inputs[0])
        wood=node(tree,'ShaderNodeTexNoise')
        connect(tree,scale.outputs[0],wood.inputs['Vector'])
        wood.inputs['Scale'].default_value=2.83;wood.inputs['Detail'].default_value=5.1
        wood.inputs['Distortion'].default_value=2.86
        mul=node(tree,'ShaderNodeMixRGB',blend_type='MULTIPLY')
        mul.inputs[0].default_value=.82
        f=node(tree,'ShaderNodeValToRGB')
        f.color_ramp.elements[0].position=.278;f.color_ramp.elements[0].color=(.162,.092,.061,1)
        f.color_ramp.elements[1].position=.681;f.color_ramp.elements[1].color=(1.43,1.17,.896,1)
        connect(tree,wood.outputs['Fac'],f.inputs['Fac'])
        connect(tree,f.outputs[0],mul.inputs[2]);connect(tree,a.outputs['Color'],mul.inputs[1])
        connect(tree,mul.outputs[0],bs.inputs['Base Color'])
    if key in ('skin','tile' ,'jade','rim','gold','onyx'):
        bs.inputs['Coat Weight'].default_value=.14 if key!='onyx' else .4
        bs.inputs['Coat Roughness'].default_value=.23
    if d.get('grain',0)>0 and roughen:
        uv=node(tree,'ShaderNodeTexCoord')
        n=node(tree,'ShaderNodeTexNoise')
        n.inputs['Scale'].default_value=11 if key=='skin' else 30
        n.inputs['Detail'].default_value=3.72;n.inputs['Roughness'].default_value=.66
        connect(tree,uv.outputs['Object'],n.inputs['Vector'])
        bump=node(tree,'ShaderNodeBump')
        bump.inputs['Strength'].default_value=d['grain']*(.142 if key=='skin' else .195)
        bump.inputs['Distance'].default_value=.041 if key=='skin' else .023
        connect(tree,n.outputs['Fac'],bump.inputs['Height'])
        connect(tree,bump.outputs['Normal'],bs.inputs['Normal'])
    return m
def lamp(name,p,col,power,size=2,kind='AREA',at=None,parent=None):
    data=bpy.data.lights.new(name,kind);data.energy=power;data.color=hexcol(col)
    if kind=='AREA': data.shape='DISK';data.size=size
    if kind in ('POINT','SPOT'):data.shadow_soft_size=size
    if kind=='SUN':data.angle=size
    o=add(name,data,parent);o.location=xyz(p) if parent is None else Vector(p)
    if at is not None:point(o,xyz(at))
    return o
def load(what='whale',bending=True):
    info=json.loads((BASE/(what+'.json')).read_text())
    buf=(BASE/(what+'.bin')).read_bytes()
    mats={k:material(k,d) for k,d in info['paints'].items()}
    def arr(key,typ=np.float32):
        return np.frombuffer(buf,typ,key[1],key[0])
    parts=[]
    for p in info['parts']:
        name=p['name'];parent=p['parent']
        root=add('n%03d '%p['index']+name,None,parts[parent]['root'] if parent>=0 else None)
        root.location=p['pos'];root.rotation_mode='ZYX';root.rotation_euler=p['rot'];root.scale=p['scl']
        if parent<0:root.rotation_euler.x=pi/2
        if p['motion']=='blink':root.scale=(.0001,)*3
        p['root']=root;parts.append(p);p['keys']=[];p['lamps']=[]
        for l in p['lights']:
            lt=lamp('bulb',l['p'],l['col'],l['energy'],l['size'],'POINT',parent=root)
            p['lamps'].append((l,lt))
        for batch in p['batches']:
            key=batch['material'];verts=arr(batch['p']);idx=arr(batch['f'],np.uint32)
            mesh=bpy.data.meshes.new(name+' / '+key)
            nv=verts.size//3;nf=idx.size//3
            mesh.vertices.add(nv);mesh.vertices.foreach_set('co',verts)
            mesh.loops.add(idx.size);mesh.loops.foreach_set('vertex_index',idx)
            mesh.polygons.add(nf);mesh.polygons.foreach_set('loop_start',np.arange(0,idx.size,3,dtype=np.int32))
            mesh.polygons.foreach_set('use_smooth',np.ones(nf,dtype=np.bool_))
            mesh.update(calc_edges=True)
            cs=mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
            vals=np.ones((nv,4),np.float32);vals[:,:3]=arr(batch['c']).reshape(-1,3)
            cs.data.foreach_set('color',vals.ravel());mesh.materials.append(mats[key])
            if key in ('chart','letter','dial'):
                v=verts.reshape(-1,3)[:,[0,2]].copy()
                v[:,1]*=-1
                v=(v-v.min(axis=0))/np.maximum(.0001,v.max(axis=0)-v.min(axis=0))
                if key=='dial':
                    # Local polar coordinates put XII directly below the crown.
                    n=nv//2
                    angle=np.arange(n,dtype=np.float32)*(2*pi/n)
                    v[:n]=.5
                    v[n:,0]=.5+.5*np.cos(angle)
                    v[n:,1]=.5-.5*np.sin(angle)
                uv=mesh.uv_layers.new(name='UVMap');uv.data.foreach_set('uv',np.ascontiguousarray(v[idx]).ravel())
            ob=add(name+' '+key,mesh,root)
            if key in ['crystal','window']:ob.visible_shadow=False
            if bending and batch['delta']:
                ob.shape_key_add(name='Basis',from_mix=False)
                for j,d in enumerate(batch['delta']):
                    co=verts+arr(d)
                    sk=ob.shape_key_add(name='bend '+str(j),from_mix=False)
                    sk.data.foreach_set('co',co);sk.slider_min=-1;sk.slider_max=1;sk.value=[0,1,1,0][j]
                    p['keys'].append((j,sk))
    bpy.context.view_layer.update()
    return parts,mats
def camera(p,at,lens,aperture=0,focus=None,roll=0):
    cam.location=xyz(p);point(cam,xyz(at));cam.data.lens=lens
    if roll:cam.rotation_euler.rotate_axis('Z',roll)
    cam.data.dof.use_dof=aperture>0
    if aperture>0:
        cam.data.dof.aperture_fstop=aperture;cam.data.dof.focus_distance=(cam.location-xyz(focus or at)).length
        cam.data.dof.aperture_blades=7
def animate(parts,data):
    for p,(pos,rot,scl,w) in zip(parts,data):
        if p['parent']<0:continue
        root=p['root']
        root.location=pos;root.rotation_euler=rot;root.scale=scl
        if w:
            for j,sk in p['keys']:sk.value=w[j]
    bpy.context.view_layer.update()
def product():
    lamp('North',(-7,11,4),0xffd69a,2550,8,at=(0,0,0))
    lamp('Rim',(-4,7,-10),0xffa455,4270,6,at=(-2,.1,0))
    lamp('Bounce',(-3,-6,5),0x8edff4,660,7,at=(0,0,0))
    lamp('Tail',(8,5,-4),0x94d9ff,1550,5,at=(5,1,0))
    lamp('Eyes',(-11,2,8),0xffdfbf,550,4,at=(-3,1,0))
    lamp('Soft',(1,8,14),0xb2dcff,1150,8,at=(0,1,0))
def render(path):
    scene.render.filepath=str(path);t=time.time()
    bpy.ops.render.render(write_still=True)
    print('Done',path,round(time.time()-t,3),'s',flush=True)
if __name__=='__main__':
    tag=prop('tag','whale');samples=int(prop('samples',16));w=int(prop('w',1440))
    s=clear(w,round(w*.563),samples);start=time.time()
    parts,mats=load(prop('model','whale'))
    if prop('usepose','no')=='yes':animate(parts,json.loads((BASE/'pose.json').read_text()))
    product();print('Creation time',time.time()-start)
    key=prop('view','survey')
    shots={
        'survey':((-13,6.15,28),(.15,.53,0),49),
        'face':((-9.18,1.35,9.3),(-5.01,.09,.51),68),
        'back':((9,6,-17),(.14,.68,0),32),
        'port':((.78,2.25,28),(.88,1.92,0),48),
        'hero':((-12.4,6.86,29.7),(.18,1.82,0),49),
        'bell':((-10.788,4.988,6.724),(-2.88,3.18,.21),69),
        'train':((4.231,2.863,7.537),(2.28,2.547,.871),65),
        'bird':((9.6,22.8,-7),(.55,1.21,0),34),
        'tower':((-4,6.06,11.4),(.05,4,0),60)
    }
    for v in key.split(','):
        camera(*shots[v])
        render(HOME/'proof'/(tag+'-'+v+'.png'))
