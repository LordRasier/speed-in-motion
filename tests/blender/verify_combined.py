import bpy, math
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
s=bpy.context.scene
o=bpy.data.objects
assert s.name.startswith('00') and len(s.sequence_editor.strips)==5
assert s.frame_end==240 and s.render.fps==60
assert not bpy.data.libraries and not any(j.animation_data and j.animation_data.drivers for j in o)
def scene(n):return next(c for c in bpy.data.scenes if c.name.startswith(n))
def near(a,b,tol=.0002):assert abs(a-b)<tol,(a,b,tol)
def loc(name):return o[name].matrix_world.translation.copy()
def sc(n):return o[n].scale.copy()
moves={}
for name in ['A2','B2','A3','B3']:
    c=scene(name)
    assert c.camera and c.render.resolution_x==800 and c.render.resolution_y==356
    assert (c.compositing_node_group!=None)==name.startswith('B')
    assert c.frame_start==1 and c.frame_end==240 and c.render.fps==60
    bpy.context.window.scene=c
    root=name+' • 64 m'
    moves[name]=pts=[]
    v=[];bank=[];shift=[];post=[];fov=[];gap=[];rise=[];sx=[]
    for f in range(1,241):
        c.frame_set(f)
        p=loc(root);pts.append(p)
        if name.endswith('2'):
            near(loc(name+' • Ground').z,-1.4)
            near(loc(name+' • Socket').z,-1.4+sc(name+' • Stretch').z*2.24)
            rise.append(loc(name+' • Tip').x-p.x)
            sx.append(sc(name+' • Stretch').x)
            slip=p.x-loc(name+' • Follow').x
            post.append(slip)
            if name=='B2': near(loc(name+' • 06 Near rail').x,-loc(name+' • Follow').x)
        else:
            fov.append(math.degrees(c.camera.data.angle_x))
            gap.append(-o[name+' • 11 Follow'].location.y)
            bank.append(math.degrees(o[name+' • 15 Roll'].rotation_euler.z))
            shift.append(c.camera.location.length)
            ob=o[name+' • Shell']
            uv=[world_to_camera_view(c,c.camera,ob.matrix_world@Vector(vtx)) for vtx in ob.bound_box]
            assert all(.27<t.x<.73 and .05<t.y<.95 and t.z>0 for t in uv),(f,name,uv)
            v.append((max(t.x for t in uv)-min(t.x for t in uv))*800)
    length=sum((b-a).length for a,b in zip(pts,pts[1:]))
    near(length,64,.002)
    if name=='B2':
        near(sx[48],1.33);near(sx[192],.88);near(sx[-1],1);near(rise[-1],0)
        assert min(rise)<-1.4 and max(rise)>.59
        assert 3.75<max(post)<3.82 and post[-1]<.03
        assert len([j for j in c.objects if j.name.startswith('Dust • Puff')])==150
        assert abs(sc('08 • Brake contact').x-64/6)<.001
        print('B2 / width 49,193',sx[48],sx[192],'swing',min(rise),max(rise),'lead',max(post))
    if name=='B3':
        near(fov[0],81);near(fov[-1],81);near(gap[0],6.75);near(gap[-1],6.75)
        assert max(fov)>89.98 and max(gap)>8.09
        assert min(bank)<-2.2 and max(bank)>3.6 and max(shift)>.04 and shift[-1]<1e-6
        assert len([i for i in c.objects if i.name.startswith('13 • Stroke')])==48
        assert v[120]<.82*v[0]
        print('B3 / FOV',min(fov),max(fov),'boom',min(gap),max(gap),'bank',min(bank),max(bank),'width in pixels',v[0],v[120])
    if name=='A3':
        near(max(fov),81);near(max(gap),6.75);near(max(shift),0);near(max(map(abs,bank)),0)
    print('OK',name,length)
for k in ['2','3']:
    assert max((a-b).length for a,b in zip(moves['A'+k],moves['B'+k]))<1e-6
print('PASS / 4 shots, 240 frames apiece, matched trajectories and protected hero')
