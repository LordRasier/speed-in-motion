'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),{once}=require('node:events'),{spawn}=require('node:child_process');
const {shots}=require('./motion.cjs');
async function start(){
 const mode=process.argv[2]||'preview',ids=process.argv.slice(3).map(x=>Number(x)||x);
 const entry=mode==='preview'||mode==='run'?'paint.cjs':'plates.cjs';
 const js=require('esbuild').buildSync({stdin:{contents:"window.make=require('./"+entry+"').painter",resolveDir:__dirname},bundle:true,write:false}).outputFiles[0].text;
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({offline:true});p.on('pageerror',e=>console.log(e.message));await p.addScriptTag({content:js});
 const width=mode==='preview'?640:mode==='run'?1600:mode==='pairs'?864:768;
 await p.evaluate(w=>{
  const render=make(w,w*9/16);
  window.frames=(id,n,l=1)=>Array.from({length:l},(_,i)=>render(id,(n+i)/60).toDataURL('image/jpeg',.962).split(',')[1])
 },width);
 const dest=path.resolve(__dirname,'../media'),clips=path.join(dest,'clips');fs.mkdirSync(clips,{recursive:true});
 if(mode==='preview'){
  fs.mkdirSync('test-results',{recursive:true});
  const times=[0,.55,1.25,1.74,2.54,3.26,3.89,4.31,4.76,5.02,5.88,6.84,7.23,7.58,8.47,9];
  for(let i=0;i<times.length;i++)fs.writeFileSync('test-results/shot'+String(i).padStart(2,'0')+'.jpg',Buffer.from(await p.evaluate(t=>frames('run',60*t)[0],times[i]),'base64'));
  return
 }
 for(const id of ids){
 const def=shots.find(x=>x.id===id),name=typeof id==='number'?fs.readdirSync(path.join(dest,'gallery')).find(n=>n.startsWith(String(id).padStart(2,'0')+'-')).replace('.gif','.mp4'):{side:'combined-2d.mp4',chase:'combined-3d.mp4',impact:'01B-impact-absorption.mp4',run:'Switchback.mp4'}[id];
 const target=path.join(id==='run'?dest:clips,name);
 const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','60','-i','-','-an','-pix_fmt','yuv420p','-c:v','libx264','-threads','4','-preset','veryfast','-crf','15','-movflags','+faststart',target],{stdio:['pipe','inherit','inherit']});
 const done=once(ff,'close'),start=Date.now();
 try{
 for(let n=0;n<def.duration*60;n+=5){
  const group=await p.evaluate(([id,n])=>frames(id,n,5),[id,n]);
  for(let str of group)if(!ff.stdin.write(Buffer.from(str,'base64')))await once(ff.stdin,'drain');
  if(n%120===0)console.log(id,n,Math.round((Date.now()-start)/1000)+' s')
 }
 }finally{ff.stdin.end()}
 if((await done)[0]!==0)throw Error('encoder');
 console.log(name,fs.statSync(target).size)
 }
 }finally{await browser.close()}
}
start().catch(e=>{console.error(e);process.exitCode=1});
