# Four physical miniature plates. The astronomical matte and water use
# these cameras' coordinates. All render targets are local work files.
import os,sys,json,math,time
from pathlib import Path
TIDE=Path(__file__).resolve().parent
sys.path.insert(0,str(TIDE.parent/'film'))
import studio as S
from studio import prop,lamp,camera,load,clear,animate,render,hexcol
from set import Weather
import bpy
from mathutils import Vector
W=int(prop('width',1240))
Q=int(prop('quality',16))
tag=prop('tag','draft')
folder=TIDE/'tests'/tag
folder.mkdir(exist_ok=True,parents=True)
def new(sz,height):
    clear(sz,height,Q)
    s=S.scene
    s.cycles.adaptive_threshold=.012 if Q>64 else .042
    s.cycles.max_bounces=6 if Q>64 else 3
    s.cycles.diffuse_bounces=3 if Q>64 else 2
    s.cycles.seed=31217
    s.camera.data.sensor_fit='HORIZONTAL'
    s.render.image_settings.color_mode='RGBA'
    s.render.image_settings.compression=21
    s.render.resolution_percentage=100
def render_whales(wanted):
    new(W,round(W*.8125))
    parts,mats=load('film')
    weather=Weather(parts,mats,False)
    lamp('Shell',(-7,3.94,9.17),0xffc690,475,6,at=(.16,.82,0))
    lamp('Baby',(-7,2.8,11.5),0x65c9ff,785,4,at=(1,-2.9,6.4))
    for idx in wanted:
        key='whale'+idx
        q=json.loads((TIDE/'models'/(key+'.json')).read_text())
        animate(parts,q['pose'])
        weather.set(q['state'])
        for light,*_ in weather.lights:
            if light.name=='morning':
                light.data.energy*=.671
                light.data.size=7.164
        for p in parts:
            if p['motion']=='shoal':p['root'].hide_render=True
        camera(q['p'],q['a'],q['f'],1.217,(0,.493,.431),q['roll'])
        S.scene.view_settings.exposure=.234
        render(folder/(key+'.png'))
        import bpy_extras.object_utils as O
        def project(position):
            a=O.world_to_camera_view(S.scene,S.cam,S.xyz(position))
            return [round(a.x,7),round(1-a.y,7)]
        points={k:project(v) for k,v in q['tags'].items()}
        (folder/(key+'.json')).write_text(json.dumps(points,indent=1))
def render_boat():
    size=int(prop('skiff',min(W,1280)))
    new(size,round(size*.73))
    parts,mats=load('../tide/models/boat')
    camera([5.934,5.411,27.219],[.104,1.541,0],134,2.8,[0,1.407,0],-.008)
    lamp('Midnight rim',(4.811,9,-6.913),0xffd491,3807,3,at=(1,1,.3))
    lamp('Moon in water',(-5,2.117,-4.33),0x87d9ff,1667,3,at=(.1,.4,0))
    lamp('Glint',(-5.714,5.031,2.013),0xe69b5b,326.3,2,at=(-1,1,0))
    lamp('Air',(4.06,6.21,6.151),0x9ce1ff,523.2,5,at=(1,1,-.1))
    n=S.scene.world.node_tree.nodes['Background']
    n.inputs[0].default_value=(.028,.16,.245,1)
    n.inputs[1].default_value=.223
    lamp('Fold light',(-1.28,1.445,4.157),0xffda98,87.7,2.3,at=(0,.447,0))
    S.scene.view_settings.exposure=-.18
    render(folder/'boat.png')
    import bpy_extras.object_utils as O
    def place(xyz):
        a=O.world_to_camera_view(S.scene,S.cam,S.xyz(xyz))
        return [a.x,1-a.y]
    marks={k:place(v) for k,v in parts[0]['tags'].items()}
    marks['water']=place([0,0,0])
    (folder/'boat.json').write_text(json.dumps(marks,indent=1))
def render_fish():
    size=int(prop('pond',min(W,1248)))
    new(size,size)
    parts,mats=load('../tide/models/pond')
    camera([0,0,95],[0,0,0],285)
    S.cam.data.type='ORTHO';S.cam.data.ortho_scale=12
    lamp('Rim',(6.611,7.519,-8.234),0xffd186,5193,4.1,at=(1,1,0))
    lamp('Pearl',(-5.94,11.51,8.311),0xffd989,2470,6.2,at=(.2,1,0))
    lamp('Wave',(0,-4.01,4.711),0x52c1ff,432,7.8,at=(1,1,0))
    render(folder/'pond.png')
plates=prop('plates','boat,pond,0,1,2,3').split(',')
if 'boat' in plates:render_boat()
if 'pond' in plates:render_fish()
keys=[s for s in plates if s.isdigit()]
if keys:render_whales(keys)
print('Completed',tag,plates,flush=True)
