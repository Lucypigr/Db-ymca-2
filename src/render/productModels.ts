import * as THREE from 'three';
import { PRODUCTS, type ProductDefinition } from '../data/products';

function packaging(p:ProductDefinition):THREE.CanvasTexture {
 const c=document.createElement('canvas');c.width=512;c.height=1024;
 const g=c.getContext('2d')!;
 g.fillStyle=p.primary;g.fillRect(0,0,512,1024);
 g.fillStyle=p.secondary;g.fillRect(0,0,512,180);g.fillRect(0,760,512,264);
 g.fillStyle='#ffffff';g.font='bold 42px sans-serif';g.textAlign='center';g.fillText(p.brand,256,108,460);
 g.fillStyle='#fffdf1';g.beginPath();g.ellipse(256,420,205,180,0,0,Math.PI*2);g.fill();
 g.fillStyle=p.secondary;g.font='bold 52px sans-serif';g.fillText(p.name,256,405,420);
 g.font='30px sans-serif';g.fillText(p.description,256,475,410);
 g.strokeStyle=p.secondary;g.lineWidth=3;
 for(let i=0;i<5;i++){g.beginPath();g.ellipse(256,625,50+i*25,18+i*8,-.2,0,Math.PI*2);g.stroke();}
 g.fillStyle='#fff';g.fillRect(145,800,222,135);g.fillStyle='#171717';
 for(let i=0;i<45;i++){const w=1+(i*13%4);g.fillRect(153+i*4.5,812,w,90);}
 g.font='20px monospace';g.fillText(p.barcode,256,925);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}

const metal=new THREE.MeshStandardMaterial({color:0xc4c7ca,metalness:.8,roughness:.25});
const templates=new Map<string,THREE.Group>();

function build(p:ProductDefinition):THREE.Group {
 const group=new THREE.Group();const [w,h,d]=p.dimensions;
 const label=new THREE.MeshStandardMaterial({map:packaging(p),roughness:.52,metalness:p.shape==='can'?.18:0});
 const plain=new THREE.MeshStandardMaterial({color:p.primary,roughness:.42});
 const accent=new THREE.MeshStandardMaterial({color:p.secondary,roughness:.38});
 function add(geo:THREE.BufferGeometry,mat:THREE.Material|THREE.Material[],y:number,x=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;group.add(m);return m;}
 if(p.shape==='bottle'){
  const r=w/2;const profile=[[0,0],[r*.82,0],[r,.012],[r,h*.72],[r*.93,h*.78],[r*.55,h*.88],[r*.43,h*.94],[0,h*.94]].map(a=>new THREE.Vector2(a[0],a[1]));
  add(new THREE.LatheGeometry(profile,24),plain,0);
  add(new THREE.CylinderGeometry(r*1.008,r*1.008,h*.48,24,1,true),label,h*.44);
  add(new THREE.CylinderGeometry(r*.47,r*.47,h*.075,24),accent,h*.962);
  for(let i=0;i<3;i++)add(new THREE.TorusGeometry(r*.95,.001,5,24),plain,.018+i*.009).rotation.x=Math.PI/2;
 }else if(p.shape==='can'){
  add(new THREE.CylinderGeometry(w*.49,w*.49,h*.94,28),[label,metal,metal],h*.5);
  for(const y of [.004,h-.004])add(new THREE.TorusGeometry(w*.46,.002,6,28),metal,y).rotation.x=Math.PI/2;
  const tab=add(new THREE.TorusGeometry(w*.13,.002,6,16),metal,h*.975);tab.rotation.x=Math.PI/2;tab.scale.x=1.5;
 }else if(p.shape==='cup'){
  add(new THREE.CylinderGeometry(w*.48,w*.36,h*.91,28),[label,plain,plain],h*.455);
  add(new THREE.CylinderGeometry(w*.5,w*.5,h*.07,28),accent,h*.965);
 }else if(p.shape==='triangle'||p.shape==='sandwich'){
  const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.closePath();
  const geo=new THREE.ExtrudeGeometry(s,{depth:d*.88,bevelEnabled:true,bevelThickness:d*.05,bevelSize:.003,bevelSegments:2,steps:1});geo.translate(0,0,-d*.44);
  const uv=geo.getAttribute('uv');const pos=geo.getAttribute('position');for(let i=0;i<uv.count;i++)uv.setXY(i,pos.getX(i)/w+.5,pos.getY(i)/h);uv.needsUpdate=true;
  add(geo,[label,plain],0);
 }else if(p.shape==='bag'){
  const geo=new THREE.SphereGeometry(1,24,16);geo.scale(w*.49,h*.46,d*.5);
  add(geo,label,h*.5);
  for(const y of [.009,h-.009])add(new THREE.BoxGeometry(w*.94,.012,d*.2),accent,y);
 }else if(p.shape==='tray'){
  add(new THREE.BoxGeometry(w,h*.65,d),new THREE.MeshStandardMaterial({color:0x242424,roughness:.38}),h*.325);
  add(new THREE.BoxGeometry(w*.98,h*.28,d*.98),plain,h*.79);
  add(new THREE.BoxGeometry(w*.62,.002,d*.95),label,h*.94);
 }else{
  add(new THREE.BoxGeometry(w,h,d),[plain,plain,accent,plain,label,label],h*.5);
  if(p.shape==='carton')add(new THREE.BoxGeometry(w*.8,.004,d*.7),accent,h+.002);
 }
 return group;
}
export function productModel(id:string):THREE.Group {
 let t=templates.get(id);if(!t){const p=PRODUCTS.find(x=>x.id===id);if(!p)throw new Error('Unknown product '+id);t=build(p);templates.set(id,t);}return t.clone(true);
}
export function cartonModel():THREE.Group {
 const g=new THREE.Group();const mat=new THREE.MeshStandardMaterial({color:0xb48a55,roughness:.95});const tape=new THREE.MeshStandardMaterial({color:0xd3b17a,roughness:.6});
 const box=new THREE.Mesh(new THREE.BoxGeometry(.4,.3,.3),mat);box.position.y=.15;box.castShadow=true;box.receiveShadow=true;g.add(box);
 const strip=new THREE.Mesh(new THREE.BoxGeometry(.055,.002,.3),tape);strip.position.y=.301;g.add(strip);return g;
}
