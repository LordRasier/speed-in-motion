'use strict';
const {shots}=require('./motion.cjs'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const {chromium}=require('playwright');
async function check(){
 const payload=require('esbuild').buildSync({stdin:{contents:"window.paint=require('./paint.cjs').painter;window.toPlate=require('./plates.cjs').painter",resolveDir:__dirname},bundle:true,write:false}).outputFiles[0].text;
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({offline:true});
  await p.addScriptTag({content:payload});
  await p.evaluate(()=>{window.draw=paint(480,270);window.plate=toPlate(768,432)});
  fs.mkdirSync('test-results',{recursive:true});
  for(const {id}of shots){
   const {diff,jpg}=await p.evaluate(id=>{
    const t=({impact:1.37,side:.81,chase:1.61,run:4.45,1:.81,2:1.31,3:.91,4:1.3,5:1,6:1.373,7:1.35,8:3.24,9:1.7,10:1.5,11:1.5,12:1.34,13:1.9,14:1.693,15:2.05,16:1.78,17:1.85,18:1.4,19:1.94})[id];
    const pix=on=>draw(id,t,on).getContext('2d').getImageData(0,0,480,270).data;
    const a=pix(false),b=pix(true);let diff=0;
    for(let n=0;n<a.length;n+=4)if(Math.abs(a[n]-b[n])+Math.abs(a[n+1]-b[n+1])+Math.abs(a[n+2]-b[n+2])>15)diff++;
    return {diff,jpg:(id==='run'?draw(id,t):plate(id,t)).toDataURL('image/jpeg',.96).split(',')[1]}
   },id);
   console.log(id,diff);
   fs.writeFileSync('test-results/cue-'+id+'.jpg',Buffer.from(jpg,'base64'));
   assert(diff>28,'No visible change at cue '+id);
  }
  console.log('PASS 23 offline visual comparisons')
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1});
