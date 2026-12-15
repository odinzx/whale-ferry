"""Model the tin and the loose leader that mark the workshop.
    node pier/stock.cjs
    ./lab/blend.sh pier/spool.py 1536 32
 """
import os, sys, bpy, math, random
from math import cos, sin, pi, tau, sqrt, atan2
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
os.makedirs('output/cine',exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES'
s.cycles.device='CPU'
s.cycles.samples=int(args[1]) if len(args)>1 else 32
s.cycles.use_denoising=True
s.cycles.max_bounces=6
s.cycles.transparent_max_bounces=12
s.cycles.use_adaptive_sampling=True
s.cycles.adaptive_threshold=.007
s.render.film_transparent=True
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGBA'
s.render.resolution_x=s.render.resolution_y=int(args[0]) if args else 1536
s.render.resolution_percentage=100
s.render.use_stamp=False
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.view_settings.exposure=-.438
s.world=bpy.data.worlds.new('Sky vault')
s.world.use_nodes=True
s.world.node_tree.nodes['Background'].inputs[0].default_value=(.119,.147,.193,1)
s.world.node_tree.nodes['Background'].inputs[1].default_value=.69
def mat(name,col,metal,rough,file=None,rad=0,ridge=None,trans=False,emiss=0):
    m=bpy.data.materials.new(name);m.use_nodes=True
    t=m.node_tree;nodes=t.nodes
    a=nodes['Principled BSDF'];o=nodes['Material Output']
    def make(typ):return nodes.new('ShaderNode'+typ)
    def link(out,inp): t.links.new(out,inp)
    a.inputs['Base Color'].default_value=(*col,1)
    a.inputs['Metallic'].default_value=metal
    a.inputs['Roughness'].default_value=rough
    a.inputs['Coat Weight'].default_value=rad
    a.inputs['Coat Roughness'].default_value=.157
    pos=make('TexCoord')
    if file:
        tex=make('TexImage')
        tex.image=bpy.data.images.load(os.path.abspath('output/cine/'+file+'.png'))
        link(pos.outputs['UV'],tex.inputs[0]);link(tex.outputs[0],a.inputs['Base Color'])
        if emiss:
            link(tex.outputs[0],a.inputs['Emission Color']);a.inputs['Emission Strength'].default_value=emiss
        if trans:
            mix=make('MixShader');b=make('BsdfTransparent')
            link(tex.outputs[1],mix.inputs[0]);link(b.outputs[0],mix.inputs[1]);link(a.outputs[0],mix.inputs[2]);link(mix.outputs[0],o.inputs['Surface'])
    if ridge:
        scale,dist,power=ridge
        n=make('TexNoise')
        link(pos.outputs['Object'],n.inputs[0]);n.inputs['Scale'].default_value=scale
        n.inputs['Detail'].default_value=3.6;n.inputs['Roughness'].default_value=.63
        bump=make('Bump');bump.inputs['Distance'].default_value=dist;bump.inputs['Strength'].default_value=power
        link(n.outputs[0],bump.inputs['Height']);link(bump.outputs[0],a.inputs['Normal'])
        rg=make('MapRange')
        rg.inputs['To Min'].default_value=rough*.38
        rg.inputs['To Max'].default_value=rough*1.61
        link(n.outputs[0],rg.inputs['Value']);link(rg.outputs[0],a.inputs['Roughness'])
    return m
brass=mat('Worn gold',(.781,.427,.129),.889,.27,rad=.12,ridge=(71,.00081,.41))
foil=mat('Rolled edges',(.973,.668,.342),.947,.181,rad=.16,ridge=(107,.00061,.162))
iron=mat('Blue black',(.032,.047,.051),.88,.30,ridge=(42,.0023,.55))
copper=mat('Oxide',(.338,.109,.043),.86,.307,ridge=(49,.0016,.339))
shell=mat('Green vitreous enamel',(.0057,.092,.093),.68,.239,rad=.53,ridge=(66,.0019,.095))
blue=mat('Baked enamel',(.009,.025,.037),.48,.326,rad=.35,ridge=(84,.0014,.241))
red=mat('Vermilion',(.59,.046,.016),.31,.196,rad=.56)
sepia=mat('Celluloid edges',(.016,.009,.008),.48,.287,rad=.11,ridge=(36,.0007,.138))
dull=mat('Shadow in the roll',(.008,.006,.004),.41,.307)
paper=mat('The camera label',(1,1,1),.016,.786,'ticket',ridge=(86,.00176,.351))
film=mat('Loose head of the roll',(1,1,1),.115,.207,'print',rad=.16,trans=True,emiss=.674)
rnd=random.Random(9137)
def mesh(name,points,polys,mt,shade=True,uv=None,bev=0):
    body=bpy.data.meshes.new(name)
    body.from_pydata(points,[],polys);body.update()
    if shade:
        for p in body.polygons:p.use_smooth=True
    if uv is not None:
        layer=body.uv_layers.new(name='Paper')
        for i,f in enumerate(body.loops):
            layer.data[i].uv=uv[f.vertex_index]
    obj=bpy.data.objects.new(name,body);s.collection.objects.link(obj);body.materials.append(mt)
    if bev:
        mod=obj.modifiers.new('Broken arris','BEVEL')
        mod.width=bev;mod.segments=4
        mod.harden_normals=True
        mod=obj.modifiers.new('Tool marks','WEIGHTED_NORMAL')
        mod.keep_sharp=True
    return obj
def lathe(name,profile,mt,segments=224,ox=0,oy=0,bev=0):
    n=len(profile);P=[];F=[]
    for j in range(segments):
        v=tau*j/segments
        for k,(r,h) in enumerate(profile):
            P.append((ox+r*cos(v),oy+r*sin(v),h))
            a=j*n;d=(j+1)%segments*n;l=(k+1)%n
            F.append((a+k,d+k,d+l,a+l))
    return mesh(name,P,F,mt,True,None,bev)
def collar(r,R,z,H,mt,bevel=.003,segments=220,x=0,y=0):
    return lathe(mt.name,[(r,z),(R,z),(R,z+H),(r,z+H)],mt,segments,x,y,bevel)
def rolled(r,z,w,mt,steps=10):
    return lathe('Turned wire',[(r+cos(tau*i/steps)*w,z+sin(tau*i/steps)*w) for i in range(steps)],mt)
def arc(r,R,a,d,z,h,mt,b=.009,steps=12):
    p=[];f=[]
    for j in range(steps+1):
        v=a+d*j/steps
        p.extend((q*cos(v),q*sin(v),t)for q,t in [(r,z),(R,z),(R,z+h),(r,z+h)])
        if j:
            for k in range(4):
                l=(k+1)%4
                f.append((4*j-4+k,4*j+k,4*j+l,4*j-4+l))
    f.extend([(0,1,2,3),tuple(4*steps+j for j in [3,2,1,0])])
    mesh('Cast shoes',p,f,mt,True,None,b)
def screw(r,v,z,d=.056):
    x,y=r*cos(v),r*sin(v)
    collar(.001,d*1.25,z,.024,iron,.004,32,x,y)
    collar(.001,d,z+.015,.035,foil,.007,32,x,y)
    bpy.ops.mesh.primitive_cube_add(location=(x,y,z+.050))
    obj=bpy.context.object;obj.scale=d*.69,d*.123,.0017
    obj.rotation_euler.z=tau*rnd.random()
    obj.data.materials.append(copper)
def dial(R,r,z,tw):
    P=[];F=[];uv=[]
    for i in range(224):
        a=tau*i/224
        for q in [r,R]:
            P.append((q*cos(a),q*sin(a),z))
            uv.append((.5+.5*q/R*cos(a-tw),.5+.5*q/R*sin(a-tw)))
        a=i*2;b=(i+1)%224*2
        F.append((a,a+1,b+1,b))
    mesh('Nocturne · 063',P,F,paper,False,uv)
# Bottom cheek, shaft, and wound material
height=1.489
collar(.126,3.146,.035,.129,shell,.027)
for r,z,d,m in [(3.123,.057,.035,brass),(3.111,.143,.031,foil),(3.03,.138,.018,brass),(3.159,.098,.013,foil)]:
    rolled(r,z,d,m)
collar(.117,1.36,.1,1.487,iron,.008)
collar(1.32,2.807,.179,1.285,sepia)
for j in range(89):
    x=1.828+(2.786-1.828)*j/89
    rolled(x,1.465+rnd.uniform(-.002,.002),.0069,sepia if rnd.random()<.71 else dull,5)
# Top cheek stamped from sheet brass and filled with cloisonné.
collar(.129,1.915,height,.144,brass,.018)
collar(.129,1.866,height+.106,.071,blue,.019)
collar(2.696,3.174,height,.144,brass,.017)
collar(2.751,3.122,height+.12,.043,shell,.012)
for r,z,d,m in [(1.885,1.642,.03,foil),(1.831,1.661,.019,brass),(1.755,1.657,.029,foil),
                (1.71,1.656,.012,copper),(2.722,1.644,.026,foil),(2.805,1.651,.012,foil),
                (2.855,1.651,.007,brass),(3.059,1.65,.012,brass),(3.13,1.642,.028,foil),
                (3.174,1.603,.022,brass),(3.175,1.522,.013,foil),(3.177,1.565,.009,copper)]:
    rolled(r,z,d,m)
for i in range(8):
    t=tau*(i+.23)/8
    arc(1.811,2.776,t-.147,.294,height,.141,brass,.036)
    arc(1.873,2.754,t-.111,.222,height+.110,.048,shell,.019)
    arc(1.937,2.672,t-.072,.144,height+.133,.029,brass,.012)
    arc(1.991,2.624,t-.053,.106,height+.148,.021,blue,.009)
    for j in [-1,1]:screw(2.302+j*.198,t,1.665,.049)
    screw(2.969,t,1.652,.061)
    for j in range(1,18):
        v=t+tau*j/(8*18)
        length=.124 if j%3==0 else .057
        arc(3.008-length,3.008,v-.0026,.0052,1.649,.009,foil,.0018,1)
    # a little red index marker with a safety stud
    angle=t+tau/16
    if i in (0,2,4,6):
        arc(2.862,3.04,angle-.023,.046,1.649,.013,red,.004,3)
for r in [1.798,1.721]: rolled(r,1.664,.006,foil)
collar(.141,1.697,1.652,.028,brass,.006)
dial(1.691,.208,1.682,.231)
collar(.122,.258,1.673,.058,copper,.013)
collar(.115,.219,1.702,.066,brass,.014)
rolled(.177,1.763,.014,foil);rolled(.117,1.741,.014,iron)
for j in range(6):
    screw(1.798,tau*(j+.206)/6,1.667,.04)
# Film jacket. The loose piece and the first winding are a single ruled
# surface parametrized by length in the emulsion plane. Do not stretch a
# projected card over the arc. The negative has punched holes on each edge.
def pose(t):
    R=2.826;a=3.895
    if t<=0:return (R*cos(a+t/R),R*sin(a+t/R))
    px=R*cos(a);py=R*sin(a)
    # cubic splines in the XY plane, joined tangents
    q=[(px,py), (px-sin(a)*1.331,py+cos(a)*1.331),(-1.029,-3.373),(.569,-3.419),
       (1.729,-3.484),(1.846,-2.955),(2.622,-3.063),
       (3.861,-3.235),(3.802,-4.526),(2.664,-4.643),
       (1.405,-4.77),(-.615,-4.746),(-1.426,-4.585)]
    k=min(3,int(t));v=t-k;p=q[k*3:3*k+4]
    w=[(1-v)**3,3*v*(1-v)**2,3*v*v*(1-v),v**3]
    return tuple(sum(point[j]*weight for point,weight in zip(p,w)) for j in range(2))
P=[];U=[];F=[];dist=0
prior=None
for k in range(-941,448):
    t=k/120 if k>0 else k/60
    x,y=pose(t)
    if prior:dist+=math.hypot(prior[0]-x,prior[1]-y)
    prior=(x,y);u=dist/(8*1.93)+.373
    lean=max(0,min(1,t*.329))
    for h in range(4):
        b=h/3
        P.append((x,y+.239*lean*b,.194+b*(1.24-.024*lean)-.132*lean))
        U.append((u,b))
    if k>-941:
        d=len(P)-8
        for h in range(3):F.append((d+h,d+4+h,d+5+h,d+1+h))
mesh('Three colours of morning',P,F,film,True,U)
def point(obj,to):obj.rotation_euler=(Vector(to)-obj.location).to_track_quat('-Z','Y').to_euler()
def lamp(name,position,target,colour,power,w,h,spread=150):
    q=bpy.data.lights.new(name,type='AREA')
    q.color=colour;q.energy=power;q.shape='RECTANGLE';q.size=w;q.size_y=h;q.spread=spread*pi/180
    ob=bpy.data.objects.new(name,q);ob.location=position;point(ob,target);s.collection.objects.link(ob)
lamp('Upper left softbox',(-5,-3,7),(.4,-.4,1),(1,.852,.648),584,4.1,4.6)
lamp('Cold rim',(4.5,5,4.8),(0,.9,1),(.572,.825,1),653,3.7,2.2)
lamp('Low gold',(-4.6,-2.7,1),(0,-1,.7),(1,.512,.211),97,.63,2.7)
lamp('Glint',(5,-3.6,4),(0,0,.3),(1,.786,.515),250,1.2,4.9)
lamp('Soft top',(-1,3.9,9),(0,-.6,.2),(1,.841,.633),293,3.6,3)
cam=bpy.data.cameras.new('Reel portrait')
obj=bpy.data.objects.new('Camera',cam);s.collection.objects.link(obj)
obj.location=(.2,-17.986,17.124);point(obj,(.2,-.85,.819));s.camera=obj
cam.type='ORTHO';cam.ortho_scale=7.679;cam.clip_start=.1
s.render.filepath=os.path.abspath('output/cine/'+(args[2] if len(args)>2 else 'Spool')+'.png')
bpy.ops.render.render(write_still=True)

