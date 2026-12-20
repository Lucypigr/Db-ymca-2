import * as THREE from 'three';
import { OBSTACLES } from '../core/layout';
import type { Inventory } from '../core/inventory';
import { productModel,cartonModel } from './productModels';
import { PRODUCT_BY_ID } from '../data/products';

export function buildStore(scene:THREE.Scene,inventory:Inventory):void {
 const wall=new THREE.MeshStandardMaterial({color:0xe7e7df,roughness:.85});
 const steel=new THREE.MeshStandardMaterial({color:0xb8c0c3,metalness:.65,roughness:.32});
 const shelf=new THREE.MeshStandardMaterial({color:0xe2e3df,metalness:.25,roughness:.48});
 const dark=new THREE.MeshStandardMaterial({color:0x303b3c,roughness:.55});
 const glass=new THREE.MeshPhysicalMaterial({color:0xd9f4fa,transparent:true,opacity:.18,roughness:.1,metalness:.1,depthWrite:false});
 const counter=new THREE.MeshStandardMaterial({color:0x567d72,roughness:.48});
 const white=new THREE.MeshStandardMaterial({color:0xf5f3ea,roughness:.35});
 const glow=new THREE.MeshBasicMaterial({color:0xfff7df});
 function box(w:number,h:number,d:number,x:number,y:number,z:number,mat:THREE.Material){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const ctx=canvas.getContext('2d')!;
 ctx.fillStyle='#b8b9b4';ctx.fillRect(0,0,512,512);let seed=72;for(let i=0;i<12000;i++){seed=(seed*1664525+1013904223)>>>0;const x=seed%512;seed=(seed*1664525+1013904223)>>>0;const y=seed%512;ctx.fillStyle=i%2?'#ffffff12':'#30303012';ctx.fillRect(x,y,2,2);}ctx.strokeStyle='#888b88';ctx.lineWidth=5;ctx.strokeRect(0,0,512,512);
 const tile=new THREE.CanvasTexture(canvas);tile.colorSpace=THREE.SRGBColorSpace;tile.wrapS=tile.wrapT=THREE.RepeatWrapping;tile.repeat.set(20,20);tile.anisotropy=4;
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(10,10),new THREE.MeshStandardMaterial({map:tile,bumpMap:tile,bumpScale:.002,roughness:.32,metalness:.06}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
 box(14,.1,6,0,-.06,8,dark);box(10,.12,10,0,3.36,0,wall);
 for(const o of OBSTACLES){const [x,y,z]=o.position,[w,h,d]=o.size;
  if(o.id.startsWith('front-')){box(w,.4,d,x,.2,z,dark);box(w,2.3,d*.35,x,1.55,z,glass);box(w,.6,d,x,3,z,counter);for(const dx of [-w/2,0,w/2])box(.06,2.4,.09,x+dx,1.6,z,steel);}
  else if(o.id.startsWith('shelf-')){box(w,.12,d,x,.06,z,dark);box(.045,h,d,x-.025,h/2,z,shelf);for(const level of [.55,1.03,1.51]){box(w,.045,d,x,level,z,shelf);box(.025,.045,d,x+w/2,level,z,white);}for(const dz of [-d/2+.035,d/2-.035])box(.065,h,.065,x,h/2,z+dz,steel);}
  else if(o.id==='cooler'||o.id==='fresh-display'){const side=o.id==='cooler'?1:-1;box(w,.16,d,x,.08,z,dark);box(.08,h,d,x+side*(w/2-.04),h/2,z,steel);box(w,.12,d,x,h-.06,z,white);for(const level of [.49,.98,1.47,1.96].filter(level=>level<h-.08))box(w,.045,d,x,level,z,shelf);for(const dz of [-d/2+.04,d/2-.04])box(w,h,.08,x,h/2,z+dz,steel);box(w*.85,.025,d*.95,x,h-.14,z,glow);}
  else if(o.id==='warehouse-rack'){for(const dx of [-w/2+.035,w/2-.035])for(const dz of [-d/2+.035,d/2-.035])box(.07,h,.07,x+dx,h/2,z+dz,steel);for(const level of [.12,.77,1.42])box(w,.06,d,x,level,z,shelf);}
  else if(o.id==='counter'||o.id==='service-station'){box(w,h-.08,d,x,(h-.08)/2,z,counter);box(w+.04,.08,d+.04,x,h-.04,z,white);}
  else box(w,h,d,x,y,z,wall);
 }
 box(.42,.3,.12,-3.9,1.43,3.5,dark);box(.34,.21,.012,-3.9,1.43,3.43,glow);box(.12,.18,.12,-3.9,1.19,3.5,steel);
 box(.24,.08,.2,-2.9,1.14,3.4,dark);
 box(.45,.38,.43,3.1,1.29,3.8,steel);box(.32,.23,.02,3.1,1.3,3.57,dark);
 box(.48,.65,.45,4.1,1.425,3.8,dark);box(.33,.2,.02,4.1,1.52,3.56,steel);
 for(const x of [-3,0,3])for(const z of [-2,1,4]){box(.28,.055,1.5,x,3.24,z,glow);}
 function sign(text:string,w:number,h:number,x:number,y:number,z:number,angle=0,bg='#315c50',fg='#ffffff'){
  const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d')!;g.fillStyle=bg;g.fillRect(0,0,512,128);g.fillStyle=fg;g.font='bold 56px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,64,480);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.8,side:THREE.DoubleSide}));m.position.set(x,y,z);m.rotation.y=angle;m.userData.ignoreInteraction=true;scene.add(m);
 }
 sign('便利人生 · CONVENIENCE LIFE',5.6,.48,0,2.95,5.09);
 sign('冷藏飲品',1.8,.24,3.99,2.15,.1,-Math.PI/2);
 sign('鮮食專區',1.6,.22,-3.99,1.23,.2,Math.PI/2);
 sign('員工專用',1.3,.24,-.2,2.6,-3.02);
 sign('結帳服務',1.6,.24,-3.3,2.65,3.75);
 sign('咖啡・微波加熱',2.1,.24,3.7,2.5,3.45);
 for(const slot of inventory.allSlots()){
  const item=inventory.itemAt(slot.id);if(!item?.productId)continue;const p=PRODUCT_BY_ID.get(item.productId)!;const [x,y,z]=slot.position;
  if(p.zone==='drinks')sign(`$${p.price}`,.13,.035,3.995,y-.035,z,-Math.PI/2,'#ffffff','#222222');
  else if(p.zone==='fresh')sign(`$${p.price}`,.16,.035,-3.995,y-.035,z,Math.PI/2,'#ffffff','#222222');
  else sign(`$${p.price}`,.15,.035,x+.17,y-.045,z,Math.PI/2,'#ffffff','#222222');
 }
 for(const item of inventory.allItems()){const slot=inventory.getSlot(item.location);if(!slot)continue;const model=item.kind==='carton'?cartonModel():productModel(item.productId!);model.position.set(...slot.position);model.name=item.id;scene.add(model);}
}
