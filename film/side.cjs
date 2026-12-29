'use strict';
const {state}=require('./motion.cjs');
const {sin,cos,PI,min,max}=Math;
const lime='#d0fc32',ink='#102533',snow='#fffce8',coral='#ff6734',blue='#30636c';
// Solve the crossing time of each distance sample once, including deceleration.
const puffs=[];
for(let d=.2375;d<=64;d+=.2375){
 let a=.4,b=3.6;
 for(let k=0;k<21;k++){
  const m=(a+b)/2;
  if(state('side',m).s<d)a=m;else b=m
 }
 puffs.push({d,time:b,sx:state('side',b).sx})
}
function sideView(w,h){
 const bg=Object.assign(document.createElement('canvas'),{width:w,height:h});
 const ctx=bg.getContext('2d');ctx.scale(w/1100,h/540);require('./sky.cjs')(ctx);
 return (g,image,b)=>{
  const {s,t,u,lead,has,sx,sy,id}=b;
  g.drawImage(bg,0,0);g.save();g.scale(w/960,h/540);
  const rect=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
  const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill()};
  const floor=390,scroll=s-lead,project=d=>403.2+(d-scroll)*120,x=project(s);
  // Gauge numbers printed on the edge belong to the road.
  for(let k=-1;k<19;k++){
   const X=project(k*4);
   if(X<-24||X>984)continue;
   rect(X-6,303,12,89,ink);rect(X-8,300,16,13,lime);rect(X-8,316,16,4,snow);rect(X-13,371,26,19,blue)
  }
  rect(0,floor,960,150,'#203d4a');rect(0,floor-2,960,42,snow);rect(0,floor+7,960,3,'#bbd6cd');rect(0,430,960,7,'#89aaaa');
  for(let k=-5;k<71;k++){
   const X=project(k);if(X<-130||X>1060)continue;
   rect(X,390,2,40,'#adc5c0');
   if(k%4===0){
    rect(X-34,406,68,20,blue);
    g.fillStyle=snow;g.font='bold 15px Consolas';g.textAlign='center';g.fillText(String(k).padStart(2,'0')+' m',X,421);
    rect(X+35,437,20,100,'#456370');
    for(let a=0;a<3;a++){
     g.save();g.translate(X+55+a*17,405);g.transform(1,0,-.36,1,0,0);rect(0,0,10,20,coral);g.restore()
    }
   }
  }
  if(has(8)&&t>2.8){
   g.globalAlpha=min(1,(4-t)*4);
   for(let k=0;k<30;k++){
    let d=53.36+k*.34; if(d<s)rect(project(d),389,Math.min(.31,s-d)*120,4,'#5f493e')
   }g.globalAlpha=1
  }
  g.beginPath();g.ellipse(x,floor+4,95*sx,7,0,0,2*PI);g.fillStyle='#0b2e4266';g.fill();
  if(has(2)&&u>0){
   const rear=x-68*sx;
   for(let j=0;j<14;j++){
    const len=143*u*(.64+.36*cos(j*21+t*16)),Y=floor-151*sy+10.2*sy*j;
    const fill=g.createLinearGradient(rear-len,Y,rear+17,Y);
    fill.addColorStop(0,'#19334400');fill.addColorStop(1,j===2?'#d0ff32':'#1a3141ef');
    rect(rear-len,Y,len+17,11.5*sy,fill)
   }
  }
  if(has(4)||has(8)){
   for(const p of puffs){
    const age=t-p.time,k=age/.44;
    if(k<0||k>=1||(!has(4)&&p.time<2.8))continue;
    const X=project(p.d)-65*(has(1)?p.sx:1),seed=sin(p.d*167.789);
    g.globalAlpha=(1-k)*.92;disc(X,floor-9-(44+20*seed)*k,8+(30+13*seed)*k,seed>.4?'#fff3cd':'#c9ab7f');
    if(age<.22){g.globalAlpha=1-age/.22;rect(X-5,floor-5-(1200+510*seed)*age*(.22-age),7,7,seed<0?'#c57238':snow)}
   }g.globalAlpha=1
  }
  if(id===7)for(let n=0;n<95;n++){
   const d=n*.77,q=s-d,r=n*31.21,age=puffs.find(p=>p.d>=d)?.time??4;
   const k=has(7)&&q>0?min(1,(t-age+.03)/.5):0;
   g.save();g.translate(project(d)+k*57,floor-7-4*k*(1-k)*(152+88*sin(r)));g.rotate(r+11*k);
   rect(-10,-6,20,12,n%2?coral:'#71a525');g.restore()
  }
  if(id===5){
   g.save();g.translate(x,floor-82);disc(0,0,82,ink);disc(0,0,70,'#3c5a62');disc(0,0,65,'#0c212d');
   const angle=s/.6833,sweep=has(5)?.68*u:0;
   for(let i=0;i<8;i++){
    const a=angle+i*PI/4;
    for(let n=16;n>=0;n--){
     const r=a-n/16*sweep;g.globalAlpha=n?.23*(1-n/17):1;
     g.save();g.rotate(r);rect(8,-4,56,8,lime);g.restore()
    }
   }
   disc(0,0,19,'#527281');disc(0,0,11,snow);g.restore()
  }else g.drawImage(image,0,0,960,540);
  rect(0,485,960,55,ink);rect(0,485,960,5,'#537486');
  for(let k=-3;k<83;k++){
   const X=403+(k*3.2-scroll*(has(6)?2:1))*120;
   if(X<-150||X>1040)continue;
   rect(X-14,460,28,84,'#3c5a68');rect(X-15,459,30,9,coral);
   for(let n=0;n<3;n++)rect(X+24+n*21,504,13,7,snow)
  }
  g.restore()
 }
}
module.exports={sideView};
