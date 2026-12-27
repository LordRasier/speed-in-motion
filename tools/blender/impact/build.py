"""Build the 01B vertical squash example. Both lanes use the same foot path."""
import bpy,math,sys
from math import pi,cos,sin,sqrt,atan2
from pathlib import Path
from mathutils import Vector
sys.path.insert(0,str(Path(__file__).resolve().parent.parent))
import pilot
from scene_io import load_fonts,output_path
destination=output_path()
bpy.ops.wm.read_factory_settings(use_empty=True)
fontfiles,external=load_fonts()

def pose(t,treated):
    # t is seconds since the end of the opening hold. Positive Z points up.
    x=5+2.2*min(t,1.92)
    y=max(0.,3.2-5*t*t)
    # At exact touchdown, a floating-point remainder must not extend flight.
    if y<1e-8:y=0.
    x2=5+2.2*min(t+1/120,1.92)
    y2=max(0.,3.2-5*(t+1/120)**2)
    vx,vy=(x2-x)*120,(y2-y)*120
    age=max(0.,t-.8)
    pulse=.38*sin(pi*min(1,age/.42))*math.exp(-1.8*age)
    return dict(x=x,y=y,vx=vx,vy=vy,speed=math.hypot(vx,vy),angle=0,
                on=y==0,floor=0,gap=y,height=1-pulse if treated else 1,
                action='READY' if t==0 else 'DROP' if y>0 else 'LANDED')

study=dict(title='Impact Absorption',left='Rigid landing',right='Damped compression',
           detail='Watch the shell compress against a fixed contact point on frame 37.',
           axis='height',units='SHELL   /   H',
           lanes=[[pose(max(0,i/30-.4),b) for i in range(120)] for b in (False,True)])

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
def label(text,x,z,h,tint,face=0,align='L',depth=-9,width=16):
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
    k=min(h/(max(zz)-min(zz)),width/(max(xx)-min(xx)))
    off=min(xx) if align=='L' else max(xx) if align=='R' else .5*(min(xx)+max(xx))
    mid=.5*(min(zz)+max(zz))
    for v in mesh.vertices:
        v.co=Vector(((v.co.x-off)*k,0,(v.co.y-mid)*k))
    mesh.materials.append(mat(tint));mesh.update()
    return obj(text,mesh,(x,depth,z),None)

INK='101F2A';NAVY='1E3543';ICE='D8F4F0';WHITE='FFFEEF';YELLOW='FFBD55';LIME='D2FA32'
def line(sh,c,d,x,z,a,b,w):
    k=w*.5/max(.00001,math.hypot(b-z,a-x))
    p=(b-z)*k;q=(a-x)*k
    sh.poly(c,d,[(x+p,z-q),(a+p,b-q),(a-p,b+q),(x-p,z+q)])
def badge(sh,x,z,w,t,color=INK,depth=-7):
    sh.poly(color,depth,[(x,z),(x+w-.155,z),(x+w,z+t),(x+.155,z+t)])
def slash(sh,x,z,h,c,d=-7):
    for i in range(3):sh.stripe(c,d,x+i*h*.45,z,h*.24,h,h*.46)
def setup(sh):
    sh.light='FLAT';sh.color_type='MATERIAL'
    sh.show_shadows=False;sh.show_cavity=False;sh.show_specular_highlight=False;sh.show_object_outline=False
def setup_scene(d):
    global col,s
    s=bpy.context.scene
    s.name='01B   '+d['title'];bpy.context.window.scene=s
    col=group('01  •  Frame')
    r=s.render;r.engine='BLENDER_WORKBENCH';r.resolution_x=896;r.resolution_y=840;r.resolution_percentage=100
    r.fps=30;s.frame_start=1;s.frame_end=120;r.filepath='//frames/01B/f####'
    r.image_settings.file_format='PNG';r.image_settings.color_mode='RGB';r.image_settings.compression=2
    s.view_settings.view_transform='Standard';s.display.render_aa='5';s.display.viewport_aa='5'
    setup(s.display.shading)
    s.world=bpy.data.worlds.new('Slate');s.world.color=rgb(INK)
    r.dither_intensity=0;r.film_transparent=False;r.use_compositing=False
    cam=bpy.data.cameras.new('Orthographic / H');cam.type='ORTHO';cam.ortho_scale=16;cam.passepartout_alpha=1
    s.camera=obj('Track',cam,(8,-39,7.5));s.camera.rotation_euler=(pi/2,0,0)
    s['Design note']=d['detail'];s['Unit']='H = standing height.'
    s.timeline_markers.new('Start',frame=13);s.timeline_markers.new('Contact',frame=37);s.timeline_markers.new('Settle',frame=50)
    sh=Shapes();sh.rect(INK,-6,0,13.9,16,1.1);sh.rect(LIME,-6.1,0,13.90,16,.045)
    slash(sh,.37,14.24,.41,LIME);sh.rect('426273',-7,1.90,14.17,.025,.55)
    label('01B',1.49,14.46,.268,LIME,1,'C')
    label(d['title'].upper(),2.23,14.45,.418,WHITE,width=9.84)
    label('SPEED IN',15.62,14.635,.225,ICE,0,'R');label('MOTION',15.62,14.27,.255,LIME,0,'R')
    sh.rect(INK,-6,0,7.89,16,.06);sh.flat('Title / divider')
def mountains(sh,o):
    sh.rect('AADFD9',8,0,o,16,6)
    for i in range(36):
        f=i/35
        c=''.join('%02x'%round(a+(b-a)*f) for a,b in zip((220,238,216),(135,209,217)))
        sh.rect(c,7.95,0,o+1.5+.125*i,16,.126)
    sh.disk(WHITE,7.84,12.63,o+4.45,.62)
    for x,z,w in [(.9,4.1,1.13),(5.7,4.75,.74),(10,4.56,1.8),(13.65,3.57,.86)]:
        sh.stripe('F6FFF5',7.7,x,o+z,w,.047,.164)
        sh.stripe('E8F9F3',7.7,x+.21,o+z+.092,w*.58,.033,.126)
    for j,(x,z,r) in enumerate([(1.1,3.27,4.3),(8,3.55,5.2),(14.7,3.36,4.4),(4.28,4.18,5.8),(11.4,3.05,5.3)]):
        y=7.5-.22*j
        sh.poly('84B7C3' if j<3 else '75ABBA',y,[(x-r,o+1),(x-.78*r,o+z*.51),(x-.26*r,o+z-.51),(x,o+z),(x+r,o+1)])
        sh.poly('6296A9',y-.03,[(x,o+z),(x+.13*r,o+z-.77),(x+.06*r,o+z-.87),(x+.28*r,o+1),(x+r,o+1)])
        sh.poly('F6FBEB',y-.06,[(x-.26*r,o+z-.51),(x,o+z),(x+.19*r,o+z-(z-1)*.19),(x+.06*r,o+z-.31),(x,o+z-.39),(x-.06*r,o+z-.32),(x-.11*r,o+z-.47)])
    for i,c in enumerate(['507E94','39697C']):
        sh.poly(c,6-i*.2,[(0,o)]+[(k,o+1.88-i*.38+.24*sin(k*1.68+i*2.34)+.14*cos(k*.9)) for k in range(17)]+[(16,o)])
    sh.rect('86BEBC',5.3,0,o,16,1.2);sh.rect('EEF3D9',5.21,0,o+1.16,16,.044)
    for j in range(13):sh.stripe('D6E9DF',5.12,j*1.36,o+.84+.14*sin(j),.71,.028,.095)
    for x in [0,.99,14.87,15.65]:
        sh.rect('295362',4.7,x,o+.57,.082,.46);sh.rect(WHITE,4.6,x,o+.87,.082,.088)
        sh.rect(LIME,4.6,x,o+1.01,.082,.084)
def ground(z,sh):
    mountains(sh,z-.62)
    sh.rect(NAVY,3,0,z-.62,16,.62)
    sh.rect(INK,2.9,0,z-.30,16,.2)
    sh.rect('FFFBE4',2.8,0,z-.13,16,.09)
    sh.rect('A4B7AE',2.7,0,z-.10,16,.02)
    for j in range(16):
        sh.rect('648088',2.65,j+.02,z-.385,.032,.138 if j%2==0 else .078)
def toggles(seq,x,z,color,w):
    for name in dict.fromkeys(seq):
        ob=label(name,x,z,.209,color,1,'C',width=w)
        was=None
        for i,state in enumerate(seq):
            v=1 if name==state else 0
            if v!=was:
                if i:key(ob,'scale',i)
                ob.scale=(v,v,v);key(ob,'scale',i+1);was=v
def lane(d,j):
    global col
    tag='01B '+'AB'[j];col=group(tag+'  •  '+d[['left','right'][j]])
    frames=d['lanes'][j];c=LIME if j else YELLOW
    z=2.52+6*(1-j)
    sh=Shapes();ground(z,sh);sh.flat(tag+' • Terrain')
    ui=Shapes()
    t=d[['left','right'][j]].upper()
    w=max(3.34,min(6.58,1.35+.223*len(t)))
    badge(ui,.21,z+4.659,w,.57);badge(ui,.21,z+4.659,.805,.57,c,-7.1)
    label('AB'[j],.616,z+4.943,.282,INK,0,'C')
    label(t,1.143,z+4.943,.242,WHITE,width=w-1.25)
    badge(ui,11.31,z+4.659,4.46,.57);ui.rect('56707D',-7.3,13.555,z+4.78,.026,.325)
    toggles([f['action'] or 'NONE' for f in frames],12.48,z+4.95,WHITE,1.65)
    toggles(['GROUND' if f['on'] else 'AIR' for f in frames],14.59,z+4.95,c,1.65)
    ui.flat(tag+' • Cards')
    dots=Shapes();last=(-20,-20)
    for i,f in enumerate(frames):
        if i%3 or f['on']:continue
        x=f['x'];y=z+f['y']+.41
        if math.hypot(x-last[0],y-last[1])<.16:continue
        last=(x,y);dots.disk('315267',1.11,x,y,.069,n=12);dots.disk(c,1.04,x,y,.041,n=12)
    if dots.v:dots.flat(tag+' • Flight samples')
    soft=Shapes();soft.disk('42616A',1.42,0,-.022,.552,.046,n=24)
    shadow=soft.flat(tag+' • Contact')
    body=pivot(tag+' • Feet');body['datum']=z
    def facekey(ob,field,f):key(ob,field,round((f-1)*.5)+1)
    pilot.create(tag,body,block,Shapes,rounded,pivot,facekey,LIME)
    a=Shapes()
    for color,dep,w in [(INK,-1.46,.102),(c,-1.51,.05)]:
        a.rect(color,dep,.59,-w/2,.63,w)
        k=w*.6
        a.poly(color,dep-.01,[(1.115-k,-.086-k),(1.115-k,.086+k),(1.36+k,0)])
    arrow=a.flat(tag+' • Velocity')
    for i,f in enumerate(frames):
        x=f['x'];y=z+f['y'];vx=f['vx'];vy=f['vy'];speed=f['speed'];theta=f['angle']
        scale=f['height']
        body.location=(x,0,y);body.rotation_euler.y=-theta
        body.scale=(1/2.24/sqrt(scale),1/2.24,scale/2.24)
        shadow.location=(x,0,z+f['floor']);shadow.scale.x=max(.36,1-f['gap']*.21)
        shadow.rotation_euler.y=-theta
        angle=atan2(vy,vx)
        arrow.location=(x,0,y+.48);arrow.rotation_euler.y=-angle
        arrow.scale=(min(1.18,.53+speed*.086),1,1) if .23<speed<18 else (0,0,0)
        for ob,attrs in [(body,['location','rotation_euler','scale']),(shadow,['location','rotation_euler','scale']),(arrow,['location','rotation_euler','scale'])]:
            for attr in attrs:key(ob,attr,i+1)
def chart(d):
    global col
    col=group('04  •  Measurement')
    sh=Shapes();sh.rect(INK,-5,0,0,16,1.9)
    axis=d['axis']
    values=[[f[axis] for f in row] for row in d['lanes']]
    lo=min(0,min(map(min,values)));hi=max(0,max(map(max,values)))
    if axis=='height':lo=.5
    x=lambda i:4.63+i/119*10.82
    z=lambda f:.45+1.15*(f-lo)/max(.01,hi-lo)
    label(d['units'].split('   /')[0],.39,1.34,.29,WHITE,width=3.05)
    label(d['units'].split('/   ')[-1]+'   /   TIME (S)',.41,.86,.182,'97B7C0',1,width=3.12)
    for j,c in enumerate([YELLOW,LIME]):
        sh.rect(c,-6,.41+1.32*j,.344,.41,.075)
        label('AB'[j],.981+1.32*j,.39,.205,c,1)
    for v in [lo,hi]:
        sh.rect('38515C',-5.34,x(0),z(v)-.012,10.82,.024)
        label('%g'%round(v,1),4.36,z(v),.163,ICE,1,'R',width=.74)
    if lo<0<hi:sh.rect('61858B',-5.44,x(0),z(0)-.016,10.82,.032)
    for i in range(5):
        sh.rect('304A57',-5.32,x(i*119/4),.42,.02,1.2)
        label(str(i),x(i*119/4),.199,.171,'9BBBC0',1,'C')
    for j,arr in enumerate(values):
        for i in range(119):
            line(sh,[YELLOW,LIME][j],-5.65-j*.12,x(i),z(arr[i]),x(i+1),z(arr[i+1]),[.071,.042][j])
    sh.flat('A / B  •  '+axis)
    cursor=Shapes();cursor.rect(WHITE,-5.94,-.012,.377,.024,1.314);pin=cursor.flat('Clock')
    # Match the plotted samples exactly, regardless of user interpolation settings.
    for i in range(120):
        pin.location.x=x(i)
        key(pin,'location',i+1,0)
    for j,row in enumerate(values):
        point=Shapes();point.disk(INK,-6.05-j*.2,0,0,.129 if not j else .09,n=20)
        point.disk([YELLOW,LIME][j],-6.1-j*.2,0,0,.105 if not j else .068,n=20)
        ob=point.flat('Sample '+'AB'[j],pin)
        for i,val in enumerate(row):
            ob.location.z=z(val);key(ob,'location',i+1,2)
bpy.context.preferences.edit.keyframe_new_interpolation_type='LINEAR'
setup_scene(study)
lane(study,0)
lane(study,1)
chart(study)
s.frame_set(42)
for f in external:bpy.data.fonts.remove(f)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active;sp.overlay.show_overlays=False
            sp.region_3d.view_perspective='CAMERA';sp.region_3d.view_camera_zoom=8
            sp.shading.type='SOLID';setup(sp.shading)
bpy.data.texts.new('Start here').write('01B • Impact Absorption. Play to compare shell height at touchdown. A = amber, B = lime. One H is the standing cube. Arrow direction shows velocity. Arrow length is compressed for legibility. The bottom chart uses the sampled data. Use the Feet controller for root motion. All type is geometry.')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(destination),compress=True)
