"""Verify the shared character and the isolated speed demonstrations after reopening."""
import bpy
from bpy_extras.object_utils import world_to_camera_view

side = 'Run • 64 m' in bpy.data.objects
scenes = list(bpy.data.scenes)
def check_alignment(s, prefix):
    """Measure the mesh, including parent transforms, in the moving track frame."""
    from math import atan2, degrees
    def obj(part):
        return s.objects[prefix+' • '+part]

    bpy.context.window.scene=s
    shell=obj('Shell')
    ground=obj('Ground')
    chase=s.camera.data.type=='PERSP'
    for frame in (1, 49, 85, 121, 157, 193, 225, 240):
        s.frame_set(frame)
        local=ground.matrix_world.inverted() @ shell.matrix_world
        yaw=degrees(atan2(local[1][0],local[0][0]))
        verts=[local @ v.co for v in shell.data.vertices]
        bottom=min(v.z for v in verts)
        contact=[v for v in verts if abs(v.z)<.0001]
        width=max(v.x for v in verts)-min(v.x for v in verts)
        span=(max(v.x for v in contact)-min(v.x for v in contact))/width if contact else 0.
        if frame==1:
            print('Alignment',prefix,'yaw',round(yaw,3),'lowest z',round(bottom,5),
                  'footprint',round(span,3),flush=True)
        assert abs(yaw)<.001, (prefix,frame,'off-axis pilot',yaw)
        assert abs(bottom)<.0001 and span>.75, (prefix,frame,'floor contact',bottom,span)
        assert max(v.y for v in contact)-min(v.y for v in contact)>1., (prefix,frame,'tipped base')
        glass=ground.matrix_world.inverted() @ obj('Glass').matrix_world
        assert abs(glass.translation.x)<.0001, (prefix,frame,'visor off center')
        if chase and frame in (1,121,240):
            center=world_to_camera_view(s,s.camera,shell.matrix_world.translation)
            assert abs(center.x-.5)<.01,(prefix,frame,'chase center',center.x)


def verify_face(s, prefix):
    check_alignment(s, prefix)
    bpy.context.window.scene = s
    def get(name):
        return s.objects[prefix + ' • ' + name]
    eyes = [get('Eye '+side) for side in ('L','R')]
    brows = [get('Brow '+side) for side in ('L','R')]
    assert all(get('Roof slash '+str(i)).type=='MESH' for i in range(1,4))
    samples = []
    for f in [1,21,49,85,121,163,193,203,221,225,240]:
        s.frame_set(f)
        samples.append(tuple(round(v,4) for v in (
            eyes[0].scale.z,eyes[1].scale.z,brows[0].location.z,
            brows[1].rotation_euler.y,eyes[0].location.x,get('Smile').scale.x)))
    assert samples[0]==samples[-1],(prefix,'open face loop')
    assert any(a<.15 and b>.85 for a,b,*_ in samples), (prefix,'wink')
    assert any(max(a,b)<.15 for a,b,*_ in samples), (prefix,'blink')
    assert max(q[2] for q in samples)-min(q[2] for q in samples)>.07,(prefix,'brows')
    return samples

if side:
    assert all(verify_face(scenes[0],tag) for tag in ['00','01','03','04'])
else:
    for dimension in ['2','3']:
        a,b = ['A'+dimension,'B'+dimension]
        lookup = lambda n: next(s for s in scenes if s.name.startswith(n))
        assert verify_face(lookup(a),a)==verify_face(lookup(b),b), 'Acting must match on both sides'
    singles={s['Technique']:s for s in scenes if 'Technique' in s}
    assert sorted(singles)==list(range(1,20)), 'Each recipe needs an editable shot'
    singles[0] = lookup('T00')
    for i, s in sorted(singles.items()):
        prefix=f'T{i:02}'
        bpy.context.window.scene=s
        assert s.render.fps==60 and s.frame_end==240
        if i!=5: verify_face(s,prefix)
        expected = {2: 'Directional smear',16:'Peripheral streak blur'}.get(i)
        if expected: assert expected in s.compositing_node_group.name
        else: assert not s.compositing_node_group
        root=s.objects[prefix+' • Run']
        body=s.objects[prefix+' • Shell'] if i!=5 else s.objects['05 • Rim']
        path=[]
        for f in range(1,242,3):
            s.frame_set(f)
            path.append(root.matrix_world.translation.copy())
            uv=world_to_camera_view(s,s.camera,body.matrix_world.translation)
            assert .15<uv.x<.90 and .11<uv.y<.87 and uv.z>0,(s.name,f,uv)
        total=sum((b-a).length for a,b in zip(path,path[1:]))
        if i in (0,12,17,18,19):
            assert all(abs((b-a).length-2/3)<.001 for a,b in zip(path,path[1:])), (s.name,'48 km/h')
            assert abs(total-160/3)<.025, (s.name,total)
        else:
            assert abs(total-64)<.025, (s.name,total)
        if i in (18,19):
            target = next(obj for obj in s.objects if obj.name.startswith('Traffic • 00'))
            s.frame_set(1)
            start = target.matrix_world.translation.copy()
            s.frame_set(61)
            delta = target.matrix_world.translation.y-start.y
            assert abs(3.6*delta - (24 if i==18 else -48))<.01,(s.name,delta)
        print('PASS',s.name,round(total,3),flush=True)
print('PASS shared dark pilot, independent eyes, moving brows, roof, loop and matched acting',flush=True)
