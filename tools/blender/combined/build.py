import bpy, math, random, os, sys
from mathutils import Vector
from math import pi, sin, cos, radians, sqrt, exp
from pathlib import Path
here=Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent))
from scene_io import output_path, load_fonts
import pilot
destination_file=output_path()
s=bpy.context.scene
# A standalone factory file. No dependency on a running session or external add-ons.
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
sys.path.insert(0,str(here))
from motion import *
import exercises
from mathutils import Euler,Quaternion
A=record(60,{1,2,3,4,6,8,10,11,13,14,15,16})
B=record(60,set())
master=s
def setup(sh):
    sh.light='FLAT';sh.color_type='MATERIAL'
    sh.show_shadows=False;sh.show_cavity=False;sh.show_specular_highlight=False
    sh.show_object_outline=False
def use(scene,name,w=800,h=356):
    global s,rig,bg,panels,hud,col
    s=scene
    s.name=name
    bpy.context.window.scene=s
    r=s.render
    try:r.engine='BLENDER_WORKBENCH'
    except TypeError as e:raise RuntimeError(str(e))
    r.resolution_x=w; r.resolution_y=h; r.resolution_percentage=100
    r.fps=60; s.frame_start=1; s.frame_end=240
    r.image_settings.file_format='PNG';r.image_settings.color_mode='RGB'; r.image_settings.compression=15
    r.filepath='//frames/Speed_'
    s.view_settings.view_transform='Standard'
    s.display.render_aa='8';s.display.viewport_aa='8'
    setup(s.display.shading)
    s.world=bpy.data.worlds.new('Ink')
    s.world.color=(.005,.009,.01)
    s.render.dither_intensity=.45
    s.unit_settings.system='METRIC'
    r.compositor_device='GPU'
    r.film_transparent=False;r.use_compositing=True
    s.render.sequencer_gl_preview='SOLID'
    for title,f in [('Rest',1),('Launch',25),('Stretch',49),('Cruise',73),('Apex',121),('Brake',169),('Squash',193),('Settle',217)]:s.timeline_markers.new(title,frame=f)
    s['Study']='Speed in Motion v0.3 / Daniel Davis speed study / 64 m in 4 s'
    col=rig=group('Camera & travel  /  '+name[:2])
    bg=group('Alpine pass  /  '+name[:2])
    panels=group('Subject  /  '+name[:2])
    hud=group('Effects  /  '+name[:2])
    return scene
def group(name,parent=None):
    c=bpy.data.collections.new(name)
    (parent or s.collection).children.link(c)
    return c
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
            ci.append((1 if light>.57 else 2 if light>0 else 3) if j!=1 else (1 if vs[a][2]>.49*h else 3))
    m=bpy.data.meshes.new(name);m.from_pydata(vs,[],fs)
    for c in colors:m.materials.append(mat(c))
    m.polygons.foreach_set('material_index',ci);m.update()
    return obj(name,m,(x,y,z),parent)
INK='101D26';DARK='203643';STEEL='577079';PAPER='F7FAF1';ACC='D1FA2E';MUTE='AAC3C2'
W=2.24
def mix(c1,c2,p):
    return ''.join('%02x'%round(int(c1[i:i+2],16)*(1-p)+int(c2[i:i+2],16)*p) for i in (0,2,4))
def bot(n,base,px,chase=False,constant=False):
    ground=pivot(n+' • Ground',(px,0,base),move)
    body=pivot(n+' • Stretch',(0,0,0),ground)
    pilot.create(n,body,block,Shapes,rounded,pivot,key,ACC,chase,constant)
    sh=Shapes()
    # A tight occlusion line shares the shell's bottom edge, even under stretch.
    sh.disk('43565B',-1.33,0,-.03,1.175,.043)
    sh.disk('0B1720',-1.36,0,-.008,1.036,.04)
    sh.flat(n+' • Contact',body,(0,3.1,0))
    return body,ground

def filters(title,stream):
    t=bpy.data.node_groups.new(title,'CompositorNodeTree')
    s.compositing_node_group=t
    t.interface.new_socket(name='Image',in_out='OUTPUT',socket_type='NodeSocketColor')
    def node(kind,label,x,y):
        n=t.nodes.new(kind);n.name=label;n.label=label;n.location=(x,y);n.width=172
        return n
    def wire(a,b):
        if isinstance(a,bpy.types.NodeSocket):t.links.new(a,b)
        elif callable(a):
            for f,q in enumerate(stream,1):
                b.default_value=a(q)
                key(b,'default_value',f)
        else:b.default_value=a
    def calc(op,a,b,x,y,name,cap=False):
        n=node('ShaderNodeMath',name,x,y);n.operation=op;n.use_clamp=cap
        wire(a,n.inputs[0]);wire(b,n.inputs[1])
        return n.outputs[0]
    def blend(src,dst,amount,x,y):
        n=node('ShaderNodeMix','Blend',x,y);n.data_type='RGBA'
        wire(amount,n.inputs[0]);wire(src,n.inputs[6]);wire(dst,n.inputs[7])
        return n.outputs[2]
    src=node('CompositorNodeRLayers','Beauty',-1100,400);src.scene=s
    image=src.outputs[0]
    coord=node('CompositorNodeImageCoordinates','Image coordinates',-1080,0)
    wire(image,coord.inputs[0])
    sep=node('ShaderNodeSeparateXYZ','Screen UV',-850,0);wire(coord.outputs['Normalized'],sep.inputs[0])
    x,y=sep.outputs[0],sep.outputs[1]
    if title.startswith('02'):
        dx=calc('SUBTRACT',lambda q:.525+(q[8]-.484*W*q[1])/16,x,-610,20,'Rear contact')
        ramp=calc('MULTIPLY',dx,lambda q:16/max(.005,q[2]),-400,20,'Trail width')
        inv=calc('SUBTRACT',1,ramp,-185,20,'Fade by distance',True)
        mx=calc('GREATER_THAN',dx,0,-400,-180,'Protect shell')
        mix1=calc('MULTIPLY',mx,inv,35,20,'Back edge')
        my=calc('GREATER_THAN',y,(3.56-1.36)/7.12,-400,-400,'Above asphalt')
        my2=calc('LESS_THAN',y,lambda q:(3.56-1.44+q['h']*W)/7.12,-400,-610,'Below roof')
        mix2=calc('MULTIPLY',my,my2,-170,-420,'Visible silhouette')
        mask=calc('MULTIPLY',mix1,mix2,255,-200,'Local mask')
        strength=calc('MULTIPLY',mask,lambda q:.84*min(1,q['u']*6),480,-150,'In motion')
        output=blend(image,(*rgb(INK),1),strength,716,400)
    else:
        d=calc('SUBTRACT',x,.5,-615,-40,'Center line')
        d=calc('ABSOLUTE',d,0,-400,-40,'Distance from center')
        d=calc('SUBTRACT',d,.16,-175,-40,'Central protection')
        d=calc('MULTIPLY',d,4.15,40,-40,'Soft edge falloff',True)
        fac=calc('MULTIPLY',d,lambda q:.97*q[16],250,-40,'Speed mask')
        blur=node('CompositorNodeDBlur','16  /  Zoom along road',-400,410)
        wire(image,blur.inputs[0]);blur.inputs['Samples'].default_value=5
        wire(lambda q:1+.145*q[16],blur.inputs['Scale'])
        wire(lambda q:(.5+.12*sin(bearing(q['s'])),.681),blur.inputs['Center'])
        output=blend(image,blur.outputs[0],fac,510,395)
    end=node('NodeGroupOutput','Final',955,400);wire(output,end.inputs[0])
    return t

def side(treated,cue=None):
    global col,move
    name='B2   /   Combined 2D' if treated else 'A2   /   Baseline 2D'
    if cue is not None:
        name=f'T{cue:02}   /   '+exercises.TITLES[cue]
    n=name.split()[0]
    q=(A if treated else B) if cue is None else record(60,{cue} & {1,2,3,4,6,8})
    sc=use(bpy.data.scenes.new(name),name)
    if cue is not None:sc['Technique']=cue
    move=pivot(n+(' • 64 m' if cue is None else ' • Run'))
    follow=pivot(n+' • Follow')
    rail=pivot(n+' • 06 Near rail')
    cd=bpy.data.cameras.new(n+' • side');cd.type='ORTHO';cd.ortho_scale=16;cd.passepartout_alpha=1
    cam=obj('CAM_Side_'+n,cd,(-.4,-45,0),follow)
    cam.rotation_euler=(pi/2,0,0);s.camera=cam
    def keys_x(obj,factor):
        for f,m in enumerate(q,1):
            obj.location.x=(m['s']-m[8])*factor;key(obj,'location',f,0)
    keys_x(follow,1)
    if (treated and cue is None) or cue==6:keys_x(rail,-1)
    for f,m in enumerate(q,1):
        move.location.x=m['s'];key(move,'location',f,0)
    col=bg
    far=pivot('Snow line • 1:4');keys_x(far,.75)
    ridge=pivot('Foothills • 1:2');keys_x(ridge,.5)
    posts=pivot('Guide posts • 1:2');keys_x(posts,.5)
    track=pivot('Track • world space')
    tops=[-1.4]
    def mix(c1,c2,p):
        return ''.join('%02x'%round(int(c1[i:i+2],16)*(1-p)+int(c2[i:i+2],16)*p) for i in (0,2,4))
    sky=Shapes();snow=Shapes();hill=Shapes();post=Shapes();ground=Shapes();near=Shapes()
    for z in tops:
        for i in range(56):
            sky.rect(mix('FFF6D8','97D7DB',i/55),23,-18,z+i*.095,36,.096)
        for x in [4.75]:
            sky.disk('FEFFF4',22,x,z+3.56,.744,n=80)
        def polygon(sh,h,y,dx,pts):sh.poly(h,y,[(dx+u,z+v) for u,v in pts])
        for j in range(-2,4):
            x=j*16-8
            f=lambda h,y,pts:polygon(snow,h,y,x,pts)
            f('86B8C0',19,[(0,.15),(16,.15),(16,1.98),(14.6,2.15),(13.45,1.83),(12.2,2.55),(10,1.86),(8.1,2.67),(6.7,2.25),(3.55,3.74),(2.8,3.21),(1.82,2.85),(.8,2.12),(0,1.98)])
            f('699FAD',18.9,[(3.55,3.74),(4.08,2.82),(3.62,2.97),(4.18,2.15),(6.25,1.6),(6.7,2.25)])
            f('F7FCF0',18.8,[(2.04,2.93),(2.8,3.21),(3.55,3.74),(4.98,3.06),(4.2,3.14),(3.85,3.05),(3.49,3.29),(3.13,3.09),(2.87,3.14)])
            f('ECF6E9',18.8,[(7.52,2.5),(8.1,2.67),(8.79,2.37),(8.22,2.46),(7.98,2.42)])
            for xx,zz,ww in [(1.45,3.97,1.38),(5.93,3.64,1.95),(10.85,4.17,1.73),(14.6,2.87,1.14)]:
                snow.stripe('F0F8EC',20,x+xx,z+zz,ww,.057,.18)
                snow.stripe('F3F9EE',20,x+xx+.3,z+zz+.09,ww*.55,.036,.13)
        for j in range(-2,4):
            x=j*16-8
            polygon(hill,'527F91',17,x,[(0,.1),(16,.1),(16,1.74),(14.34,2.13),(12.46,1.59),(10.8,1.92),(8.74,1.38),(5.65,2.13),(3.64,1.66),(2.36,2.01),(1,1.57),(0,1.74)])
            polygon(hill,'406979',16.8,x,[(0,.1),(16,.1),(16,1.19),(13.92,1.52),(12.22,1.35),(11,1.67),(7.85,1.02),(5.4,1.3),(3,1.08),(1.4,1.41),(0,1.19)])
            hill.rect('84BCBC',16.6,x,z,16,1.08)
            hill.rect('D4E7DA',16.5,x,z+1.03,16,.05)
            for i in range(6):
                hill.stripe('D7EFDD',16.4,x+(.22+i*2.34),z+.59+(.17*i% .4),.55+.18*(i%3),.029,.1)
        for i in range(-6,15):
            x=4*i+.75
            cap='EC991A' if i%4==0 else '137D7A'
            post.rect('173744',8,x-.154,z+.32,.308,.78)
            post.rect('7DB5B2',7.9,x-.154,z+.48,.308,.52)
            post.rect('B6D6CE',7.8,x-.154,z+.48,.226,.52)
            post.rect(PAPER,7.7,x-.154,z+.898,.308,.205)
            post.rect(cap,7.6,x-.154,z+.987,.308,.149)
        ground.rect('E4E9DF',6,-18,z-.02,101,.43)
        ground.rect('FCFCF0',5.8,-18,z+.35,101,.055)
        ground.rect('F6F5EA',5,-18,z-1.08,101,1.08)
        ground.rect(INK,4.9,-18,z-.093,101,.093)
        ground.rect('C9D8D1',4.9,-18,z-1.08,101,.07)
        near.rect(DARK,4.8,-18,z-2.35,180,1.27)
        near.rect('43606A',4.7,-18,z-1.14,180,.06)
        near.rect('122531',4.7,-18,z-2.33,180,.29)
        for i in range(-5,39):
            x=4*i
            for k in range(3):ground.stripe(STEEL,4.7,x+.13*k,z-.69,.069,.265,.14)
            ground.rect('9BB2B1',4.75,x+.83,z-.58,2.75,.064)
            if i%2==0:
                for k in range(3):near.stripe(ACC,4.6,x+.335*k,z-1.838,.18,.48,.244)
                near.rect('4D6871',4.6,x+1.62,z-1.66,5.73,.112)
    sky.flat('Sky & sun',follow);snow.flat('Alpine skyline',far);hill.flat('Lake & hills',ridge)
    post.flat('Distance posts',posts);ground.flat('Road surface',track)

    near.flat(n+' • Reflectors',rail)
    col=panels
    base=-1.4;px=0
    if cue==5:
        exercises.wheel(move,base,q,pivot,Shapes,key)
        return sc
    b,g=bot(n,base,px)
    if cue==7:exercises.wake(base,q,Shapes,key)
    if (treated and cue is None) or cue==1:
        for f,m in enumerate(q,1):
            b.scale=(m[1],1,m['h'])
            key(b,'scale',f,0);key(b,'scale',f,2)
    if cue in (None,3):
        root=pivot(n+' • Socket',(0,0,W),g)
        block(n+' • Connector',root,.35,.13,.38,.045,.027,0,0,.036,['243A49','405E6B',DARK,INK])
        rods=[];steps=10;length=1.94/steps
        for j in range(steps):
            stem=Shapes()
            stem.rect(INK,.0,-.041,-.016,.082,length+.033)
            stem.disk(INK,.0,0,length,.041,n=16)
            joint=stem.flat(n+' • Link %02d'%(j+1),root if j==0 else rods[-1],(0,0,0 if j==0 else length))
            rods.append(joint)
        dot=Shapes();dot.disk(INK,0,0,0,.256);dot.disk(ACC,-.01,0,0,.136);dot.disk('EFFFAD',-.02,-.046,.05,.041)
        dot.flat(n+' • Tip',rods[-1],(0,0,length))
        root['Cue']='03 / Ten fixed-length sections. Spring response to acceleration plus air drag. The head sweeps forward under braking.'

        for f,m in enumerate(q,1):
            root.location.z=W*m['h'];key(root,'location',f,2)
            for j,stem in enumerate(rods):
                stem.rotation_euler.y=m[3]*(.447 if j==0 else .182)
                key(stem,'rotation_euler',f,1)
    if (treated and cue is None) or cue in (4,8):
        col=hud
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
            if cue==8 and dist<160/3:return
            rear=px+dist-W*(width(t) if cue is None else 1)/2
            end=min(t+lifetime,3.995)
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
            spray(i,'Puff',rand.choice(['72979C','92A8A5','568286','A9BBB7','CEE0D2']),.41+rand.random()*.03,rand.uniform(.53,1.71),rand.uniform(.155,.387))
            spray(i,'Grain',rand.choice(['253B45','485E63','537071']),rand.uniform(.127,.207),rand.uniform(.16,.49),rand.uniform(.03,.078))


    if (treated and cue is None) or cue==8:
        mark=Shapes();mark.rect('53666C',2.39,0,-.096,1,.084);mark.rect('1D3035',2.38,0,-.033,1,.048)
        mark=mark.flat('08 • Brake contact',None,(160/3,0,base))
        for f,m in enumerate(q,1):
            mark.scale.x=max(0,m['s']-160/3);key(mark,'scale',f,0)
    if (treated and cue is None) or cue==2:
        filters('02  /  Directional smear',q)
    return sc
s2a=side(False)
s2b=side(True)

# Arc-length parameterization in metres. One left/right pair closes every 64 m.
pos=[Vector((0,0,0))]
for i in range(2048):
    ang=bearing((i+.5)/32)
    pos.append(pos[-1]+Vector((sin(ang),cos(ang),0))/32)
def route(d):
    k=floor(d/64)
    l=(d-64*k)*32
    i=min(2047,int(l))
    return pos[-1]*k+pos[i].lerp(pos[i+1],l-i)
def curved_cross(d,x,z):
    a=bearing(d)
    return route(d)+Vector((x*cos(a),-x*sin(a),z))
def chase(treated,cue=None):
    global col,move
    name='B3   /   Combined 3D' if treated else 'A3   /   Baseline 3D'
    if cue is not None:
        name=f'T{cue:02}   /   '+exercises.TITLES[cue]
    n=name.split()[0]
    sc=use(bpy.data.scenes.new(name),name)
    if cue:sc['Technique']=cue
    steady=cue in exercises.FIXED
    span=160/3 if steady else 64
    stream=(A if treated else B) if cue is None else record(60,{cue} & {10,11,13,14,15,16})
    if steady:
        stream=exercises.fixed_stream(stream)
        sc['Study']='Constant speed reference / 48 km/h / 4 s'
        sc.timeline_markers.clear()
    def cross(d,x,z):
        return Vector((x,d,z)) if steady else curved_cross(d,x,z)
    col=bg
    # Far planes use a wide overdraw margin for the roll and zoom.
    horizon=pivot(n+' • Horizon')
    sky=Shapes()
    for i in range(64):
        sky.rect(mix('FEF8D9','93D6DF',i/63),151,-245,-2+i*.9,490,.94)
    sky.rect('93D6DF',151.2,-320,54,640,160)
    sky.rect('83C5C5',150,-245,-120,490,120.02)
    sky.disk('FEFFF3',149,77,21,7.8,n=76)
    for rep in range(-2,3):
        dx=128*rep
        def farpoly(h,y,vs):sky.poly(h,y,[(x+dx,z) for x,z in vs])
        farpoly('81B7C2',148,[(-64,0),(64,0),(64,9),(50,18),(37,11),(26,12),(16,8),(4,9),(-15,16),(-35,24),(-45,18),(-54,14),(-64,9)])
        farpoly('5993A4',147.8,[(-35,24),(-30,17),(-33,18),(-28,12),(-9,10),(-15,16)])
        farpoly('FCFCEF',147.3,[(-48,16.66),(-45,18),(-35,24),(-19,17.6),(-29,18.9),(-30,18.55),(-35.5,20.6),(-41,18.35),(-42,18.9)])
        farpoly('FFFEEE',147.2,[(44,14.77),(50,18),(56.6,13.75),(50,15.63),(48.3,14.93)])
        farpoly('457384',146,[(-64,0),(64,0),(64,3),(56,5.1),(43,4.2),(30,8.8),(15,6.3),(7,7),(-11,4),(-24,8.9),(-32,7),(-48,9.8),(-64,3)])
        for xx,zz,ww in [(1.45,20,10.38),(-50,29,24),(-17,24.7,13.2),(37,26.7,9.1)]:
            sky.stripe('F0F8EC',148.3,dx+xx,zz,ww,.445,1.9)
            sky.stripe('F3F9EE',148.3,dx+xx+2.4,zz+.69,ww*.6,.29,1.06)
    sky.flat(n+' • Snow & water',horizon)
    def surf(g,color,vs):
        j=len(g.v);g.v.extend(vs)
        g.f.append(tuple(range(j,len(g.v))));g.c.append(color)
    road=Shapes();rails=Shapes();posts=Shapes()
    def ribbon(sh,h,d1,d2,x1,z1,x2,z2):
        cnt=ceil((d2-d1)/.5)
        pts=[(cross(d,x1,z1),cross(d,x2,z2)) for d in [d1+(d2-d1)*j/cnt for j in range(cnt+1)]]
        for (p,q),(a,b) in zip(pts,pts[1:]):surf(sh,h,[p,q,b,a])
    ribbon(road,'405A69',-16,224,-4.28,0,4.28,0)
    for sg in (-1,1):
        def deck(h,d1,d2,x1,x2,z):
            ribbon(road,h,d1,d2,x1*sg,z,x2*sg,z)
        deck(PAPER,-16,224,3.65,3.99,.008)
        deck('86A09F',-16,224,4,4.3,.007)
        for z0,z1,h in [(0,.095,INK),(.095,.48,'8EABAE'),(.48,.71,PAPER)]:
            ribbon(rails,h,-16,224,4.22*sg,z0,4.22*sg,z1)
        ribbon(rails,'DBE8DE',-16,224,4.22*sg,.71,4.46*sg,.71)
        for j in range(-6,93):
            a=j*span/20
            deck(INK,a,a+1.54,3.65,3.99,.019)
        for j in range(-3,52):
            a=j*span/12+1.18
            deck('ACC2BF',a,a+2.47,1.165,1.253,.014)
            deck(PAPER,a,a+.38,2.74,3.34,.018)
            def column(col,z0,z1):
                bot=[cross(a+dd,(4.23+x)*sg,z0) for dd,x in [(-.106,-.111),(-.106,.111),(.106,.111),(.106,-.111)]]
                top=[p+Vector((0,0,z1-z0)) for p in bot]
                for i in range(4):surf(posts,col,[bot[i-1],bot[i],top[i],top[i-1]])
                surf(posts,col,top)
            for h,low,high in [(INK,.004,.32),('7EB5B1',.32,1.32),('B9D8D1',1.32,1.5),
                               (PAPER,1.5,1.72),(INK,1.72,1.78),
                               ('ED9B1A' if j%4==0 else '148988',1.78,2.13),(INK,2.13,2.22)]:
                column(h,low,high)
            if j%4==0 and cue!=17:
                # A narrow flag marks each quarter-sector and repeats with the run.
                column('163641',2.22,3.04)
                surf(posts,'F09A19',[cross(a,4.24*sg,3.02),cross(a,4.94*sg,2.79),cross(a,4.24*sg,2.55)])
        exercises.lane_exercise(cue,span,deck,rails,sg)
    road.flat(n+' • Asphalt & markings');rails.flat(n+' • Rails');posts.flat(n+' • Reflective posts')
    col=panels
    if cue in (18,19):exercises.traffic(cue,stream,pivot,block,Shapes,key)
    move=pivot(n+(' • 64 m' if cue is None else ' • Run'))
    body,base=bot(n,0,0,chase=True,constant=steady)
    body.scale=(.686,)*3
    shadow=bpy.data.objects[n+' • Contact']
    shadow.hide_render=True;shadow.hide_viewport=True
    tile=Shapes()
    for z,w,d,h in [(.012,.806,.72,'384D58'),(.016,.773,.687,'243C48'),(.02,.74,.659,'172B37')]:
        surf(tile,h,[(-w,-d,z),(w,-d,z),(w,d,z),(-w,d,z)])
    tile.flat(n+' • Footprint',move)
    col=rig
    cd=bpy.data.cameras.new(n+' • 10 Lens');cd.passepartout_alpha=1
    cd.sensor_width=36;cd.clip_start=.04;cd.clip_end=300
    yaw=pivot(n+' • Aim')
    boom=pivot(n+' • 11 Follow',(0,-6.75,2.2),yaw)
    pitch=pivot(n+' • Pitch',(0,0,0),boom);pitch.rotation_euler.x=pi/2-.144
    bank=pivot(n+' • 15 Roll',(0,0,0),pitch)
    cam=obj('CAM_Chase_'+n,cd,(0,0,0),bank);s.camera=cam
    cam['Cue']='Small local shifts at 5.25 and 6.5 Hz. The camera roll and lens have separate curves.'
    col=hud
    has_rays=(treated and cue is None) or cue==13
    if has_rays:
        streak=pivot('13 • Lens plane',(0,0,-.75),cam)
        rng=random.Random(881)
        rays=[]
        for j in range(48):
            az=tau*(j+.37*rng.random())/48
            kx,ky=cos(az),sin(az)
            den=max(abs(kx),abs(ky))
            c=ACC if j%4==0 else ('274049' if ky>.06 else 'F6F9EF')
            geom=bpy.data.meshes.new('Tapered ray')
            geom.from_pydata([(0,0,0),(1,.5,0),(1,-.5,0)],[],[(0,1,2)])
            geom.materials.append(mat(c));geom.update()
            ray=obj('13 • Stroke %02d'%j,geom,(0,0,0),streak)
            rays.append((ray,kx/den,ky/den,rng.random(),rng.uniform(.032,.074)))
    if (treated and cue is None) or cue==16:
        filters('16  /  Peripheral streak blur',stream)
    for f,q in enumerate(stream,1):
        d=q['s'];t=q['t'];alpha=0 if steady else bearing(d)
        loc=Vector((0,d,0)) if steady else route(d)
        if cue==9:
            boom.location.z=2.2-1.39*q['u']
            pitch.rotation_euler.x=pi/2-.144+.178*q['u']
            key(boom,'location',f,2)
            key(pitch,'rotation_euler',f,0)
        for ob in [move,yaw,horizon]:
            ob.location=loc;key(ob,'location',f)
        move.rotation_euler.z=-alpha;key(move,'rotation_euler',f,2)
        yaw.rotation_euler.z=-.66*alpha;key(yaw,'rotation_euler',f,2)
        boom.location.y=-6.75-q[11];key(boom,'location',f,1)
        field=radians(81+q[10]);cd.lens=18/tan(field/2);key(cd,'lens',f)
        bank.rotation_euler.z=radians(q[15]);key(bank,'rotation_euler',f,2)
        cam.location.x=.043*q[14]*sin(tau*5.25*t);cam.location.y=.045*q[14]*sin(tau*6.5*t+.3)
        key(cam,'location',f,0);key(cam,'location',f,1)
        if not has_rays:continue
        rw=1.5*tan(field/2)
        streak.scale=(rw,rw,rw);key(streak,'scale',f)
        fx=tan(.34*alpha)/(2*tan(field*.5)*cos(.144));fy=tan(.144)/(2*tan(field*.5))
        rot=bank.rotation_euler.z
        fx,fy=fx*cos(rot)+fy*sin(rot),fy*cos(rot)-fx*sin(rot)
        for ray,sx,sy,offset,length in rays:
            p=(4*d/64+offset)%1
            rr=.565+.51*p
            xx=.512*rr*sx;yy=fy+(.236-copysign(fy,sy))*sy*rr
            dx,dy=xx-fx,yy-fy;size=sqrt(dx*dx+dy*dy)
            fade=min(1,4.2*min(p,1-p))
            ray.location=(xx,yy,0)
            ray.rotation_euler.z=atan2(dy,dx)
            ray.scale=(q[13]*length*fade**.35,.00365*fade*q[13],1)
            key(ray,'location',f,0);key(ray,'location',f,1);key(ray,'rotation_euler',f,2)
            key(ray,'scale',f,0);key(ray,'scale',f,1)
    return sc
s3a=chase(False)
s3b=chase(True)

nav=use(bpy.data.scenes.new('Clock'),'D   /   Instruments',1600,900)
move=pivot('Display')
cd=bpy.data.cameras.new('Speedometer');cd.type='ORTHO';cd.ortho_scale=32
cam=obj('CAM_HUD_center',cd,(0,-45,0),move)
cam.rotation_euler=(pi/2,0,0);s.camera=cam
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

for x,z,num,name in [(-16,8.45,'','BASELINE  2D'),(0,8.45,'09','COMBINED  2D'),(-16,.2,'','BASELINE  3D'),(0,.20,'21','COMBINED  3D')]:
    tint=MUTE if not num else ACC
    for i in range(3):bars.stripe(tint,-7.4,x+.42+i*.166,z-.212,.094,.425,.204)
    label(name,x+1.36,z,.38,PAPER if not num else ACC)
    if num:label('PANEL '+num,x+15.53,z,.281,MUTE,1,'R')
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

for ob in bpy.data.objects:
    if ob.animation_data and ob.animation_data.action:
        act=ob.animation_data.action
        act.name='AN_'+ob.name
        if ob.users_collection[0]==hud and ob not in [pin,fill]:
            for layer in act.layers:
                for strip in layer.strips:
                    for bag in strip.channelbags:
                        for fc in bag.fcurves:
                            for p in fc.keyframe_points:p.interpolation='CONSTANT'
                            fc.update()
use(master,'00   /   Side by side',1600,900)
m=master
m.frame_end=240
m.render.image_settings.compression=8
m.render.fps=60
m.sync_mode='FRAME_DROP'
m.render.filepath='//frames/combo-'
e=m.sequence_editor_create()
for k,(scene,x,y) in enumerate([(nav,0,0),(s2a,-401,218),(s2b,401,218),(s3a,-401,-195),(s3b,401,-195)],1):
    o=e.strips.new_scene(scene.name,scene,k,1)
    o.transform.offset_x=x;o.transform.offset_y=y
    o.select=False
    o.use_annotations=False
    e.channels[k].name=scene.name
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        sp=area.spaces.active
        sp.shading.type='SOLID';setup(sp.shading)
        sp.overlay.show_overlays=False;sp.show_gizmo=False
        sp.region_3d.view_perspective='CAMERA';sp.region_3d.view_camera_zoom=9
        sp.show_region_ui=False;sp.show_region_toolbar=False
        area.type='SEQUENCE_EDITOR'
        v=area.spaces.active;v.view_type='PREVIEW';v.show_region_ui=False
        if hasattr(v,'show_region_toolbar'):v.show_region_toolbar=False
        if hasattr(v,'show_overlays'):v.show_overlays=False
for scr in bpy.data.screens:
    for area in scr.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active
            sp.shading.type='SOLID';setup(sp.shading)
            sp.region_3d.view_perspective='CAMERA';sp.region_3d.view_camera_zoom=11
            sp.overlay.show_overlays=False
bpy.context.workspace.name='Comparison'
bpy.data.workspaces['Modeling'].name='Edit shots'
m['Playback']='Space for side-by-side preview. F12 evaluates the smear and peripheral blur. Switch to Edit shots and choose A2, B2, A3 or B3 for geometry and camera animation.'
note=bpy.data.texts.new('About the comparison')
note.write("""Speed in Motion    /    09 + 21
Original Blender interpretation of the Daniel Davis study
https://lnkd.in/p/dqAuU93s

Play in Comparison. The MP4 or F12 render includes both compositor effects.
For geometry, use Edit shots and select an individual scene in the top bar.
Each scene runs from frame 1 to 240 at 60 fps. One pass is 64 m.
The marker at frame 49 shows 48 km/h on launch, frame 193 shows 48 km/h on braking.

A2 and B2   /   Orthographic side view
01    Acceleration drives the shape. The base stays on the track.
02    A local compositor mask adds a soft trail behind the moving shell.
03    Ten linked antenna sections respond to speed and acceleration.
04    World-space dust and grains spawn at successive rear contacts.
06    The nearest rail crosses at twice the ground rate.
08    The camera trails the braking body. Skid marks stay on the road.

A3 and B3   /   Perspective chase
10    Lens widens from 81 to 90 degrees horizontally.
11    Follow distance grows from 6.75 m to 8.10 m.
13    Radial strokes track the projected direction of travel.
14    Independent shake offsets sit on the camera.
15    The signed road curvature controls roll.
16    A soft screen mask limits directional blur to the edges.

Workbench uses flat materials and the Standard color transform. Compositor groups
belong to B2 and B3. The shots share timing, with separate camera rigs.

Use Edit shots and choose T01 through T19 for each cue in isolation.
T00, T12 and T17 through T19 hold 48 km/h on a straight.
The other runs retain the 64 m route. The visor uses native keyframes.
Only T05 replaces the pilot with a wheel to isolate its rotating spokes.
""")
# One camera shot per cue. Preserve the board as the opening view.
for i in range(20):
    if 1<=i<=8:
        shot=side(True,i)
    else:
        shot=chase(True,i)
    shot.render.filepath=f'//frames/T{i:02}_'
    shot.frame_set(105)
    print('Built',shot.name,flush=True)
bpy.context.window.scene=master
for sc in (s2a,s2b,s3a,s3b,nav,m):sc.frame_set(105)
bpy.context.view_layer.update()
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(destination_file),compress=True)
