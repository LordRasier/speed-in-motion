'use strict';
const {stage}=require('./stage.cjs'),{state}=require('./motion.cjs');
const {sin,cos,PI}=Math;
const canvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
function painter(w,h){
 const render=stage(w,h),c=canvas(w,h),g=c.getContext('2d'),fx=canvas(w,h),mask=fx.getContext('2d');
 const sideView=require('./side.cjs').sideView(w,h);
 const band=mask.createLinearGradient(0,0,w,0);
 for(const [x,a] of [[0,1],[.14,1],[.32,0],[.68,0],[.86,1],[1,1]])band.addColorStop(x,'rgba(0,0,0,'+a+')');
 return (id,t,on=true)=>{
  const b=state(id,t,on),{image,vx,vy}=render(b),{has,u}=b;
  if(b.side){sideView(g,image,b);return c}
  g.globalAlpha=1;g.drawImage(image,0,0);
  if(!b.side&&has(16)&&u>0){
   mask.clearRect(0,0,w,h);
   for(let j=1;j<=5;j++){
    const r=1+.0095*j*u;
    mask.globalAlpha=1/j;mask.drawImage(image,vx*(1-r),vy*(1-r),w*r,h*r)
   }
   mask.globalAlpha=1;mask.globalCompositeOperation='destination-in';mask.fillStyle=band;mask.fillRect(0,0,w,h);mask.globalCompositeOperation='source-over';
   g.globalAlpha=.87*u;g.drawImage(fx,0,0);g.globalAlpha=1
  }
  if(!b.side&&has(13)&&u>0){
   for(let n=0;n<55;n++){
    const k=(t*2.1+n*.4173)%1,j=n%2?1:-1;
    const x=w*.5+j*w*(.263+.289*k),y=h*.5+h*(sin(n*2.317)*.55)*(.76+.54*k);
    const r=Math.atan2(y-vy,x-vx),L=.163*u*h*(.35+.65*(n%9)/8);
    const rad=h*(n%3?.0021:.0031);
    g.globalAlpha=sin(PI*k)*.95*u;g.fillStyle=n%7?'#fffef1':'#d4ff2d';
    g.beginPath();g.moveTo(x,y);g.lineTo(x+cos(r)*L+sin(r)*rad,y+sin(r)*L-cos(r)*rad);g.lineTo(x+cos(r)*L-sin(r)*rad,y+sin(r)*L+cos(r)*rad);g.fill()
   }g.globalAlpha=1
  }
  return c
 }
}
module.exports={painter,canvas};
