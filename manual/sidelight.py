"""Four independently photographed light fields. Raw RGBA, gamma-shaped for storage."""
import bpy,sys,json,math
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(ROOT/'film'))
from studio import load,animate,render,camera,prop,clear,lamp
import studio as S
from set import Weather
path=ROOT/'manual/interim'
path.mkdir(exist_ok=True,parents=True)
kind=prop('mode','board')
width=int(prop('w',848))
samples=int(prop('n',10))
sc=clear(width,round(width*9/32)*2,samples)
sc.render.film_transparent=True
sc.render.image_settings.color_mode='RGBA'
sc.render.image_settings.compression=14
sc.render.image_settings.color_depth='16' if kind=='lamps' else '8'
sc.cycles.seed=789
sc.cycles.use_denoising=True
sc.cycles.max_bounces=5
sc.cycles.adaptive_threshold=.009 if samples>85 else .04
parts,mats=load('film')
pano=Weather(parts,mats,False)
data=ROOT/'film'/('jobs-'+prop('job','feature')+'.jsonl')
poses={r['frame']:r for r in (json.loads(a) for a in data.read_text().splitlines())}
for b,*_ in pano.lights:
    b.data.energy=0
    b.hide_render=True
origin=(-2.4,1.3,0)
source=[]
def light(group,pos,at,tone,strength,diameter):
    b=lamp('Group '+str(group),pos,tone,strength,diameter,at=at)
    source.append((group,strength,b))
# Skylight, copper morning, rim, lamps.
light(0,(-8,6.3,10.4),(-3.4,.7,0),0xfbd6ab,1690,6.5)
light(0,(3,11,3),origin,0xfed297,1540,5.78)
light(0,(-14,-.3,2.7),(-6,0,0),0xf4ca86,546,4.13)
light(1,(6.27,4.2,-10.1),(1,1,0),0xff7833,10330,4.08)
light(1,(-6,8,-5),(-6,0,0),0xf58553,1733,4.01)
light(1,(4,-.7,7.1),(1,3,1),0xff9136,438,4.63)
light(2,(-9.54,.994,-6),(-3,1,0),0x5bbdff,3310,5.25)
light(2,(-5,-6,4),(-3,0,0),0x358fda,1107,6.001)
light(2,(7.34,4.35,1.44),(1,2,0),0x61d8ff,2341,4.79)
light(2,(-1.47,9.72,2.21),(1,0,0),0x86abff,1163,5.7)
light(3,(0,4.9,4),(0,2,0),0xff842e,61,3.24)
settings={
 'towers':(834,(-8.13,11.72,10.94),(.1,3.797,.131),45.82,.787,(.16,3.088,1.37)),
 'post':(414,(.69,2.944,5.63),(2.509,2.69,1.516),52.29,.398,(2.683,2.371,1.531)),
 'meet':(401,(1.514,2.514,5.128),(2.589,2.623,1.41),54.03,.218,(2.719,2.41,1.51)),
 'iris':(431,(-10.55,1.475,7.642),(-4.057,.614,1.201),62.8,.285,(-4.04,.231,2.26)),
 'ferry':(856,(-13.799,4.18,20.703),(.339,2.695,.25),42.31,.78,(-3.,1.7,2)),
 'wharf':(811,(-19.5,2.191,15.869),(-.995,2.902,.374),41.24,.59,(-4.,.137,1.93)),
 'bridge':(858,(-13.799,4.18,20.703),(.329,2.14,.132),37.035,.805,(-3.12,1.402,2.106)),
 'city': (825,(-8.83,5.497,13.87),(-.929,3.752,.021),48.27,.326,(-1.27,2.78,1.47)),
 'station':(407,(-1.81,2.57,5.737),(2.135,2.811,1.267),51.4,.257,(2.68,2.3,1.46)),
 'portrait':(1444,(-12.462,3.814,10.37),(-2.61,1.763,.421),39.82,.457,(-4,.234,2.36)),
 'climb':(825,(-14.558,2.553,5.417),(-3.93,2.34,.8),26.1,.416,(-6,.2,1.72)),
 'tail':(825,(12.3,6.134,10.163),(2.45,2.522,-1.65),35.1,.468,(2.23,.71,1.9)),
 'high':(857,(-8.15,12.652,9.65),(-.17,2.903,.174),49.73,.609,(-1.233,3.177,1.822)),
 'eye':(838,(-10.13,1.128,7.648),(-3.52,.71,1.2),63.25,.221,(-4.04,.235,2.3))
}
def pose(name):
 f,p,a,l,n,focus=settings[name]
 q=poses[f]
 animate(parts,q['poses'])
 pano.set({**q['state'],'sun':.863,'sky':.172,'train':1})
 for b,*_ in pano.lights:
    b.hide_render=True
 for item in parts:
    if item['motion'] in ('calf','shoal'):
        for ch in item['root'].children_recursive:ch.hide_render=True
 for root in bpy.context.scene.objects:
    if root.type=='LIGHT' and root.data.type=='POINT' and 'orig_energy' not in root:
        root['orig_energy']=root.data.energy
 camera(p,a,l,n,focus)
def set_group(gain):
 for i,power,obj in source:
    obj.data.energy=power*gain[i]
 for k,(e,v) in pano.bulbs.items():
    e.default_value=v*gain[3]*dict(flame=1.48,window=4.31,star=.91,glaze=1.29).get(k,1)
 for obj in bpy.context.scene.objects:
    if obj.type=='LIGHT' and obj.data.type=='POINT':
        obj.data.energy=obj['orig_energy']*gain[3]
 n=sc.world.node_tree.nodes['Background']
 n.inputs[0].default_value=(.044,.092,.17,1)
 n.inputs[1].default_value=.546*gain[2]+.096*gain[0]
if kind=='lamps':
    sc.view_settings.look='None'
    sc.view_settings.view_transform='Raw'
    sc.view_settings.exposure=-4
    sc.view_settings.gamma=2.5
    sc.render.dither_intensity=0
else:
    sc.view_settings.exposure=.067
for name in prop('angle',','.join(settings.keys())).split(','):
    pose(name)
    if kind=='lamps':
        for j in range(4):
            set_group([float(i==j) for i in range(4)])
            render(path/(name+'-'+str(j)+'.png'))
    else:
        set_group([.464,.799,.787,1.10])
        render(path/('lamp-'+name+'.png'))

