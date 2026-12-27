import bpy, math
from mathutils import Vector
s=bpy.context.scene
o=bpy.data.objects
assert 'Run • 64 m' in o, 'Missing shared master motion in Blender'
assert s.frame_end==240 and s.render.fps==60 and s.frame_start==1
assert s.camera.data.type=='ORTHO'
def at(f):
    s.frame_set(f)
    bpy.context.view_layer.update()
def pos(n):return o[n].matrix_world.translation.copy()
def close(a,b):assert abs(a-b)<.00015,(a,b)
def tip():return pos('03 • Tip').x-pos('03 • Socket').x
def puffs():return [p for p in cloud if p.scale.x>.002]
cloud=[p for p in o if p.name.startswith('Dust • Puff')]
assert len(cloud)>5
at(1)
assert not puffs()
names=['00','01','03','04']
x0={n:pos(n+' • Ground') for n in names}
bends=[];widths=[];distance=[]
for f in range(1,241):
    at(f)
    x=pos('Run • 64 m').x
    a=pos('03 • Socket')
    b=pos('03 • Tip')
    bends.append(b.x-a.x)
    distance.append(x)
    widths.append(o['01 • Stretch'].scale.x)
    close(s.camera.matrix_world.translation.x,x)
    for n in names:
        close(pos(n+' • Ground').x-x0[n].x,x)
        close(pos(n+' • Ground').z,x0[n].z)
        if n!='01':close(o[n+' • Stretch'].scale.x,1)
    close(a.x,pos('03 • Ground').x)
    close(a.z,pos('03 • Ground').z+2.24)
    if f in (1,24,240):assert not puffs()
    for p in puffs():assert pos(p.name).x-p.scale.x>x+.01,('edge spill',p.name,f)
for f,w,h in [(1,1,1),(49,1.33,.855),(121,1.14,.95),(193,.88,1.095),(240,1,1)]:
    at(f);close(o['01 • Stretch'].scale.x,w);close(o['01 • Stretch'].scale.z,h)
at(121)
assert len(puffs())>=7
p=max(puffs(),key=lambda p:p.scale.x)
x=pos(p.name).x
at(122);close(x,pos(p.name).x)
close(distance[-1],64);close(distance[120],32)
assert abs(max(b-a for a,b in zip(distance,distance[1:]))*216-96)<.003
assert min(b-a for a,b in zip(distance,distance[1:]))>=0
assert bends[48]<-.9 and max(bends[192:])>.50 and abs(bends[-1])<.02
assert not any(f.filepath and not f.packed_file and f.filepath!='<builtin>' for f in bpy.data.fonts)
assert not any(i.animation_data and i.animation_data.drivers for i in o)
print('PASS | native animation | 240 frames | 64 m | 96 km/h | width',min(widths),max(widths),'| antenna',min(bends),max(bends),'| puffs',len(cloud))



s=bpy.context.scene
def relative(frame):
    s.frame_set(frame)
    eye=s.camera.matrix_world.translation.x
    return [(o.name,(eye-o.matrix_world.translation.x)%period) for o,period in [(o,16 if o.name.startswith(('Snow line','Foothills')) else 4) for o in s.objects if o.name.startswith(('Snow line','Foothills','Guide posts'))]]
a=relative(1);b=relative(240)
assert len(a)==3
for start,end in zip(a,b):
    assert abs(start[1]-end[1])<1e-5,(start,end)
print('PASS | environment loop phases',a,b)
