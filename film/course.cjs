'use strict';
const {T,build,group,palette:P,tau}=require('./mesh.cjs'),{route,S}=require('./motion.cjs');
const {sin,cos,PI}=Math;
const {snow,night,ice,orange,lime,steel,hull,blue,gold}=P;
function course(scene,flat){
 const all=group(scene,flat?'Straight':'Switchback'),last=flat?122:218;
 function place(s,dx=0){
   const a=route(s,flat);return [a.x+cos(a.h)*dx,a.z+sin(a.h)*dx,-a.h]
 }
 // Ribbons share edges even through the highest curvature.
 const v=[],rgb=[],color=new T.Color();
 function ribbon(s,e,left,right,y,c){
  color.setHex(c);
  const vert=(d,u)=>{const [x,z]=place(d,u);v.push(x,y,z);rgb.push(color.r,color.g,color.b)};
  vert(s,left);vert(s,right);vert(e,right);vert(e,right);vert(e,left);vert(s,left);
 }
 build(all,'Causeway',({box,cyl,shape,rod})=>{
  for(let s=-12;s<last;s++){
   const gate=((s%144)+144)%144;
   ribbon(s,s+1,-4.35,4.35,0,gate%4===0?0xdce6d9:0xf2f3df);
   ribbon(s,s+.023,-3.9,3.9,.002,0x91b5ad);
   for(const j of [-1,1]){
    const [x,z,r]=place(s,j*4.1);
    ribbon(s,s+1,j*3.72,j*4.35,.01,s%2?0xff6834:0xfff9df);
    ribbon(s,s+1,j*3.53,j*3.71,.011,0x245765);
    if(s%3===0)ribbon(s,s+.84,j*1.3,j*1.42,.012,0x659798);
    if(s%4===0){
     box(-night,x,.42,z,.26,1.28,.26,0,r);
     box(-steel,x,.23,z,.34,.27,.34,0,r);
     box(-lime,x,.97,z,.275,.24,.275,0,r);
     box(-snow,x,1.13,z,.28,.088,.28,0,r);
     const [b,d]=place(s+4,j*4.1);rod(hull,[x,.65,z],[b,.65,d],.052,5);
     box(hull,x,-.91,z,.45,1.84,.47,0,r)
    }
    if([12,42,96,126].includes(gate)){
     box(-night,x,2.7,z,.45,5.6,.64,0,r);
     box(-orange,x,2.4,z,.463,2,.65,0,r);
     for(let i=0;i<3;i++)box(-snow,x,3.7+i*.28,z,.463,.104,.65,0,r);
     if(j===1){
      const [u,b]=place(s);
      box(-night,u,5.44,b,8.59,.82,.64,0,r);
      box(-lime,u,5.07,b,7.84,.103,.66,0,r);
      for(let k=-1;k<2;k++){
       const [a,c]=place(s,k*.46);
       box(-lime,a,5.51,c,.29,.5,.674,0,r,-.39)
      }
     }
    }
    if(gate%6===0&&gate%12!==0){
     const [a,b]=place(s,j*4.6);
     cyl(hull,a,1.43,b,.04,2.92,6);
     box(-(gate%4?orange:blue),a,2.31,b,.092,1.22,.49,0,r);
     box(-snow,a,2.58,b,.1,.12,.5,0,r)
    }
    if(s%6===0){
     const k=(gate+31*j),[a,b]=place(s,j*(10+sin(k*5)*2.2)),rad=2.5+.7*cos(k);
     shape('disk:9',-0x95e1cf,a,-1.642,b,rad*1.2,.032,rad*1.2);
     shape('cap:9',0x4a7276,a,-1.04,b,rad,1.4,rad);
     shape('disk:9',0x98bc6c,a,-.33,b,rad*.68,.31,rad*.68);
     for(let q=-1;q<=1;q++){
      const h=2.7+1.25*sin(k*8+.97*q);
      const X=a+q*.75,Z=b+.64*cos(q*8+k);
      cyl(0x5f453a,X,.18,Z,.079,1,5);
      for(let m=0;m<3;m++)shape('cone:6',[0x134752,0x177365,0x409573][m],X,h*(.35+.23*m),Z,h*(.235-.044*m),h*.57,h*(.22-.04*m),0,k*.2)
     }
    }
   }
   if(gate===0||gate===64){
    for(let j=-7;j<7;j++)for(let k=0;k<2;k++)ribbon(s+.29*k,s+.29*(k+1),j*.49,(j+1)*.49,.02,(j+k)%2?snow:night);
   }
   if([7,8,9,51,52,53,84,85,86].includes(gate)){
    for(let j of [-1,1]){
     const [x,z,r]=place(s,j*.59);
     box(-0x206f71,x,.021,z,1.46,.012,.26,0,r+.423*j)
    }
   }
   if([6,54,102].includes(gate)){
    const [x,z]=place(s,gate===54?-14:13);
    shape('cap:12',0x416474,x,-1,z,3.4,1.86,3.4);
    cyl(ice,x,.14,z,2.34,.55);
    shape('cap:14',snow,x,3.22,z,1.38,5.82,1.38);
    for(let i=0;i<2;i++)cyl(orange,x,1.8+i*2.43,z,1.28-.21*i,.95,14);
    cyl(night,x,6.18,z,1.41,.31,14);cyl(-0xffce62,x,6.84,z,.8,1.2,12);
    for(let i=0;i<8;i++)cyl(night,x+.78*cos(i*PI/4),6.86,z+.78*sin(i*PI/4),.059,1.2,6);
    shape('cone:12',orange,x,7.91,z,1.36,1,1.36);
    cyl(night,x,8.64,z,.05,.79,6)
   }
  }
 });
 const road=new T.BufferGeometry();
 for(const [k,d]of [['position',v],['color',rgb]])road.setAttribute(k,new T.Float32BufferAttribute(d,3));
 all.add(new T.Mesh(road,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
 const squeeze=group(all,'Narrowing'),markers=group(all,'Cadence');
 if(flat){
  build(squeeze,'Fins',({box})=>{
   for(let i=0;i<34;i++)for(let j of [-1,1]){
    const d=2*i,q=S(d,6,27)-S(d,37,54),x=j*(10-5*q);
    box(-hull,x,2,-d,1.45,6.5,1.74);box(-night,x,2,-d+.75,1.49,6.6,.37);
    box(-orange,x,2,-d+.75,1.52,.66,.39);
    box(-ice,x,4.94,-d+.75,1.52,.17,.39)
   }
  });
  build(markers,'Accelerating marks',({box})=>{
   for(let i=0,d=1;d<67;i++,d+=Math.max(1.13,6-.096*d)){
    for(let j of [-1,1]){
     box(-night,j*2.39,.022,-d,1.26,.03,.53);
     box(-lime,j*2.39,.043,-d,1.14,.014,.37)
    }
   }
  })
 }
 return {all,squeeze,markers}
}
function landscape(parent){
 const far=group(parent,'Alpine lake');
 build(far,'Peaks',({shape,box})=>{
   box(-0x4eb5b5,0,-1.69,0,340,.06,340);
   for(let k=0;k<25;k++){
    const a=tau*k/25,h=12+11*(.5+.5*cos(k*7.85)),r=12+4*sin(k*2.8),x=sin(a)*59,z=cos(a)*59;
    shape('cone:7',[0x5e879c,0x37637a,0x548198][k%3],x,-2+h/2,z,r,h,r,0,a);
    shape('cone:7',snow,x,-2+h*.851,z,r*.31,h*.31,r*.31,0,a);
    shape('cone:6',0x296d70,x*.61,.6,z*.61,10,6+4*sin(2*k),10,0,a)
   }
   shape('sphere:24',-0xfff9cb,21,16,-47,4.7,4.7,4.7);
   for(let k=0;k<14;k++){
    const x=46*cos(k*8),z=43*sin(k*8),y=12+7*cos(2*k);
    for(let i=0;i<3;i++)shape('sphere:8',-0xf4faf4,x+2*i,y+.44*(i%2),z,2.22,.21+.53*(i%2),1.45)
   }
 });
 const waves=group(parent,'Reflections');
 build(waves,'Ripples',({box})=>{
  for(let i=0;i<510;i++)box(-[0x8cd9cb,0x3199a0,0xaae1d5][i%3],18*sin(i*45),-1.63,26*cos(i*1.751),.15+.84*(i%4)/3,.02,.057)
 });
 return (p,t)=>{far.position.set(p.x,0,p.z);waves.position.set(p.x+.09*cos(t*tau),0,p.z)}
}
function traffic(scene,j){
 const groupCar=group(scene,'Traffic '+j),body=j===0?0x0084ca:orange;
 build(groupCar,'Coupe',({box,rd,cyl})=>{
  rd(body,0,.49,0,1.57,.64,2.98,.16);
  rd(night,0,.91,.09,1.31,.63,1.68,.21);
  rd(body,0,1.21,.09,1.24,.1,1.47,.15);
  box(-hull,0,.41,1.51,1.46,.14,.08);
  for(let a of [-1,1]){
   box(-(j?0xfff7af:0xff3834),a*.48,.61,1.497,.38,.124,.05);
   for(let k of [-1,1])cyl(night,a*.784,.31,k*.95,.31,.18,14,0,0,PI/2)
  }
 });
 return groupCar
}
module.exports={course,traffic,landscape};
