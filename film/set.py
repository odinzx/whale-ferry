import sys,os
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
import studio as S
from studio import prop,xyz,add,load,camera,clear,lamp,animate,render,HOME,BASE,hexcol
import bpy, json, math
from math import *
from mathutils import Vector
class Weather:
    def __init__(self,parts,mats,room=False):
        self.parts=parts;self.mats=mats;self.room=room;self.bulbs={};self.suns=[]
        self.product=[]
        self.dawnCard=None
        for k,m in mats.items():
            tex=m.node_tree.nodes.get('Principled BSDF')
            if tex is not None:
                a=tex.inputs['Emission Strength'];self.bulbs[k]=(a,a.default_value)
        if room:
            self.dawnCard=bpy.data.images.load(str(HOME/'art/card1.png'),check_existing=True)
            self.midCard=mats['letter'].node_tree.nodes['printed plate'].image
        self.lights=[]
        def make(name,p,at,c0,c1,e0,e1,size,kind='AREA'):
            a=lamp(name,p,c0,e0,size,kind,at=at)
            self.lights.append((a,Vector(hexcol(c0)),Vector(hexcol(c1)),e0,e1))
            return a
        if not room:
            # Moon from starboard, lacquered edge lights and a low silver-blue bounce.
            make('morning',(8,5.31,-10),(0,2,0),0x97e9ff,0xffca83,4840,6950,5.33)
            make('edge',(-9,4,-6),(-2,0,0),0x469fd9,0xffb365,2110,2830,4.334)
            make('window',(-7,9,6),(-2,1,0),0xb8946a,0xffeca7,731,2270,8.22)
            make('keel',(-5,-8,5),(-1,0,0),0x378bc9,0xbdabac,462,970,7.613)
            make('lift',(5,5,11),(0,1,0),0x6590c3,0xbacddd,463,1670,7.75)
            make('surface',(-13,1,6),(-4,1,0),0x6fcce8,0xd4b789,478,796,6.1)
            make('temple',(0,4.9,4),(0,2,0),0xff842e,0xffc277,61,73,3.21)
        else:
            make('tungsten',(-17.56,7.241,-8.534),(-5,-5,11),0xff9737,0xfdb764,5460,1465,7.5)
            make('soft box',(-8.6,6,15),(-1,-5,19),0xffad51,0xffc978,1186,1855,9.321)
            make('day window',(11,7,-25),(0,0,5),0x5186b7,0xffba69,4100,24400,13.7)
            make('glint',(17,9,6),(-2,1,10),0x3279b3,0xffe1a4,2107,7558,5.434)
            make('paper glow',(-6,16,1),(2,-5,5),0x8abcd8,0xe7ffff,740,3647,14.2)
            make('dawn beam',(8,19,-11),(-4,-5.66,11),0xa1caff,0xffd79d,.14,2.25,.092,'SUN')
            make('bronze strip',(-16,6,25),(-1,-5,19),0xe29b63,0xffc99c,1400,3240,5)
    def set(self,q):
        dawn=q.get('sky',0)
        sun=q.get('sun',1);train=q.get('train',1);song=q.get('song',1);energy=q.get('energy',1)
        if self.room:
            self.mats['letter'].node_tree.nodes['printed plate'].image=self.dawnCard if dawn>.5 else self.midCard
        for a,u,v,e0,e1 in self.lights:
            a.data.color=u.lerp(v,dawn)
            a.data.energy=(e0+(e1-e0)*dawn)*energy
        n=S.scene.world.node_tree.nodes['Background']
        n.inputs[0].default_value=(*Vector((.042,.085,.161)).lerp(Vector((.49,.395,.33)),dawn),1)
        n.inputs[1].default_value=.252 if self.room else .565
        m={'wick':.09+.91*train,'tide':.15+1.2*song,'flame':.008+1.64*sun,'glaze':.77+train*.23,'window':.694+12.70*dawn,'star':.59+.31*sun}
        for k,(e,base) in self.bulbs.items():
            e.default_value=base*m.get(k,1.)
        for p in self.parts:
            for item,b in p['lamps']:
                k=item.get('tag','')
                b.data.energy=item['energy']*{'train':train,'song':song,'sun':sun,'':1}[k]
if __name__=='__main__':
    root=prop('model','studio');room=root in ('studio','dome')
    width=int(prop('w',1504));samples=int(prop('samples',26));tag=prop('tag','light')
    clear(width,int(width/2.17)//2*2,samples)
    S.scene.render.film_transparent=not room
    parts,mats=load(root)
    weather=Weather(parts,mats,room)
    pose=json.loads((BASE/'pose.json').read_text())
    shots={
        'desk':((2,13,35),(-2.056,-7.521,19.11),37,.13),
        'letter':((-3.19,14.277,30.15),(-2.11,-7.486,18.9),45,.14),
        'sun':((5.168,8.99,27.234),(-3.19,-7.48,19.98),47,.13),
        'watch':((-19.7,4.11,20.87),(-15.19,-6.64,14.67),55,.17),
        'room':((-8.327,9.48,59.13),(0,1.42,2.54),39,.101),
        'dome':((-11.6,6.619,43.631),(0,1.81,0),46,.193),
        'globe':((-14.13,5.973,34.118),(0,1.995,0),46,.182),
        'hero':((-13.427,3.986,33.613),(.218,1.77,0),46,.349),
        'low':((-18.715,-3.72,29.613),(.918,1.79,0),44,.326),
        'face':((-7.273,.716,8.969),(-4.132,.034,1.56),61,.51),
        'port':((-3.92,2.081,8.875),(-2.396,2.314,1.566),60,.561),
        'tower':((-5.52,4.744,11.533),(.07,5.057,0),49,.616)
    }
    for key in prop('views','letter,room').split(','):
        mode,shot=key.split('-')
        day=mode=='day'
        weather.set({'sky':int(day),'train':1,'song':1,'sun':1})
        for part in parts:
            if part['motion']=='seal':pose[part['index']][2]=[1 if day else .0001]*3
        animate(parts,pose);camera(*shots[shot])
        render(HOME/'proof'/(tag+'-'+key+'.png'))
