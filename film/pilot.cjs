'use strict';
// Source of truth: the PlayerArt children in Camera-Techniques.blend.
// The only new transforms are the route, acting and a uniform world-unit conversion.
const {T,group,build,fade}=require('./mesh.cjs');
const model=require('./player.json');
function pilot(scene){
 const root=group(scene,'01 · Pilot route'),body=group(root,'02 · Suspension'),art=group(body,'03 · PlayerArt');
 const units=.86;
 art.scale.fromArray(model.scale).multiplyScalar(units);
 const byName={};
 for(const part of model.parts){
  const g=new T.BufferGeometry(),rgb=new T.Color(),colors=[];
  for(const code of part.colors){
   rgb.setHex(code);
   for(let j=0;j<3;j++)colors.push(rgb.r,rgb.g,rgb.b)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(part.xyz,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.computeVertexNormals();
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  mat.forceSinglePass=true;
  const node=new T.Mesh(g,mat);
  node.name=part.name;byName[part.name]=node;art.add(node)
 }
 // Rotate around the source hull center and resolve its lowest point against the deck.
 const hull=byName.Pilot.geometry.attributes.position,p=new T.Vector3(),points=new Map();
 for(let j=0;j<hull.count;j++){
  p.fromBufferAttribute(hull,j).multiply(art.scale);
  points.set(p.toArray().join(','),p.clone())
 }
 byName.Pilot.geometry.computeBoundingBox();
 art.position.y=-byName.Pilot.geometry.boundingBox.getCenter(p).y*art.scale.y;
 for(const v of points.values())v.add(art.position);
 const shadow=group(scene,'Contact shadow');
 for(const [size,color,y,opacity]of [[.712,0x335457,.0,.23],[.552,0x233f45,.003,.30]]){
  const layer=group(shadow,'Contact');
  build(layer,'Shadow',({shape})=>shape('disk:32',-color,0,y,0,size,.004,size*.79),'glass');
  layer.children[0].material.opacity=opacity
 }
 return s=>{
  const h=s.hero;
  root.position.set(h.x,h.y,h.z);root.rotation.y=h.yaw;
  const strain=h.scale-1;
  body.scale.set(1-.56*strain,h.scale,1-.4*strain);
  body.rotation.set(h.lean,0,h.roll,'YXZ');
  let bottom=Infinity;
  for(const v of points.values())bottom=Math.min(bottom,p.copy(v).multiply(body.scale).applyQuaternion(body.quaternion).y);
  body.position.y=-bottom+.005;
  const {smile,wink}=h,lift=.68*h.look+.29*h.flight+.29*smile;
  const focus=.93*h.running*(1-.76*smile),dx=.126*h.gaze,dz=.079*h.look+.024*h.flight;
  for(const side of ['L','R']){
   const sign=side==='L'?-1:1,shut=Math.max(h.blink,side==='L'?wink:0);
   const eye=byName['PlayerEye_'+side],lid=byName['PlayerLid_'+side],brow=byName['PlayerBrow_'+side];
   const x=.043+sign*.373+dx,y=1.16+dz*(1-.46*smile)+.049*smile;
   eye.position.set(x,y,0);eye.scale.set(1-.13*shut,(1-shut)*(1-.235*focus+.069*lift),1);
   lid.position.set(x,y-.049,0);lid.scale.set(shut,shut,1);
   brow.position.set(x-.013*sign,1.414+.146*lift+.52*dz-.042*focus+.0235*wink*sign,0);
   brow.scale.set(1,.72+.47*lift+.12*smile,1);
   brow.rotation.z=sign*(.32*focus-.19*smile)-.034*h.roll
  }
  byName.PlayerSmile.position.set(.043+dx,.958+.22*dz,0);
  byName.PlayerSmile.scale.set(smile,smile,1);
  fade(root,s.view.heroAlpha);
  shadow.position.set(h.x,.03,h.z);shadow.scale.setScalar(1-.16*h.y);
  fade(shadow,s.view.heroAlpha/(1+1.7*h.y))
 }
}
module.exports={pilot};
