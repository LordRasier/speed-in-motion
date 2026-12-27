"""Run in Blender with the editable impact file open."""
import bpy
s=bpy.context.scene
assert s.name.startswith('01B') and s.frame_end==120 and s.render.fps==30
assert len(bpy.data.scenes)==1
a,b=[s.objects['01B '+lane+' • Feet'] for lane in 'AB']
heights=[]
for frame in range(1,121):
    s.frame_set(frame)
    assert abs(s.objects['Clock'].location.x-(4.63+10.82*(frame-1)/119))<1e-4,frame
    for text in ['GROUND','AIR']:
        labels=[o for o in s.objects if o.name.split('.')[0]==text]
        assert len(labels)==2
        for label in labels:
            assert (label.scale.x>.5)==((frame>=37)==(text=='GROUND')),(frame,text)
    assert abs(a.location.x-b.location.x)<1e-5
    assert abs(a.location.z-a['datum']-b.location.z+b['datum'])<1e-5
    assert abs(a.scale.z*2.24-1)<1e-5
    t=max(0,(frame-1)/30-.4)
    assert abs(b.location.z-b['datum']-max(0,3.2-5*t*t))<1e-5
    if frame>=37:assert abs(b.location.z-b['datum'])<1e-5
    heights.append(b.scale.z*2.24)
assert min(heights)<.78 and all(abs(h-1)<1e-5 for h in heights[:37]+heights[50:])
print('PASS 01B. Matched foot paths and contact, shell compression and recovery, 120 frames.')
