"""Proof the *saved* scene after relocation. Run inside Blender with --disable-autoexec."""
import sys, bpy, json, numpy as np
from pathlib import Path
from mathutils import Vector, Euler, Quaternion
root=Path(__file__).resolve().parent.parent
def xyz(p):return Vector((p[0],-p[2],p[1]))
s=bpy.context.scene
target=root/'proof'
target.mkdir(exist_ok=True)
assert len(s.timeline_markers)==19 and s.render.fps==24 and s.frame_start==0 and s.frame_end==2303
assert len(s.sequence_editor.strips)==6
assert s.frame_current==825
assert len(bpy.data.libraries)==0 and not any(t.use_module for t in bpy.data.texts)
links=bpy.utils.blend_paths(packed=False)
assert set(links).issubset({x.filepath for x in bpy.data.sounds if x.packed_file}),links
for x in list(bpy.data.images)+list(bpy.data.sounds):
    if x.filepath:assert x.packed_file and x.packed_file.size>0
for x in bpy.data.images:
    if x.packed_file:assert x.size[0]>0,x
for st in s.sequence_editor.strips:
    assert st.left_handle==0 and st.duration==2304
print('INTERNAL',len(bpy.data.images),'images,',len(bpy.data.sounds),'sounds,',len(s.timeline_markers),'cameras',flush=True)
take=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
jobs=root/'film/jobs-feature.jsonl'
if jobs.exists():
    actions=[json.loads(a) for a in jobs.read_text().splitlines()]
    rows=[int(o.name.split(' · ')[0]) for o in s.objects if o.type=='EMPTY']
    actors={int(o.name.split(' · ')[0]):o for o in s.objects if o.type=='EMPTY'}
    assert len(rows)==85
    archive=0
    for j,q in enumerate(actions):
        if 'all' not in take and 1<j<2302 and j%49 and actions[j-1]['id']==q['id']==actions[j+1]['id']:continue
        s.frame_set(j)
        d=s.camera
        assert d.name.startswith('%02d'%(q['id']+1)),(j,d)
        c=q['cam'];v=xyz(c['p']);w=xyz(c['a'])
        direction=(w-v).to_track_quat('-Z','Y')@Quaternion((0,0,1),c['roll'])
        assert (d.location-v).length<.00004,(j,d.location,v)
        assert abs(direction.dot(d.rotation_quaternion))>.999996
        assert abs(d.data.lens-c['f'])<.0001 and abs(d.data.dof.aperture_fstop-c['ap'])<.0001
        assert abs(d.data.dof.focus_distance-(v-xyz(c['focus'])).length)<.0002
        assert bpy.data.objects['玻璃海 · walnut'].hide_render!=q['room']
        for i,(loc,rot,scl,b) in enumerate(q['poses']):
            if not i:continue
            obj=actors[i+43 if q['room'] and i>=36 else i]
            assert (obj.location-Vector(loc)).length<.0001,(j,i,'position')
            assert (obj.scale-Vector(scl)).length<.0001,(j,i,'scale')
            assert abs(Euler(rot,'ZYX').to_quaternion().dot(obj.rotation_quaternion))>.99998,(j,i,'rotation')
            archive+=1
    print('CAMERAS AND PLACEMENTS',archive,'poses',flush=True)
if 'sound' in take:
    import time
    file=str(target/'stage-take.wav')
    old=Path(file).stat().st_mtime_ns if Path(file).exists() else 0
    job=bpy.ops.sound.mixdown('EXEC_DEFAULT',filepath=file,check_existing=False,container='WAV',codec='PCM',format='S24')
    print('MIX',job,flush=True)
    for _ in range(400):
        if Path(file).is_file() and Path(file).stat().st_mtime_ns>old and Path(file).stat().st_size>=27648044:
            time.sleep(.181)
            break
        time.sleep(.1)
    assert Path(file).stat().st_size>=27648044
    print('SOUND',Path(file).stat().st_size,flush=True)
images=[int(x) for x in take if x.isdigit()]
if images:
    if 'clay' in take:
        s.render.engine='BLENDER_WORKBENCH'
        v=next(a for a in bpy.context.screen.areas if a.type=='VIEW_3D').spaces.active
        for k in ['color_type','light','show_cavity','cavity_type','curvature_ridge_factor','curvature_valley_factor','cavity_ridge_factor','cavity_valley_factor','show_object_outline']:
            setattr(s.display.shading,k,getattr(v.shading,k))
    else:
        prefs=bpy.context.preferences.addons['cycles'].preferences
        try:
            prefs.compute_device_type='METAL';prefs.refresh_devices()
            for d in prefs.devices:d.use=d.type=='METAL'
            s.cycles.device='GPU'
        except Exception as e:print(e)
    s.cycles.samples=32 if 'fine' in take else 7
    s.render.resolution_percentage=88 if 'fine' in take else 41
    for i in images:
        s.frame_set(i)
        tag='clay' if 'clay' in take else 'stage'
        s.render.filepath=str(target/(tag+'-%04d.png'%i))
        bpy.ops.render.render(write_still=True)
        print('DEVELOPED',i,s.camera.name,flush=True)
print('PASSED')
