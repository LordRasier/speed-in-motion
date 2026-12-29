'use strict';
const {painter:scene,canvas}=require('./paint.cjs'),{state,shots}=require('./motion.cjs');
function painter(w,h){
 const render=scene(w,h),canvasList=[];
 return function(id,t){
  const pair=typeof id!=='number',n=pair?2:1;
  const c=canvasList[n]??=canvas(n*w,h+48),g=c.getContext('2d'),a=state(id,t);
  const ink='#112431',lime='#d0fb42',text='#fffef1',muted='#c1d9da';
  const write=(s,x,y,size,color,align='left',font='Arial')=>{
   g.fillStyle=color;g.font='bold '+size+'px '+font;g.textAlign=align;g.fillText(s,x,y)
  };
  g.fillStyle=ink;g.fillRect(0,0,c.width,c.height);
  for(let i=0;i<n;i++){
   const x=i*w,accent=pair&&!i?muted:lime;
   g.save();g.translate(x+22,14);g.transform(1,0,-.31,1,0,0);g.fillStyle=accent;
   for(let k=0;k<3;k++)g.fillRect(10*k,0,6,19);g.restore();
   const title=pair?(i?{side:'COMBINED 2D',chase:'COMBINED 3D',impact:'IMPACT ABSORPTION'}[id]:'BASELINE'):shots.find(p=>p.id===id).name.toUpperCase();
   if(!pair)write(String(id).padStart(2,'0'),x+59,32,22,accent);
   write(title,x+(pair?59:102),32,22,text);
   let label=Math.round(a.speed*3.6)+' km/h';
   if(pair)label=Math.round(a.speed*3.6)+' km/h    '+a.s.toFixed(1)+' m';
   if(id==='impact')label=(t<1.2?'AIR':'CONTACT')+'    '+(i?a.sy:1).toFixed(2)+'×';
   write(label,x+w-20,31,20,accent,'right','Consolas');
   g.drawImage(render(id,t,!pair||i===1),x,48);
   g.fillStyle=accent;g.fillRect(x,45,w*t/4,3)
  }
  if(pair){g.fillStyle=ink;g.fillRect(w-2,46,4,h+2)}
  return c
 }
}
module.exports={painter};
