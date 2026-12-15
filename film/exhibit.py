"""Assemble a hand-editable, self-contained copy of the production stage.
No drivers, addons or handlers are needed after saving.
"""
from pathlib import Path
from mathutils import Vector
import bpy, numpy as np
import sys, os, json, math, time
src=Path(__file__).resolve().parent
sys.path.insert(0,str(src))
import studio as S
import shutter as T
from set import Weather
root=src.parent
gallery=src/'panorama'
contents=json.loads((gallery/'contents.json').read_text())
shots=contents['signs']
select=contents['frames']
negative=[json.loads(j) for j in open(src/'jobs-feature.jsonl') if j.strip()]
assert len(negative)==2304
still=negative[216]['poses'][36:]
for q in negative:
    if q['room']:q['poses']=q['poses'][:36]+still+q['poses'][36:]
    else:q['poses']=q['poses']+[None]*6
for q in negative[216:1872]:q['poses'][79:]=negative[215 if q['frame']<950 else 1872]['poses'][79:]
frames=list(range(len(negative)))
skyTime=[int(not q['room']) for q in negative]
def linear(item,k,samples,t=frames):
    T.key(item,k,t,samples)
def constant(obj,prop,seq):
    """Bake a visibility event only when the Boolean changes."""
    prev=None
    for i,value in enumerate(seq):
        v=bool(value)
        if v==prev:continue
        prev=v
        setattr(obj,prop,v)
        obj.keyframe_insert(data_path=prop,frame=i)
    ad=obj.animation_data
    cv=ad.action.layers[0].strips[0].channelbag(ad.action_slot).fcurves.find(prop)
    for k in cv.keyframe_points:k.interpolation='CONSTANT'
def picture(name):
    return bpy.data.images.load(str(gallery/name),check_existing=True)
def colorlink(tree,n,s,t,j):
    def slot(l,i):return i if isinstance(i,bpy.types.NodeSocket) else l[i]
    tree.links.new(slot(n.outputs,s),slot(t.inputs,j))
def tidy(tree):
    # Longest path depth keeps even the small material graphs open for inspection.
    index={}
    def visit(n,d):
        if n in index and index[n]>=d:return
        index[n]=d
        for port in n.inputs:
            for edge in port.links:visit(edge.from_node,d+1)
    for n in tree.nodes:
        if n.type in ('OUTPUT_WORLD','OUTPUT_MATERIAL'):visit(n,0)
    rows={}
    for n in tree.nodes:
        c=index.get(n,0)
        height={'BSDF_PRINCIPLED':830,'TEX_IMAGE':333,'TEX_ENVIRONMENT':360,'TEX_COORD':270,
          'VECT_MATH':250,'MATH':183,'LIGHT_PATH':360,'VALTORGB':283,'TEX_NOISE':413,'MAPPING':385}.get(n.type,230)
        n.location=(832-336*c,rows.get(c,210))
        rows[c]=n.location.y-height-64
        if n.type in ('TEX_IMAGE','TEX_ENVIRONMENT'):n.width=254
        if n.type=='BSDF_PRINCIPLED':n.width=241
        n.select=False
def world_atlas(sc):
    tree=sc.world.node_tree
    n=tree.nodes.new
    wire=lambda x,a,y,b:colorlink(tree,x,a,y,b)
    ambient=tree.nodes['Background']
    ambient.label='反射与漫射 / 光场'
    dome=n('ShaderNodeBackground');dome.label='只给摄影机看的天空'
    dome.inputs[1].default_value=5.98
    day=n('ShaderNodeMixRGB');day.label='晨昏'
    night=n('ShaderNodeTexEnvironment');morning=n('ShaderNodeTexEnvironment')
    night.image=picture('indigo.jpg');morning.image=picture('amber.jpg')
    coords=n('ShaderNodeTexCoord');arc=n('ShaderNodeVectorRotate');az=n('ShaderNodeVectorRotate')
    arc.label='升降';arc.inputs['Axis'].default_value=(math.cos(.787),-math.sin(.787),0)
    az.label='天球朝向';az.inputs['Axis'].default_value=(0,0,1)
    wire(coords,'Generated',az,'Vector');wire(az,0,arc,'Vector')
    for i,tex in enumerate([night,morning]):
        wire(arc,0,tex,0);wire(tex,0,day,1+i)
    wire(day,0,dome,0)
    choose=n('ShaderNodeMixShader');path=n('ShaderNodeLightPath')
    gate=n('ShaderNodeMath');gate.operation='MULTIPLY';gate.label='海上摄影'
    wire(path,'Is Camera Ray',gate,0)
    wire(gate,0,choose,0);wire(ambient,0,choose,1);wire(dome,0,choose,2)
    wire(choose,0,tree.nodes['World Output'],'Surface')
    f=[q['state']['sky'] for q in negative]
    linear(day.inputs[0],'default_value',f)
    linear(az.inputs['Angle'],'default_value',[.00055*(q['t']-34)-.091*d for q,d in zip(negative,f)])
    linear(arc.inputs['Angle'],'default_value',[.207*d for d in f])
    linear(gate.inputs[1],'default_value',skyTime)
    tidy(tree)
def letter(m,night):
    """An animatable time texture on the card itself, independent of camera."""
    tree=m.node_tree;make=tree.nodes.new
    wire=lambda x,a,y,b:colorlink(tree,x,a,y,b)
    start=tree.nodes['printed plate']
    start.label='午夜';start.image=night
    def art(file,label):
        t=make('ShaderNodeTexImage')
        t.image=picture(file);t.label=label
        return t
    end=art('imprint.png','回信　·　早')
    stock=art('stock.png','未印的纸')
    field=art('order.png','红为落笔时刻，绿为句号');field.image.colorspace_settings.name='Non-Color'
    split=make('ShaderNodeSeparateColor');wire(field,'Color',split,'Color')
    run=make('ShaderNodeMath');run.operation='SUBTRACT'
    wire(split,0,run,0);run.label='每个像素的时差'
    ar=make('ShaderNodeMath');ar.operation='MULTIPLY_ADD';ar.use_clamp=True
    ar.inputs[1].default_value=52.;ar.inputs[2].default_value=.49;wire(run,0,ar,0)
    dot=make('ShaderNodeMath');dot.operation='MULTIPLY';wire(split,1,dot,0)
    a=make('ShaderNodeMixRGB');a.label='借走一个句号'
    b=make('ShaderNodeMixRGB');b.label='等墨水到达'
    for x,ink,fac in [(a,start,dot),(b,end,ar)]:
        wire(ink,0,x,1);wire(stock,0,x,2);wire(fac,0,x,0)
    top=make('ShaderNodeMixRGB');top.label='去信 / 回信'
    wire(a,0,top,1);wire(b,0,top,2)
    wire(top,0,tree.nodes['Principled BSDF'],'Base Color')
    linear(top.inputs[0],'default_value',[0,1],[1450,1600])
    linear(dot.inputs[1],'default_value',[0,1],[68.,73.])
    linear(run.inputs[1],'default_value',[.022,.998],[24*(88.8+.022*5),24*(88.8+.998*5)])
    tree.nodes.active=end
    tidy(tree)
def weather(sc,parts,mats):
    sea=Weather(parts,mats,False);desk=Weather(parts,mats,True)
    lights=[a[0] for a in sea.lights+desk.lights]
    lamps=[d for p in parts for _,d in p['lamps']]
    paints=[(k,entry[0]) for k,entry in sea.bulbs.items() if entry[1]]
    world=sc.world.node_tree.nodes['Background']
    out={k:[] for k in lights+lamps}
    color={k:[] for k in lights}
    emission={k:[] for k,v in paints}
    glow=[];level=[]
    for q in negative:
        room=q['room'];system=desk if room else sea
        system.set(q['state'])
        glow.append(tuple(world.inputs[0].default_value));level.append(world.inputs[1].default_value)
        for i,d in enumerate(lights):
            active=room==(i>=len(sea.lights))
            out[d].append(d.data.energy if active else 0)
            color[d].append(tuple(d.data.color))
        for d in lamps:out[d].append(d.data.energy)
        for k,v in paints:emission[k].append(v.default_value)
    for d,data in color.items():linear(d.data,'color',data)
    for d,data in out.items():linear(d.data,'energy',data)
    for k,v in paints:linear(v,'default_value',emission[k])
    linear(world.inputs[0],'default_value',glow);linear(world.inputs[1],'default_value',level)
    world_atlas(sc)
    letter(mats['letter'],desk.midCard)
    return lights
def binding(sc,parts):
    empty=sc.camera
    lookup=T.prepare(sc,parts,negative)
    s=[.00015 if lookup.get(f-1)!=lookup[f] or lookup.get(f+1)!=lookup[f] else .457 for f in frames]
    linear(sc.render,'motion_blur_shutter',s)
    linear(sc.view_settings,'exposure',[.06*a for a in skyTime])
    cams=[]
    for j,title in enumerate(shots):
        stack=[q for q in negative if q['id']==j]
        label=f'{j+1:02}　{title}'
        o=S.add(label,bpy.data.cameras.new(label+' · 镜组'))
        cams.append(o);sc.camera=o
        o.data.sensor_width=36;o.data.clip_end=500;o.data.passepartout_alpha=.917
        o.data.display_size=.4
        T.prepare(sc,[],stack)
        times=[q['frame'] for q in stack]
        marks=[q['cam'] for q in stack]
        linear(o.data.dof,'aperture_fstop',[m['ap'] for m in marks],times)
        linear(o.data.dof,'focus_distance',[(S.xyz(m['p'])-S.xyz(m['focus'])).length for m in marks],times)
        point=sc.timeline_markers.new(label,frame=times[0]);point.camera=o
        o['拍摄区间']=f'{times[0]:04} — {times[-1]:04}'
        o['选片帧']=select[j]
        if not stack[0]['room']:
            o.data.show_background_images=True
            pic=o.data.background_images.new()
            pic.image=picture('card'+str(j)+'.jpg');pic.alpha=1;pic.display_depth='BACK';pic.frame_method='FIT'
    sc.camera=cams[7]
    unused=empty.data
    bpy.data.objects.remove(empty,do_unlink=True)
    if not unused.users:bpy.data.cameras.remove(unused)
    return cams

def organize(sc,parts,lights,cams):
    groups=['鲸与双鳍','夜班列车','钟楼与日轮','邮差','小鲸','纸鱼群','书房','摄影机','灯光']
    col=[]
    for j,label in enumerate(groups):
        c=bpy.data.collections.new(f'{j+1:02}　{label}');sc.collection.children.link(c)
        c.color_tag='COLOR_0'+str([5,1,3,2,4,7,8,6,3][j]);col.append(c)
    def move(o,k):
        col[k].objects.link(o);sc.collection.objects.unlink(o)
    for i,p in enumerate(parts):
        pick=0 if i<7 else 1 if i<14 else 2 if i<28 else 3 if i<32 else 4 if i<36 else 5 if i<79 else 6
        top=p['root']
        top.empty_display_type='PLAIN_AXES';top.empty_display_size=.16
        move(top,pick)
        caption=['总装','渡船','脊背','左眼','右眼','近鳍','远鳍','机车','连杆 A','连杆 B','一号车','二号车','三号车','四号车',
          '天文钟','擒纵轮','齿轮 A','齿轮 B','经圈 A','经圈 B','经圈 C','日轮','风车','调音齿轮','时针','分针',
          '风向标 A','风向标 B','甲','甲的手','乙','乙的手','回声','幼鲸','胸鳍 A','胸鳍 B']
        who=caption[i] if i<36 else f'纸鱼 {i-35:02}' if i<79 else ['玻璃海','时针','分针','秒针','信纸','句号'][i-79]
        top.name=f'{i:02} · {who} / '+p['name']
        if i>=79:hide=skyTime
        elif i>=36:hide=[q['room'] or q['poses'][i][2][0]<.002 for q in negative]
        else:hide=None
        for o in top.children:
            if o.type=='EMPTY':continue
            o.name=who+' · '+(o.data.materials[0].name if o.type=='MESH' else '灯芯')
            if o.type=='MESH':
                if o.data.materials[0].name=='crystal':o.display_type='WIRE'
                if o.data.color_attributes.get('Color'):o.data.color_attributes.active_color_index=0
            move(o,pick)
            if hide is not None:
                constant(o,'hide_render',hide);constant(o,'hide_viewport',hide)
    for o in cams:move(o,7)
    for o in lights:move(o,8)
    for material in bpy.data.materials:
        if material.node_tree:tidy(material.node_tree)
def music(sc):
    ed=sc.sequence_editor_create()
    sc.sync_mode='AUDIO_SYNC'
    for i,title in enumerate(['琴音','乐队','机芯','汽笛','风声','鲸声']):
        label=f'{i+1:02} · {title}'
        src=gallery/'Audio'/f'bus{i}.flac'
        assert src.is_file(),src
        s=ed.strips.new_sound(label,'//Audio/'+src.name,i+1,0)
        s.show_waveform=True;s.sound.name=label
        s.color_tag='COLOR_0'+str([4,5,3,1,8,6][i])
        assert s.duration==2304
    sc.render.use_sequencer=True
def setup_ui(sc):
    sheet=bpy.data.texts.new('00　先看这里.txt')
    sheet.write("""鲸 渡    /    第 063 号　·　片场
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

摄影机对准第八镜。空格放映，输入帧号切换到指定位置。
十九个时间标记各自绑定一台摄影机，帧号由 0 开始。
中键环顾，数字键盘 0 返回摄影机。F12 能看材质和布光。
默认的实体预览用顶点色。为方便调整，玻璃罩只在渲染里显现。

这是一份独立的动画源场景。模型、变形键、纸张、灯光、
滚动的天球和六路声音都已随片场打包，不需运行任何脚本。
摄影机取景框的静态夜空只作构图参考，渲染时会换成球幕。
字幕、纸鱼光尾、散景、光晕、颗粒与调色等后期见 Source/film。
卡片上的笔迹由可编辑的着色节点重现，和最终冲印略有差异。

切换任一面板为视频序列编辑器，即可查看六组可单独静音的分轨。
声音以 48 kHz、24 位的六组无损 FLAC 随片场保存。

　取景　　　镜号　　　画面
""")
    for j,(k,s) in enumerate(zip(select,shots)):
        sheet.write(f'　{k:04}　　　 {j+1:02}　　　 {s}\n')
    sheet.write('\n开工时刻 23:59:53　　夜班　Astra\n')
    sheet.use_fake_user=True
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='FILE_BROWSER':
                p=area.spaces.active.params
                if p:
                    p.directory=b'//'+b'_'*224
                    p.directory=b'//'
            if area.type=='TEXT_EDITOR':area.spaces.active.text=sheet
            if area.type=='VIEW_3D':
                v=area.spaces.active
                v.region_3d.view_distance=25
                v.region_3d.view_location=(0,0,1.6)
                v.clip_end=500
                if screen.name not in ['Layout','Animation','Modeling']:continue
                v.overlay.show_floor=False
                v.overlay.show_relationship_lines=False
                v.overlay.show_extras=False
                v.overlay.show_cursor=False
                v.overlay.show_outline_selected=False
                v.overlay.show_axis_x=False;v.overlay.show_axis_y=False
                v.overlay.show_text=False
                v.shading.type='SOLID'
                sh=v.shading;sh.color_type='VERTEX';sh.light='STUDIO'
                sh.background_type='VIEWPORT';sh.background_color=(.009,.019,.047)
                sh.show_object_outline=False;sh.show_cavity=True;sh.cavity_type='BOTH'
                sh.curvature_ridge_factor=1.21;sh.curvature_valley_factor=1.31
                sh.cavity_ridge_factor=1.04;sh.cavity_valley_factor=1.16
                v.camera=sc.camera
                if screen.name=='Layout':
                    v.region_3d.view_perspective='CAMERA'
                    v.region_3d.view_camera_zoom=23
                    v.region_3d.view_camera_offset=(0,0)
                    v.show_region_ui=False
            if area.type=='DOPESHEET_EDITOR' and screen==bpy.context.screen:
                r=next(r for r in area.regions if r.type=='WINDOW')
                with bpy.context.temp_override(area=area,region=r):
                    if bpy.ops.action.view_all.poll():bpy.ops.action.view_all()
def run():
    sc=S.clear(2048,928,52)
    bpy.context.preferences.filepaths.save_version=0
    bpy.context.preferences.filepaths.file_preview_type='NONE'
    bpy.ops.wm.save_as_mainfile(filepath=str(gallery/'Layout.blend'),compress=False,relative_remap=False,check_existing=False)
    sc.name='鲸渡 · 夜航邮局';sc.world.name='夜班与黎明'
    sc.render.fps=24;sc.frame_start=0;sc.frame_end=2303
    sc.render.film_transparent=False;sc.render.filepath='//Frames/Whale-'
    sc.render.image_settings.color_depth='8'
    sc.cycles.seed=612;sc.cycles.use_animated_seed=False
    sc.cycles.adaptive_threshold=.031;sc.render.use_file_extension=True
    sc.render.image_settings.compression=15
    parts,mats=S.load('sets')
    cams=binding(sc,parts)
    print('CAMERAS',len(cams),flush=True)
    lights=weather(sc,parts,mats)
    print('LIGHTS',len(lights),flush=True)
    organize(sc,parts,lights,cams)
    music(sc)
    for i in [0,7,17,4,16,18,7]:
        sc.frame_set(select[i])
        assert sc.camera==cams[i],(sc.camera,cams[i])
    sc.camera=cams[7]
    setup_ui(sc)
    sc['电影']='19 镜 · 2304 帧 · 24 fps'
    sc['起始画面']='08　鲸渡　/　825'
    sc['曲谱']='265798　·　80 bpm'
    sc['手册']='文本编辑器　/　00　先看这里.txt'
    target=root/'output'
    target.mkdir(exist_ok=True)
    bpy.ops.file.pack_all()
    # Keep unpack destinations together and make paths independent of the workshop.
    for pic in bpy.data.images:
        if not pic.packed_file:continue
        clean='//Maps/'+Path(pic.filepath).name
        neutral='//'+'_'*230
        pic.filepath_raw=neutral
        pic.filepath_raw=clean
        for packed in pic.packed_files:
            packed.filepath=neutral
            packed.filepath=clean
    for medium in list(bpy.data.images)+list(bpy.data.sounds):
        if not medium.filepath:continue
        assert medium.packed_file,(medium.name,medium.filepath)
        assert medium.filepath.startswith('//'),medium.filepath
        print('Included',medium.name,medium.filepath,medium.packed_file.size)
    dst=target/'Whale.blend'
    bpy.ops.wm.save_as_mainfile(filepath=str(dst),compress=True,relative_remap=False,check_existing=False)
    print('STAGE',len(sc.objects),'objects,',len(bpy.data.actions),'actions,',len(bpy.data.meshes),'meshes,',dst.stat().st_size,'bytes.')
if __name__=='__main__':run()
