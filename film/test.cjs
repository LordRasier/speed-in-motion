'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const {state,route,shots}=require('./motion.cjs');
const eps=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' v '+b);
const hash=require('crypto').createHash('sha256').update(fs.readFileSync(path.join(__dirname,'player.json'))).digest('hex');
assert.equal(hash,'184f5fa17213991b61c3b64c0e3e0a26792ca76f6757864503be2c32bd35abf7');
assert.equal(shots.length,23);
for(const {id,duration} of shots){
 let last=-1;
 for(let n=0;n<=duration*120;n++){
  const t=n/120,a=state(id,t,false),b=state(id,t,true);
  for(const key of ['s','speed','y','t'])eps(a[key],b[key]);
  assert.ok(b.s>=last-1e-6&&b.y>=-1e-6);
  last=b.s;
  assert.ok(b.sx>0&&b.sy>0&&b.sz>0&&Math.abs(b.bank)<.081);
  if(id==='impact')eps(b.sx*b.sy*b.sz,1);
  for(const value of Object.values(b))if(typeof value==='number')assert(Number.isFinite(value));
 }
 if(id==='side'||id==='chase'||id==='run')eps(last,id==='run'?144:64);
}
eps(state('side',.8).sx,1.33);
eps(state('side',3.2).sx,.88);
eps(state('impact',1.2).y,0);
assert.ok(state('impact',1.19).y>0&&state('impact',1.37).sy<.75);
eps(state('impact',1.63).sy,1);
eps(state('run',4.4).y,2.05);
assert.ok(state('run',4.94).sy<.85);
eps(state('run',9).yaw,state('run',0).yaw);
eps(route(144).x,route(0).x);
eps(route(144).h,route(0).h);
assert.ok(state('chase',1.8).bank*state('chase',2.68).bank<0);
for(const rate of [30,60,120]){
 for(const id of ['side','chase','run']){
  let x=0;for(let i=0;i<(id==='run'?9:4)*rate;i++)x+=state(id,i/rate).speed/rate;
  eps(x,id==='run'?144:64);
 }
}
console.log('PASS original PlayerArt, 23 timelines, matched feet, distance, bend, landing, 30/60/120 Hz');
