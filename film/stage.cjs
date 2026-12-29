'use strict';
const {T,group,build,palette:P,tau}=require('./mesh.cjs'),{pilot}=require('./pilot.cjs');
const {route,S,mix,bell,sat}=require('./motion.cjs'),{course,traffic,landscape}=require('./course.cjs');
const {sin,cos,PI,sqrt,max,min}=Math;
function stage(w,h){
 const gl=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
 gl.setSize(w,h,false);
 const scene=new T.Scene(),perspective=new T.PerspectiveCamera(50,w/h,.035,155),ortho=new T.OrthographicCamera(-4,4,2.25,-2.25,.05,120);
 const pilotUpdate=pilot(scene),player=scene.getObjectByName('01 · Pilot route'),shadow=scene.getObjectByName('Contact shadow');
 const world=group(scene,'Lake stage'),sun=new T.DirectionalLight(0xfff4d4,2.45);
 sun.position.set(-6,11,4);scene.add(sun,new T.HemisphereLight(0xfff9ef,0xb6d5ea,1.85));
 const courses=[],sky=landscape(world),cars=Array.from({length:4},(_,i)=>traffic(world,i));
 const pad=group(world,'Drop pad');
 build(pad,'Landing pad',({box,cyl})=>{
  cyl(P.night,0,-.52,0,3.25,1,32);cyl(-P.snow,0,-.06,0,3.24,.12,48);
  for(let j=0;j<16;j++){
   const a=tau*j/16;box(j%2?-P.orange:-P.night,3*sin(a),.008,3*cos(a),1.16,.015,.32,0,a);
   box(-P.lime,3.241*sin(a),-.31,3.241*cos(a),.51,.07,.052,0,a)
  }
  cyl(-P.blue,0,.006,0,1.25,.015,56);cyl(-P.snow,0,.013,0,1.153,.018,56);
  for(let j of [-1,1])for(let k of [-1,1]){
   box(-P.night,j*2.47,1.88,k*2.47,.21,4.38,.21);
   for(let i=1;i<=4;i++)box(-P.orange,j*2.47,i,k*2.47,.24,.16,.24)
  }
 });
 const relay=group(world,'Relay'),m=route(72);
 relay.position.set(m.x,2.73,m.z);
 const core=group(relay,'Core');
 build(core,'Gold',({shape})=>{
  shape('gem',0xffb31e,0,0,0,.48,.72,.48);
  shape('ring:36',-0xffec6d,0,0,0,.92,.92,.92,0,-m.h)
 });
 const spark=Array.from({length:24},(_,i)=>{
  const part=group(relay,'Spark');build(part,'Glint',({shape})=>shape('gem',i%3?-P.gold:-P.snow,0,0,0,.06,.16,.06));return part
 });
 const dust=Array.from({length:42},(_,i)=>{
  const puff=group(scene,'Drift dust');
  build(puff,'Fines',({shape})=>shape('sphere:6',i%3?-0xfff3c9:-0xd3c4a3,0,0,0,.24,.22,.23),'glass');
  return puff
 });
 const bg=new T.Color(0x8bd3e9);
 const sceneFog=new T.Fog(0xc3e6df,16,86);
 const axis=new T.Vector3(),target=new T.Vector3();
 function render(b){
  const {side,impact,constant,run,t,s,u,y,has}=b;
  world.visible=!side;
  scene.fog=side?null:sceneFog;scene.background=side?null:bg;
  const q=route(s,constant),x=q.x,z=q.z;
  const hero={...b,x:side?0:x,z:side?0:z,flight:y>0?.9:0,running:u,look:impact?.6:run?.5*bell(t,.5,.5):0,
    scale:run?1+.017*cos(t*tau)-.134*bell(t,1.05,.25)-.14*bell(t,3.83,.14)+.071*bell(t,4.01,.16)-.092*bell(t,7.61,.21):1};
  pilotUpdate({hero,view:{heroAlpha:1}});
  const size=1.25/(.55*.86*2.24);
  player.scale.set(size*b.sx,size*b.sy,size*b.sz);
  shadow.visible=!side;shadow.scale.multiplyScalar(size);
  pad.visible=impact;relay.visible=run;
  for(let i=0;i<dust.length;i++){
   const d=dust[i],land=i<20,age=t-(land?4.9:6.79+(i-20)*.037),k=age/.48;
   d.visible=run&&has(4)&&k>0&&k<1;
   if(!d.visible)continue;
   const a=i*2.4,at=route(land?85.33:126+17.6*S(i,17,42));
   d.position.set(at.x+(land?cos(a)*k*2:(i%2?1:-1)*(.58+k)),.09+.41*k+.22*sin(a)*k,at.z+sin(a)*k*2);
   d.scale.setScalar(.46+1.01*k);d.children[0].material.opacity=.84*(1-k)
  }
  if(side){
   const ground=.722,offset=-.64+b.lead;
   ortho.position.set(-offset,(ground-.5)*4.5+1.15,12);
   ortho.rotation.set(-.095,0,0);
   gl.render(scene,ortho);
   return {image:gl.domElement}
  }
  sky(q,t);core.visible=t<4.4;
  core.rotation.y=.22*sin(5*t);
  const k=sat((t-4.4)/.59);
  for(let i=0;i<spark.length;i++){
   const a=i*2.4,p=spark[i];p.visible=k>0&&k<1;
   p.position.set(cos(a)*3*k,sin(a)*2.7*k-1.6*k*k,-13*k+(i%4)*k);
   p.rotation.z=a+5*k;p.scale.setScalar((1-k)*2)
  }
  for(const c of courses)if(c)c.all.visible=false;
  if(!impact){
   const c=courses[+constant]??=course(world,constant);
   c.all.visible=true;c.squeeze.visible=has(17);c.markers.visible=has(12)
  }
  for(let j=0;j<cars.length;j++){
   const car=cars[j];
   car.visible=run?(j===1||j===2):j?has(19):has(18);
   if(run){
    let d=(j===1?47:85)-16*t;
    while(d<s-14)d+=144;
    const a=route(d);
    car.visible=car.visible&&d-s<78;
    car.position.set(a.x-2.28*cos(a.h),0,a.z-2.28*sin(a.h));
    car.rotation.y=-a.h
   }else{
    car.position.set(j?-2.18:2.18,0,j?-j*24+11*t:-12-7*t);
    car.rotation.y=0
   }
  }
  const cam=perspective;
  if(impact){
   cam.position.set(1.24,3.08,7.6);cam.lookAt(0,1.91,0);cam.fov=41
  }else{
   const close=run?1-b.spin:0;
   const a=q.h,low=has(9)&&!run?u:0;
   const distance=mix(4.84+.97*b.gap,3.04,close),elevation=mix(2.29+.55*y-low*1.41,1.71,close);
   const lateral=run?.82*close+.72*b.turn*u-.86*bell(t,1.49,.66)+.74*bell(t,7.53,.87):0;
   cam.position.set(x-sin(a)*distance+cos(a)*lateral,elevation,z+cos(a)*distance+sin(a)*lateral);
   const ahead=mix(2.74,0,close);
   target.set(x+sin(a)*ahead,mix(1.05+.78*y-.56*low,.64,close),z-cos(a)*ahead);
   cam.lookAt(target);
   cam.fov=2*Math.atan(Math.tan((mix(72+9*b.lens,65,close))*PI/360)*h/w)*180/PI;
   cam.rotateZ(b.bank);
  }
  const jiggle=has(14)?.0035*u*u:0;
  cam.setViewOffset(w,h,h*jiggle*sin(5.25*t*tau),h*jiggle*sin(6.5*t*tau),w,h);
  cam.updateMatrixWorld(true);
  axis.set(x+100*sin(q.h),1,z-100*cos(q.h)).project(cam);
  gl.render(scene,cam);
  return {image:gl.domElement,vx:(axis.x+1)*w/2,vy:(1-axis.y)*h/2}
 }
 return render
}
module.exports={stage};
