'use strict';
// Render an orthographic turnaround directly from the same PlayerArt as both shots.
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
async function main(){
 const code=require('esbuild').buildSync({
  stdin:{contents:"window.P=require('./pilot.cjs');window.T=require('three');window.D=require('./motion.cjs')",resolveDir:__dirname},
  nodePaths:(process.env.NODE_PATH||'').split(path.delimiter),bundle:true,write:false
 }).outputFiles[0].text;
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({offline:true});
  await page.addScriptTag({content:code});
  const png=await page.evaluate(()=>{
   const sheet=document.createElement('canvas');sheet.width=1760;sheet.height=548;
   const ctx=sheet.getContext('2d'),ink='#10212b',lime='#cefa35',paper='#f6f8ef';
   const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
   function text(value,x,y,font,c,align='left'){ctx.textAlign=align;ctx.fillStyle=c;ctx.font=font;ctx.fillText(value,x,y)}
   rect(0,0,1760,548,paper);rect(0,0,1760,78,ink);
   ctx.save();ctx.transform(1,0,-.32,1,0,0);for(let j=0;j<3;j++)rect(50+15*j,24,9,30,lime);ctx.restore();
   text('PLAYER ART   /   THE PILOT',108,50,'bold 30px Arial',paper);
   text('SPEED IN MOTION     1.0',1726,49,'bold 22px Consolas',lime,'right');
   const scene=new T.Scene(),update=P.pilot(scene),cam=new T.OrthographicCamera(-1,1,1,-1,.05,20);
   const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
   renderer.setSize(860,860);ctx.imageSmoothingQuality='high';
   const list=[['FRONT',0,0,0],['THREE-QUARTER',.6,.32,14.57],['SIDE',Math.PI/2,0,0],['REAR',Math.PI+.55,.42,0]];
   for(const [i,[label,yaw,elevation,t]]of list.entries()){
    const x=i*440;
    if(i)rect(x,110,2,400,'#d9e3da');
    const h=D.state('run',0);Object.assign(h,{x:0,y:0,z:0,scale:1,lean:0,roll:0,yaw:0,look:0,flight:0,running:0,wink:i===1?1:0});update({hero:h,view:{heroAlpha:1}});
    cam.position.set(5*Math.sin(yaw)*Math.cos(elevation),.56+5*Math.sin(elevation),5*Math.cos(yaw)*Math.cos(elevation));
    cam.lookAt(0,.56,0);
    renderer.render(scene,cam);
    rect(x+38,405,364,2,'#c3d6ce');ctx.drawImage(renderer.domElement,x+5,93,430,430);
    text(label,x+220,502,'bold 22px Consolas','#284955','center');
   }
   return sheet.toDataURL('image/png').split(',')[1]
  });
  fs.writeFileSync(path.join(__dirname,'../media/player-reference.png'),Buffer.from(png,'base64'));
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
