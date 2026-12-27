from math import *
def motion(t):
    q=max(0,min(1,(min(t,4-t)-.4)/.8))
    v=.5-.5*cos(pi*q);a=sin(pi*q)*(1 if t<=2 else -1)
    dx=(q-sin(pi*q)/pi)*32/3
    x=dx if t<=1.2 else 64-dx if t>=2.8 else (t-.8)*80/3
    return x,v,a
def width(t):
    s,u,a=motion(t)
    return 1+.14*u+.26*max(0,a)-.19*max(0,-a)
def bearing(s):return .275*sin(tau*s/64)
def record(hz,mask):
    tip=lens=gap=bank=0
    def follow(val,dst,half):return val+(dst-val)*(1-2**(-1/(hz*half)))
    data=[]
    for j in range(4*hz+1):
        t=j/hz;x,u,a=motion(t)
        tip=follow(tip,max(-.92,min(.65,-.68*u-.62*a)),.065)
        lens=follow(lens,9*u,.09);gap=follow(gap,1.35*u,.12)
        bank=follow(bank,cos(tau*x/64),.085)
        recovery=.5+.5*cos(pi*min(1,max(0,(t-3.6)/.38)))
        b={i:0 for i in (2,3,4,6,8,10,11,13,14,15,16)}
        b.update({1:1,'h':1,'s':x,'u':u,'a':a,'t':t})
        values={1:width(t),2:.72*2.24*u,3:tip*recovery,4:u,6:u,
          8:min(.44*max(0,x-160/3),1.7*2.24)*(.5+.5*cos(pi*min(1,max(0,(t-3.6)/.4)))),
          10:lens*recovery,11:gap*recovery,13:u,14:u*u,15:-4.5*bank*u,16:u}
        for i in mask:b[i]=values[i]
        if 1 in mask:b['h']=1-.05*u-.12*a
        data.append(b)
    return data
