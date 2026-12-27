import bpy, math, random, os, sys
from mathutils import Vector
from math import pi, sin, cos, radians, sqrt, exp
from pathlib import Path
here=Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent))
from scene_io import output_path, load_fonts
destination_file=output_path()
s=bpy.context.scene
# A standalone factory file. No dependency on a running session or external add-ons.
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.name='Speed in Motion   /   Side study'
r=s.render
try:r.engine='BLENDER_WORKBENCH'
except TypeError as e:raise RuntimeError(str(e))
r.resolution_x=1600; r.resolution_y=900; r.resolution_percentage=100
r.fps=60; s.frame_start=1; s.frame_end=240
r.image_settings.file_format='PNG';r.image_settings.color_mode='RGB'; r.image_settings.compression=15
r.filepath='//frames/Speed_'
s.view_settings.view_transform='Standard'
s.display.render_aa='8';s.display.viewport_aa='8'
def setup(sh):
    sh.light='FLAT';sh.color_type='MATERIAL'
    sh.show_shadows=False;sh.show_cavity=False;sh.show_specular_highlight=False
    sh.show_object_outline=False
setup(s.display.shading)
s.world=bpy.data.worlds.new('Ink')
s.world.color=(.005,.009,.01)
s.render.dither_intensity=.45
s.unit_settings.system='METRIC'
def group(name,parent=None):
    c=bpy.data.collections.new(name)
    (parent or s.collection).children.link(c)
    return c
rig=group('00   /   Camera & travel')
bg=group('10   /   Alpine pass')
panels=group('20   /   Experiments')
hud=group('30   /   Live instruments')
def obj(name,d,loc=(0,0,0),par=None,c=None):
    o=bpy.data.objects.new(name,d)
    (c if c is not None else col).objects.link(o)
    o.parent=par;o.location=loc
    return o
def pivot(name,loc=(0,0,0),par=None,c=None):
    o=obj(name,None,loc,par,c)
    o.empty_display_size=.14
    return o
def key(o,k,f,i=-1):o.keyframe_insert(data_path=k,index=i,frame=f)
def data_color(v):
    return ((v+.055)/1.055)**2.4 if v>.04045 else v/12.92
def rgb(h):return tuple(data_color(int(h[i:i+2],16)/255) for i in (0,2,4))
mats={}
def mat(h):
    if h not in mats:
        m=bpy.data.materials.new('#'+h)
        m.diffuse_color=(*rgb(h),1);mats[h]=m
    return mats[h]
class Shapes:
    def __init__(self):self.v=[];self.f=[];self.c=[]
    def poly(self,h,y,points):
        start=len(self.v)
        self.v.extend((x,y,z) for x,z in points)
        self.f.append(tuple(range(start,len(self.v))));self.c.append(h)
    def rect(self,h,y,x,z,w,t):
        self.poly(h,y,[(x,z),(x+w,z),(x+w,z+t),(x,z+t)])
    def disk(self,h,y,x,z,rx,rz=None,n=48):
        self.poly(h,y,[(x+cos(2*pi*i/n)*rx,z+sin(2*pi*i/n)*(rz or rx)) for i in range(n)])
    def stripe(self,h,y,x,z,w,t,slant):
        self.poly(h,y,[(x,z),(x+w,z),(x+w+slant,z+t),(x+slant,z+t)])
    def flat(self,name,par=None,loc=(0,0,0)):
        m=bpy.data.meshes.new(name);m.from_pydata(self.v,[],self.f)
        colors=list(dict.fromkeys(self.c))
        for h in colors:m.materials.append(mat(h))
        mi={h:i for i,h in enumerate(colors)}
        m.polygons.foreach_set('material_index',[mi[h] for h in self.c]);m.update()
        return obj(name,m,loc,par)
def rounded(w,h,rad,n=6):
    return [(x+rad*cos(a+i*pi/2/n),z+rad*sin(a+i*pi/2/n)) for x,z,a in
        [(w/2-rad,h/2-rad,0),(-w/2+rad,h/2-rad,pi/2),(-w/2+rad,-h/2+rad,pi),(w/2-rad,-h/2+rad,1.5*pi)] for i in range(n+1)]
def block(name,parent,w,h,d,rad,bevel,x,y,z,colors):
    rings=[(w-bevel*2,h-bevel*2,max(.01,rad-bevel),-d*.5),
           (w,h,rad,-d*.5+bevel),(w,h,rad,d*.5-bevel),
           (w-bevel*2,h-bevel*2,max(.01,rad-bevel),d*.5)]
    vs=[(xx,yy,zz) for ww,hh,rr,yy in rings for xx,zz in rounded(ww,hh,rr)]
    n=len(vs)//4;fs=[tuple(range(n)),tuple(reversed(range(3*n,4*n)))];ci=[0,0]
    for j in range(3):
        for i in range(n):
            a=j*n+i;b=j*n+(i+1)%n
            fs.append((a,a+n,b+n,b))
            light=vs[a][2]/h+vs[b][2]/h-.4*(vs[a][0]+vs[b][0])/w
            ci.append((1 if light>.57 else 2 if light>0 else 3) if j!=1 else 3)
    m=bpy.data.meshes.new(name);m.from_pydata(vs,[],fs)
    for c in colors:m.materials.append(mat(c))
    m.polygons.foreach_set('material_index',ci);m.update()
    return obj(name,m,(x,y,z),parent)
INK='101D26';DARK='203643';STEEL='577079';PAPER='F7FAF1';ACC='CEFA35';MUTE='AAC3C2'
W=2.24
col=rig
move=pivot('Run • 64 m')
cd=bpy.data.cameras.new('32 m • parallel projection')
cd.type='ORTHO';cd.ortho_scale=32;cd.passepartout_alpha=1
cam=obj('CAM_Side_01',cd,(0,-45,0),move)
cam.rotation_euler=(pi/2,0,0);s.camera=cam
def motion(t):
    q=max(0,min(1,(min(t,4-t)-.4)/.8))
    v=.5-.5*cos(pi*q);a=sin(pi*q)*(1 if t<=2 else -1)
    dx=(q-sin(pi*q)/pi)*32/3
    x=dx if t<=1.2 else 64-dx if t>=2.8 else (t-.8)*80/3
    return x,v,a
def keys_x(o,fac):
    for f in range(1,242):
        o.location.x=fac*motion((f-1)/60)[0];key(o,'location',f,0)
keys_x(move,1)
move['Travel']='All four experiments inherit one distance curve. Camera, background and readout share that clock.'
move['Timing']='0.4 s rest / 0.8 s launch / 1.6 s cruise / 0.8 s brake / 0.4 s rest'
for label,f in [('Rest',1),('Launch',25),('Stretch',49),('Cruise',73),('Brake',169),('Squash',193),('Settle',217)]:
    s.timeline_markers.new(label,frame=f)
col=bg
far=pivot('Snow line • 1:4');keys_x(far,.75)
ridge=pivot('Foothills • 1:2');keys_x(ridge,.5)
posts=pivot('Guide posts • 1:2');keys_x(posts,.5)
track=pivot('Track • world space')
tops=[3.05,-5.2]
def mix(c1,c2,p):
    return ''.join('%02x'%round(int(c1[i:i+2],16)*(1-p)+int(c2[i:i+2],16)*p) for i in (0,2,4))
sky=Shapes();snow=Shapes();hill=Shapes();post=Shapes();ground=Shapes()
for z in tops:
    for i in range(56):
        sky.rect(mix('F8F5DF','B8DCDE',i/55),23,-18,z+i*.095,36,.096)
    for x in [-3.25,12.75]:
        sky.disk('FEFFF4',22,x,z+3.56,.744,n=80)
    def polygon(sh,h,y,dx,pts):sh.poly(h,y,[(dx+u,z+v) for u,v in pts])
    for j in range(-2,3):
        x=j*16
        f=lambda h,y,pts:polygon(snow,h,y,x,pts)
        f('A1C6C8',19,[(0,.15),(16,.15),(16,1.98),(14.6,2.15),(13.45,1.83),(12.2,2.55),(10,1.86),(8.1,2.67),(6.7,2.25),(3.55,3.74),(2.8,3.21),(1.82,2.85),(.8,2.12),(0,1.98)])
        f('8EB4B9',18.9,[(3.55,3.74),(4.08,2.82),(3.62,2.97),(4.18,2.15),(6.25,1.6),(6.7,2.25)])
        f('F7FCF0',18.8,[(2.04,2.93),(2.8,3.21),(3.55,3.74),(4.98,3.06),(4.2,3.14),(3.85,3.05),(3.49,3.29),(3.13,3.09),(2.87,3.14)])
        f('ECF6E9',18.8,[(7.52,2.5),(8.1,2.67),(8.79,2.37),(8.22,2.46),(7.98,2.42)])
        for xx,zz,ww in [(1.45,3.97,1.38),(5.93,3.64,1.95),(10.85,4.17,1.73),(14.6,2.87,1.14)]:
            snow.stripe('F0F8EC',20,x+xx,z+zz,ww,.057,.18)
            snow.stripe('F3F9EE',20,x+xx+.3,z+zz+.09,ww*.55,.036,.13)
    for j in range(-2,4):
        x=j*16
        polygon(hill,'71969B',17,x,[(0,.1),(16,.1),(16,1.74),(14.34,2.13),(12.46,1.59),(10.8,1.92),(8.74,1.38),(5.65,2.13),(3.64,1.66),(2.36,2.01),(1,1.57),(0,1.74)])
        polygon(hill,'648B90',16.8,x,[(0,.1),(16,.1),(16,1.19),(13.92,1.52),(12.22,1.35),(11,1.67),(7.85,1.02),(5.4,1.3),(3,1.08),(1.4,1.41),(0,1.19)])
        hill.rect('B5D4CD',16.6,x,z,16,1.08)
        hill.rect('D4E7DA',16.5,x,z+1.03,16,.05)
        for i in range(6):
            hill.stripe('D2E8DE',16.4,x+(.22+i*2.34),z+.59+(.17*i% .4),.55+.18*(i%3),.029,.1)
    for i in range(-6,15):
        x=4*i+.75
        post.rect(STEEL,8,x-.046,z+.32,.092,.67)
        post.rect(PAPER,7.8,x-.087,z+.79,.174,.36)
        post.rect(DARK,7.7,x-.087,z+.89,.174,.13)
    ground.rect('E4E9DF',6,-18,z-.02,101,.43)
    ground.rect('FCFCF0',5.8,-18,z+.35,101,.055)
    ground.rect('F6F5EA',5,-18,z-1.08,101,1.08)
    ground.rect(INK,4.9,-18,z-.093,101,.093)
    ground.rect('C9D8D1',4.9,-18,z-1.08,101,.07)
    ground.rect(DARK,4.8,-18,z-2.35,101,1.27)
    ground.rect('43606A',4.7,-18,z-1.14,101,.06)
    ground.rect('122531',4.7,-18,z-2.33,101,.29)
    for i in range(-5,22):
        x=4*i
        for k in range(3):ground.stripe(STEEL,4.7,x+.13*k,z-.69,.069,.265,.14)
        ground.rect('9BB2B1',4.75,x+.83,z-.58,2.75,.064)
        if i%2==0:
            for k in range(3):ground.stripe(ACC,4.6,x+.335*k,z-1.838,.18,.48,.244)
            ground.rect('4D6871',4.6,x+1.62,z-1.66,5.73,.112)
sky.flat('Sky & sun',move);snow.flat('Alpine skyline',far);hill.flat('Lake & hills',ridge)
post.flat('Distance posts',posts);ground.flat('Road surface',track)

def bot(n,base,px):
    ground=pivot(n+' • Ground',(px,0,base),move)
    body=pivot(n+' • Stretch',(0,0,0),ground)
    shell=block(n+' • Shell',body,W,W,1.92,.205,.092,0,0,W/2,
          ['172B37','3F5A65','263D4A','0B1720'])
    glass=block(n+' • Glass',body,1.79,1.01,.134,.165,.058,.04,-.997,1.23,
          ['091A24','0A1C27','10242E','39505A'])
    graphic=Shapes()
    graphic.poly('122732',-1.073,[(-.77,1.61),(-.67,1.665),(.15,1.665),(-.165,.802),(-.68,.802),(-.77,.875)])
    for x in (-.345,.45):
        graphic.poly('A5CD1F',-1.085,[(x+u,1.213+v) for u,v in rounded(.328,.389,.065)])
        graphic.poly(ACC,-1.091,[(x+u,1.24+v) for u,v in rounded(.328,.366,.065)])
        graphic.rect('E6FF84',-1.098,x-.112,1.356,.22,.032)
    for i in range(3):
        graphic.stripe('58737A',-1,-.233+.142*i,.346,.084,.183,.085)
    graphic.rect('354D56',-1,-.845,1.94,1.69,.037)
    graphic.flat(n+' • Optics',body)
    sh=Shapes()
    sh.disk('A6B7B4',-1.33,0,-.018,1.475,.129)
    sh.disk('708584',-1.34,0,-.022,1.185,.085)
    sh.disk('40575D',-1.36,0,-.025,.942,.065)
    sh.flat(n+' • Contact',body,(0,3.1,0))
    return body,ground
for n,label,base,px in [('00','Baseline',tops[0],-7.6),('01','Stretch',tops[0],8.4),('03','Secondary motion',tops[1],-7.6),('04','Dust trail',tops[1],8.4)]:
    col=group(n+'   /   '+label,panels)
    b,g=bot(n,base,px)
    if n=='01':
        b['Cue']='01 / Scale the visible shell about its ground pivot. The dark core changes before full speed.'
        for f in range(1,242):
            _,u,a=motion((f-1)/60)
            b.scale=(1+.14*u+.26*max(0,a)-.19*max(0,-a),1,1-.05*u-.12*a)
            key(b,'scale',f,0);key(b,'scale',f,2)
    if n=='03':
        root=pivot('03 • Socket',(0,0,W),g)
        block('03 • Connector',root,.35,.13,.38,.045,.027,0,0,.036,['243A49','405E6B',DARK,INK])
        rods=[];steps=10;length=1.94/steps
        for j in range(steps):
            stem=Shapes()
            stem.rect(INK,.0,-.041,-.016,.082,length+.033)
            stem.disk(INK,.0,0,length,.041,n=16)
            joint=stem.flat('03 • Link %02d'%(j+1),root if j==0 else rods[-1],(0,0,0 if j==0 else length))
            rods.append(joint)
        dot=Shapes();dot.disk(INK,0,0,0,.256);dot.disk(ACC,-.01,0,0,.136);dot.disk('EFFFAD',-.02,-.046,.05,.041)
        dot.flat('03 • Tip',rods[-1],(0,0,length))
        root['Cue']='03 / Ten fixed-length sections. Spring response to acceleration plus air drag. The head sweeps forward under braking.'
        vals=[0]*steps
        for f in range(1,242):
            _,u,a=motion((f-1)/60)
            target=max(-.92,min(.65,-.68*u-.62*a))
            last=0
            for j,stem in enumerate(rods):
                k=(j+.5)/steps
                vals[j]+=(target-vals[j])*(1-2**(-1/(60*(.032+.05*k))))
                theta=vals[j]*(.435+1.69*k)
                if f>217:theta*=.5+.5*cos(pi*min(1,(f-217)/21))
                stem.rotation_euler.y=theta-last;last=theta;key(stem,'rotation_euler',f,1)
    if n=='04':
        rand=random.Random(4753)
        pool=pivot('04 • Deposits',(0,0,base))
        pool['Cue']='04 / Distance-based emission from the rear contact. Fine dust rises and heavier grains arc down in world space.'
        shapes={}
        def particle(ink,label):
            if ink not in shapes:
                disk=Shapes();disk.disk(ink,0,0,0,1,n=24)
                p=disk.flat(label,pool);shapes[ink]=p.data
            else:p=obj(label,shapes[ink],par=pool)
            return p
        def when(x):
            l=.4;h=3.6
            for _ in range(29):
                m=(l+h)/2
                if motion(m)[0]<x:l=m
                else:h=m
            return (l+h)/2
        def spray(i,kind,ink,lifetime,zmax,size):
            dist=(i+.5)*.19*W
            t=when(dist)
            rear=px+dist-W/2
            end=min(t+lifetime,when(dist+6.95) if dist+6.95<64 else 4)
            p=particle(ink,'Dust • '+kind+' %03d'%i)
            p.location=(rear,1.33+rand.random()*1.1,0)
            for j in range(9):
                k=j/8
                tnow=t+(end-t)*k
                z=.052+zmax*(k**.87 if kind=='Puff' else 4*k*(1-k))
                rad=size*((sin(pi*k)**.62)*(.37+1.16*k) if kind=='Puff' else sin(pi*k)**.46)
                if j in (0,8):rad=0
                p.scale=(rad,1,rad*.912);p.location.z=z
                key(p,'location',1+60*tnow,2);key(p,'scale',1+60*tnow,0);key(p,'scale',1+60*tnow,2)
        for i in range(150):
            spray(i,'Puff',rand.choice(['81999B','92A8A5','6D888A','A9BBB7','CAD4C9']),.41+rand.random()*.03,rand.uniform(.53,1.71),rand.uniform(.155,.387))
            spray(i,'Grain',rand.choice(['253B45','485E63','537071']),rand.uniform(.127,.207),rand.uniform(.16,.49),rand.uniform(.03,.078))

col=hud
# Flat lettering converted to local meshes to keep this scene portable.
fontfiles, external_fonts = load_fonts()
def label(text,x,z,h,tint,face=0,align='L',depth=-9):
    cr=bpy.data.curves.new('Lettering','FONT')
    if fontfiles[face] is not None:
        cr.font=fontfiles[face]
    cr.body=text
    cr.space_character=1.1 if face==0 else 1.02
    cr.resolution_u=6
    tn=obj('Type',cr);dg=bpy.context.evaluated_depsgraph_get()
    mesh=bpy.data.meshes.new_from_object(tn.evaluated_get(dg))
    bpy.data.objects.remove(tn,do_unlink=True);bpy.data.curves.remove(cr)
    xx=[v.co.x for v in mesh.vertices];zz=[v.co.y for v in mesh.vertices]
    k=h/(max(zz)-min(zz))
    off=min(xx) if align=='L' else max(xx) if align=='R' else .5*(min(xx)+max(xx))
    for v in mesh.vertices:
        v.co=Vector(((v.co.x-off)*k,0,(v.co.y-(min(zz)+max(zz))*.5)*k))
    mesh.materials.append(mat(tint));mesh.update()
    return obj(text,mesh,(x,depth,z),move)
bars=Shapes()
bars.rect(INK,-7,-16.1,7.91,32.2,1.17)
bars.rect(INK,-7,-16.1,-.34,32.2,1.14)
bars.rect(INK,-7,-16.1,-9.1,32.2,1.62)
bars.rect(INK,-7.1,-.026,-7.86,.052,17)
for x,z,num,name in [(-16,8.45,'00','BASELINE'),(0,8.45,'01','STRETCH'),(-16,.20,'03','SECONDARY MOTION'),(0,.20,'04','DUST TRAIL')]:
    tint=MUTE if num=='00' else ACC
    for i in range(3):bars.stripe(tint,-7.4,x+.42+i*.166,z-.212,.094,.425,.204)
    label(num,x+1.37,z,.37,tint,1)
    label(name,x+2.39,z,.363,PAPER)
bars.rect('324853',-7.5,-.013,7.91,.026,1.15)
bars.rect('324853',-7.5,-.013,-.34,.026,1.14)
bars.flat('Panel dividers',move)
def livechoices(options,seq,space=1):
    for i,ob in enumerate(options):
        old=None
        for f,v in enumerate(seq,1):
            mode=(i==v)
            if mode!=old:
                if old is not None:key(ob,'scale',f-1)
                st=1 if mode else 0
                ob.scale=(st,st,st);key(ob,'scale',f);old=mode
phase=[0 if f<24 or f>=216 else 1 if f<72 else 2 if f<168 else 3 for f in range(240)]
livechoices([label(name,-12.13,-8.23,.342,PAPER) for name in ['REST','LAUNCH','CRUISE','BRAKE']],phase)
speeds=[round(96*motion(f/60)[1]) for f in range(240)]
for j in [0,1]:
    digit=[label(str(i),-15.32+.527*j,-8.218,.581,ACC,1,'C') for i in range(10)]
    livechoices(digit,[v//10 if j==0 else v%10 for v in speeds])
label('KM/H',-14.27,-8.24,.326,MUTE,1)
label('64 M',15.54,-8.24,.34,PAPER,1,'R')
a=-8.29;b=13.22
rail=Shapes();rail.rect('45616A',-7.4,a,-8.281,b-a,.095)
rail.rect('455D66',-7.4,-12.64,-8.59,.032,.71)
for i in range(17):
    x=a+(b-a)*i/16
    d=.133 if i%4==0 else .073
    rail.rect('6D868D',-7.35,x-.012,-8.234-d,.024,2*d)
rail.flat('Distance • 64 m',move)
fill=Shapes();fill.rect(ACC,-7.6,0,-.046,1,.095)
fill=fill.flat('Position • bar',move,(a,0,-8.234))
pin=Shapes();pin.disk(INK,-7.7,0,0,.204);pin.disk(ACC,-7.8,0,0,.141)
pin=pin.flat('Position • dot',move,(a,0,-8.234))
for f in range(1,242):
    x=motion((f-1)/60)[0]
    pin.location.x=a+(b-a)*x/64;fill.scale.x=(b-a)*x/64
    key(pin,'location',f,0);key(fill,'scale',f,0)
for ft in external_fonts:
    bpy.data.fonts.remove(ft)
for ob in s.objects:
    if ob.animation_data and ob.animation_data.action:
        act=ob.animation_data.action
        act.name='AN_'+ob.name
        for layer in act.layers:
            for strip in layer.strips:
                for bag in strip.channelbags:
                    for fc in bag.fcurves:
                        for p in fc.keyframe_points:
                            p.interpolation='CONSTANT' if ob.users_collection[0]==hud and ob not in [pin,fill] else 'BEZIER'
                        fc.update()
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active
            sp.shading.type='SOLID';setup(sp.shading)
            sp.overlay.show_overlays=False;sp.show_gizmo=False
            sp.region_3d.view_perspective='CAMERA'
            sp.region_3d.view_camera_zoom=11
        if area.type=='DOPESHEET_EDITOR':
            if hasattr(area.spaces.active,'show_markers'):area.spaces.active.show_markers=True
s.frame_set(49)
bpy.context.view_layer.objects.active=bpy.data.objects['01 • Stretch']
bpy.context.view_layer.objects.active.select_set(True)
bpy.context.view_layer.update()
s['Study']='Speed in Motion   /   01 Stretch, 03 Secondary motion, 04 Dust trail'
s['Playback']='Play in camera view. Compare frames 49 and 193 at 48 km/h. Use the timeline markers to inspect each phase.'
s['Source']='Original Blender recreation inspired by the Daniel Davis speed study and Speed in Motion v0.3'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(destination_file),compress=True)
