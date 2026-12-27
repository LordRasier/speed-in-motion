"""Standalone timing cues used in the editable Speed in Motion gallery."""
from math import pi, sin, cos

TITLES = (
    'Chase reference','Stretch','Motion blur','Secondary motion','Dust trail',
    'Rotational smearing','Foreground motion','Object wake','Momentum & skidding',
    'Low camera','Dynamic FOV','Camera lag','Progressive spacing','Radial streaks',
    'Dynamic camera shake','Camera banking','Peripheral blur',
    'Environmental compression','Relative velocity','Oncoming traffic',
)
FIXED={0,12,17,18,19}


def wheel(move,base,stream,pivot,Shapes,key):
    hub=pivot('05 • Axis',(0,0,base+1.19),move)
    tyre=Shapes()
    tyre.disk('0B1C26',0,0,0,1.20,n=96)
    tyre.disk('4C6A77',-.01,0,0,1.104,n=96)
    tyre.disk('E9F3DB',-.02,0,0,.979,n=96)
    tyre.disk('0D222E',-.03,0,0,.901,n=96)
    tyre.disk('35515D',-.11,0,0,.322)
    tyre.disk('091B28',-.12,0,0,.248)
    tyre.disk('D1FA2E',-.13,0,0,.162)
    tyre.flat('05 • Rim',hub)
    foot=Shapes()
    foot.disk('839998',0,0,0,1.27,.114)
    foot.disk('344D52',-.01,0,0,.89,.078)
    foot.flat('05 • Contact',move,(0,.5,base))
    for i in range(4):
        vane=Shapes()
        vane.rect('D1FA2E',-.093,-.09,.21,.18,.651)
        vane.flat('05 • Spoke',hub).rotation_euler.y=i*pi/2
    for step in range(1,17):
        ghost=Shapes()
        alpha=(1-step/17)**1.25
        tint=''.join('%02X'%round(low+(hi-low)*alpha)
                     for low,hi in zip((13,34,46),(184,235,57)))
        for j in range(4):
            a=j*pi/2
            ghost.poly(tint,-.09+step*.002,[(sin(a+b)*r,cos(a+b)*r)
                       for b,r in [(-.051,.235),(-.051,.854),(.051,.854),(.051,.235)]])
        band=ghost.flat('05 • Exposure',hub)
        for f,q in enumerate(stream,1):
            band.rotation_euler.y=-step*.083*q['u']
            key(band,'rotation_euler',f,1)
    for f,q in enumerate(stream,1):
        # Nine full turns, so all four bars align again at the stop.
        hub.rotation_euler.y=q['s']*18*pi/64
        key(hub,'rotation_euler',f,1)


def wake(base,stream,Shapes,key):
    for i in range(-5,23):
        x=i*3.2+1.6
        fleck=Shapes()
        if i%2:
            fleck.rect('172B37',0,-.197,-.197,.394,.394)
            fleck.rect('F69D24',-.02,-.134,-.134,.268,.268)
            fleck.rect('FFF5B6',-.03,-.107,.049,.214,.058)
        else:
            fleck.disk('172B37',0,0,0,.207)
            fleck.disk('CEFA35',-.02,0,0,.143)
        ob=fleck.flat('07 • Wake',None,(x,.6,base+.205))
        # Each marker lifts after the rear face clears it. No icon follows the camera.
        crossed=next((j for j,m in enumerate(stream) if m['s']>x+1.03),None)
        if x<0 or crossed is None:continue
        speed=stream[crossed]['u']
        duration=min(31,237-crossed)
        for step in range(13):
            u=step/12
            f=1+crossed+duration*u
            ob.location.z=base+.205+4*u*(1-u)*speed*(1.12+.26*(i%4))
            ob.rotation_euler.y=pi*2*u
            key(ob,'location',f,2)
            key(ob,'rotation_euler',f,1)


def fixed_stream(stream):
    # Control runs cover 53 1/3 metres in four seconds at constant 48 km/h.
    return [dict(q,s=q['t']*40/3,u=.5,a=0) for q in stream]


def traffic(cue,stream,pivot,block,Shapes,key):
    oncoming=cue==19
    relative=-80/3 if oncoming else -20/3
    paint=['F4633A','FFB05D','D4492D','8C301D'] if oncoming else ['2481B1','7ADAF4','1B628D','12405C']
    # Each lane repeats after an integer number of relative car lengths.
    interval=64/3 if oncoming else 80/3
    for i in range(7):
        lane=pivot('Traffic • %02d'%i,(0,0,0))
        side=-1 if oncoming else 1
        lane.location.x=side*2.43
        lane.rotation_euler.z=0 if oncoming else pi
        block('Racer • Shell',lane,1.40,.81,2.14,.125,.075,0,0,.527,paint)
        block('Racer • Cabin',lane,1.15,.49,1.27,.12,.066,0,.08,1.035,paint)
        block('Racer • Windshield',lane,1.03,.33,.042,.055,.01,0,-.567 if oncoming else .729,1.053,
              ['183645','35586A','386579','142F42'])
        trim=Shapes()
        face=-1 if oncoming else 1
        trim.rect('132A37',face*1.08,-.595,.30,1.19,.366)
        for j in (-1,1):
            trim.rect('FFF7BA' if oncoming else 'FF5A37',face*1.091,j*.39-.12,.399,.24,.17)
            block('Racer • Tire',lane,.205,.324,1.59,.07,.033,j*.58,0,.18,
                  ['0D202B','172C36','0E1C24','0A1B24'])
        trim.flat('Racer • Lights',lane)
        for f,q in enumerate(stream,1):
            lane.location.y=q['s']+relative*q['t']+i*interval+(12.9 if not oncoming else 5.65)
            key(lane,'location',f,1)


def lane_exercise(cue,span,deck,rails,side):
    if cue==12:
        for lap in range(4):
            for i in range(14):
                u=i/14
                at=lap*span+span*(1.55*u-.55*u*u)
                deck('D1FA2E',at,at+.44,1.48,3.50,.041)
    if cue==17:
        def inset(d):
            k=(.5-.5*cos(2*pi*d/span))**2
            return side*(4.9-2.83*k)
        for i in range(-20,270):
            y0,y1=i*span/64,(i+1)*span/64
            a,b=inset(y0),inset(y1)
            for t,bottom,top in [('213946',0,.32),('506D7C',.32,2.21),('B6D3CC',2.21,2.33),('D1FA2E',2.33,2.72),('152E39',2.72,2.87)]:
                j=len(rails.v)
                rails.v.extend([(a,y0,bottom),(b,y1,bottom),(b,y1,top),(a,y0,top)])
                rails.f.append((j,j+1,j+2,j+3))
                rails.c.append(t if i%2 or t!='506D7C' else '486573')
