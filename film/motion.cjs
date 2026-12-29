'use strict';
const {sin,cos,PI,exp,min,max,sqrt}=Math, TAU=2*PI;
const sat=x=>min(1,max(0,x)), mix=(a,b,k)=>a+(b-a)*k;
const S=(t,a,b)=>{const x=sat((t-a)/(b-a));return x*x*x*(10-15*x+6*x*x)};
const bell=(t,c,w)=>{const x=(t-c)/w;return Math.abs(x)<1?(1-x*x)**3:0};
const names=['Stretch','Motion blur','Secondary motion','Dust trail','Rotational smearing','Foreground motion','Object wake','Momentum & skidding','Low camera','Dynamic FOV','Camera lag','Progressive spacing','Radial streaks','Dynamic camera shake','Camera banking','Peripheral blur','Environmental compression','Relative velocity','Oncoming traffic'];
const shots=[{id:'run',name:'Switchback',duration:9},{id:'side',name:'Combined 2D',duration:4},{id:'chase',name:'Combined 3D',duration:4},{id:'impact',name:'Impact absorption',duration:4},...names.map((name,i)=>({id:i+1,name,duration:4}))];
// Integrate position analytically, so seeking or changing the render rate never changes a stop.
function drive(t,run){
 const start=run?1.1:.4,brake=run?6.5:2.8,d=run?1.2:.8;
 const a=sat((t-start)/d),b=sat((t-brake)/d),F=x=>.5*d*(x-sin(PI*x)/PI);
 const u=.5*(cos(PI*b)-cos(PI*a)),acc=.5*PI/d*(sin(PI*a)-sin(PI*b));
 return {s:(F(a)+max(t-start-d,0)-F(b)-max(t-brake-d,0))*80/3,u,acc:acc*1.6/PI};
}
// Arc-length coordinates. The two turns meet a straight start and finish.
const heading=s=>.51*sin(TAU*(s-14)/58)*S(s,9,28)*(1-S(s,116,135));
const path=[{x:0,z:0,h:0}],step=.125;
for(let i=1;i<=144/step;i++){
 const a=path[i-1],s=i*step,h=heading(s-step/2);
 path.push({x:a.x+step*sin(h),z:a.z-step*cos(h),h:heading(s)});
}
function route(s,flat=false){
 if(flat)return {x:0,z:-s,h:0};
 const lap=Math.floor(s/144),u=(s-144*lap)/step,i=Math.min(path.length-2,Math.floor(u)),a=path[i],b=path[i+1],end=path.at(-1);
 return {x:mix(a.x,b.x,u-i)+end.x*lap,z:mix(a.z,b.z,u-i)+end.z*lap,h:mix(a.h,b.h,u-i)};
}
const lag=new Map();
// Precompute the damped response at 240 Hz once per input. Interpolate between samples.
function filtered(run,t,h,name,fn){
 const key=[run,h,name].join('/');
 if(!lag.has(key)){
  let y=0;const samples=[y],k=1-2**(-1/(240*h));
  for(let i=1;i<=(run?9:4)*240+1;i++)samples.push(y+=k*(fn(drive(i/240,run))-y));
  lag.set(key,samples)
 }
 const at=t*240,i=Math.floor(at),a=lag.get(key);
 return mix(a[i],a[i+1],at-i)
}
function state(id,t,on=true){
 const run=id==='run',impact=id==='impact',side=id==='side'||id<=8;
 const constant=[12,17,18,19].includes(id);
 const has=n=>on&&(id===n||run||(id==='side'&&[1,2,3,4,6,8].includes(n))||(id==='chase'&&[10,11,13,14,15,16].includes(n)));
 const {s,u,acc}=impact?{s:0,u:0,acc:0}:constant?{s:t*40/3,u:.5,acc:0}:drive(t,run);
 const air=sat((t-3.9)),y=impact?max(0,3.2-5*max(0,t-.4)**2):run?8.2*air*(1-air):0;
 const elapsed=max(0,t-(run?4.9:1.2));
 const pulse=(impact||run)&&on?.38*sin(PI*sat(elapsed/(run?.25:.42)))*exp(-1.8*elapsed):0;
 const tilt=has(3)?filtered(run,t,.063,'gaze',({u,acc})=>min(1,max(-1,.7*u+.77*acc))):0;
 const stretch=has(1)&&side,compression=1-pulse;
 const sx=stretch?1+.14*u+.26*max(0,acc)-.19*max(0,-acc):1/sqrt(compression);
 const sy=stretch?1-.05*u-.12*acc:compression;
 const lead=has(8)&&side&&t>2.8?min(2.125,.44*max(0,s-160/3))*(1-S(t,3.6,4)):0;
 const turn=filtered(run,t,.085,'bank',({s})=>max(-1,min(1,(heading(s+.5)-heading(s-.5))*19)));
 const lens=has(10)?filtered(run,t,.09,'lens',p=>p.u):0;
 const gap=has(11)?filtered(run,t,.12,'lag',p=>p.u):0;
 const bank=has(15)?-.0785*u*turn:0;
 const h=route(s,constant).h;
 const yaw=run?-.17+(PI+.17)*(S(t,.54,1.42)-S(t,7.03,8.13))-h+.55*bell(t,7.13,.54)
   :side?.18+.12*u:impact?-.25:PI-h;
 const spin=run?S(t,.45,1.61)-S(t,6.81,8.29):0;
 const roll=run?.12*bell(t,1.07,.38)-.16*u*turn+.31*bell(t,7.39,.45)+.08*bell(t,8.43,.26)
   :side?-.045*u+tilt*.121:impact?.052*bell(t,.85,.55):-.052*u*turn;
 const lean=run?.14*u+.24*sin(air*TAU)-.26*bell(t,7.33,.42):side?0:.074*u;
 const blink=run?max(...[.43,1.15,4.92,7.37].map(c=>bell(t,c,.093))):bell(t,impact?1.23:.27,.082);
 const smile=run?.94*(1-spin):impact?.9*(1-S(t,.21,.79)+S(t,1.5,2)): .86*(1-S(t,.05,.39)+S(t,3.52,3.91));
 const wink=run?bell(t,8.47,.155):impact?bell(t,2.44,.16):0;
 return {id,t,s,u,speed:u*80/3,acc,y,sx,sy,sz:1/sqrt(compression),lead,tilt,lens,gap,bank,turn,yaw,roll,lean,blink,smile,wink,spin,has,run,side,impact,constant,
  gaze:run?.93*bell(t,.51,.37)-.76*bell(t,7.79,.38):side?.38*u-tilt:0};
}
module.exports={S,bell,mix,sat,state,route,shots};
