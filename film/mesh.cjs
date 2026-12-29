'use strict';
// Small material batches keep the same authored meshes available to WebGL and Blender.
const T=require('three'),{RoundedBoxGeometry}=require('three/addons/geometries/RoundedBoxGeometry.js');
const tau=2*Math.PI,cache=new Map(),Y=new T.Vector3(0,1,0);
const palette={night:0x122738,hull:0x405968,steel:0x709099,snow:0xf9fcf0,ice:0xbae4df,lime:0xd1fc3b,orange:0xff692e,gold:0xffbd28,blue:0x197c86,black:0x091c2a};
function geom(type){
 if(!cache.has(type)){
 let [kind,n]=type.split(':');n=Number(n)||12;
 let v=kind==='cube'?new T.BoxGeometry():kind==='round'?new RoundedBoxGeometry(1,1,1,2,n):kind==='disk'?new T.CylinderGeometry(1,1,1,n):kind==='cone'?new T.ConeGeometry(1,1,n):kind==='cap'?new T.CylinderGeometry(.63,1,1,n):kind==='gem'?new T.OctahedronGeometry(1):kind==='ring'?new T.TorusGeometry(1,.06,6,n):new T.SphereGeometry(1,n,8);
 if(v.index)v=v.toNonIndexed();cache.set(type,v)
 }return cache.get(type)
}
function group(parent,name,x=0,y=0,z=0){
 const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
}
function build(parent,name,make,kind='normal'){
 const buckets={},m=new T.Matrix4(),nm=new T.Matrix3(),p=new T.Vector3(),q=new T.Quaternion();
 function shape(code,f,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 const flat=f<0;const color=new T.Color(flat?-f:f);const b=buckets[+flat]??={positions:[],normals:[],colors:[]};
 const a=geom(code).attributes;
 if(rx?.isQuaternion)q.copy(rx);else q.setFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
 m.compose(new T.Vector3(x,y,z),q,new T.Vector3(w,h,d));nm.getNormalMatrix(m);
 for(let i=0;i<a.position.count;i++){
   p.fromBufferAttribute(a.position,i).applyMatrix4(m);b.positions.push(p.x,p.y,p.z);
   p.fromBufferAttribute(a.normal,i).applyNormalMatrix(nm);b.normals.push(p.x,p.y,p.z);
   b.colors.push(color.r,color.g,color.b)
 }
 }
 const box=(...a)=>shape('cube',...a),rd=(c,x,y,z,w,h,d,r=.09,...rot)=>shape('round:'+r,c,x,y,z,w,h,d,...rot);
 const cyl=(c,x,y,z,r,h,n=12,...rot)=>shape('disk:'+n,c,x,y,z,r,h,r,...rot);
 const rod=(c,from,to,r,n=7)=>{
 const v=new T.Vector3(...to).sub(new T.Vector3(...from)),l=v.length(),pos=new T.Vector3(...from).lerp(new T.Vector3(...to),.5);
 shape('disk:'+n,c,...pos.toArray(),r,l,r,new T.Quaternion().setFromUnitVectors(Y,v.normalize()))
 };
 make({box,rd,cyl,shape,rod});
 for(const [f,b] of Object.entries(buckets)){
 let g=new T.BufferGeometry();
 for(const [key,attr] of [['position','positions'],['normal','normals'],['color','colors']])g.setAttribute(key,new T.Float32BufferAttribute(b[attr],3));
 let mat=new (+f?T.MeshBasicMaterial:T.MeshLambertMaterial)({vertexColors:true});
 const o=new T.Mesh(g,mat);o.name=name+(+f?' · light':'');parent.add(o);
 if(kind==='glass'){mat.transparent=true;mat.depthWrite=false;mat.opacity=.15}
 }
 return parent
}
function fade(node,alpha){
 node.visible=alpha>.001;
 if(node.visible)node.traverse(o=>{
  if(!o.isMesh)return;
  let m=o.material;
  if(m.userData.base===undefined)m.userData.base=m.opacity;
  m.opacity=alpha*m.userData.base;
  let trans=m.opacity<.999;
  if(trans!==m.transparent){m.transparent=trans;m.needsUpdate=true}
 })
}
module.exports={T,tau,group,build,fade,palette};
