import * as THREE from 'three';
import { DOORS } from '../core/layout';
import type { DoorSystem } from '../core/doors';

export class DoorModels {
 readonly roots=new Map<string,THREE.Group>();
 private readonly animations=new Map<string,(p:number)=>void>();
 constructor(scene:THREE.Scene){
  const frame=new THREE.MeshStandardMaterial({color:0x9da8ad,metalness:.65,roughness:.28});
  const glass=new THREE.MeshPhysicalMaterial({color:0xc9e5e8,transparent:true,opacity:.22,roughness:.09,metalness:.1,depthWrite:false});
  const solid=new THREE.MeshStandardMaterial({color:0x77837e,roughness:.52});
  const handle=new THREE.MeshStandardMaterial({color:0x4b5153,metalness:.8,roughness:.23});
  function box(parent:THREE.Group,w:number,h:number,d:number,x:number,y:number,z:number,mat:THREE.Material){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.receiveShadow=true;parent.add(m);return m;}
  function panel(w:number,h:number,transparent:boolean){const g=new THREE.Group();box(g,w-.06,h-.08,.025,0,0,0,transparent?glass:solid);for(const x of [-w/2+.018,w/2-.018])box(g,.036,h,.055,x,0,0,frame);for(const y of [-h/2+.018,h/2-.018])box(g,w,.036,.055,0,y,0,frame);if(transparent)box(g,w-.08,.045,.028,0,-.15,0,frame);return g;}
  for(const d of DOORS){
   const root=new THREE.Group();root.name=d.id;root.userData.doorId=d.id;root.position.set(...d.position);scene.add(root);this.roots.set(d.id,root);
   if(d.mode==='slide'){
    const half=d.size[0]/2;const left=panel(half,d.size[1],true),right=panel(half,d.size[1],true);root.add(left,right);
    this.animations.set(d.id,p=>{left.position.x=-half/2-half*p;right.position.x=half/2+half*p;});
   }else{
    const cooler=d.id.startsWith('cooler-door');const width=cooler?d.size[2]:d.size[0];
    const pivot=new THREE.Group();pivot.position.set(cooler?0:-width/2,0,cooler?-width/2:0);root.add(pivot);
    const leaf=panel(width,d.size[1],cooler);pivot.add(leaf);
    if(cooler){leaf.rotation.y=-Math.PI/2;leaf.position.z=width/2;}else leaf.position.x=width/2;
    box(leaf,.045,.24,.07,width/2-.1,-.05,.06,handle);
    this.animations.set(d.id,p=>{pivot.rotation.y=-p*Math.PI*.48;});
   }
  }
  for(const fn of this.animations.values())fn(0);
 }
 update(doors:DoorSystem):void {for(const d of doors.all())this.animations.get(d.id)?.(d.progress);}
}
