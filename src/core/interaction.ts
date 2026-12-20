import * as THREE from 'three';
import type { Inventory,ItemSlot } from './inventory';
import type { DoorSystem } from './doors';
import type { GameAudio } from '../audio/audio';
import { PRODUCT_BY_ID,formatPrice } from '../data/products';

type Target={kind:'item'|'slot'|'door';id:string};
export class Interaction {
 private readonly ray=new THREE.Raycaster();
 private readonly items=new Map<string,THREE.Object3D>();
 private readonly hand=new THREE.Group();
 private readonly slots:Readonly<ItemSlot>[];
 private readonly marker:THREE.Mesh;
 private target:Target|null=null;
 private message='';private messageUntil=0;
 private readonly info:HTMLElement;
 private readonly hint:HTMLElement;
 private readonly hud:HTMLElement;
 private readonly rotateButton:HTMLButtonElement;
 private readonly actionButton:HTMLButtonElement;
 constructor(private readonly scene:THREE.Scene,private readonly camera:THREE.PerspectiveCamera,private readonly inventory:Inventory,private readonly doors:DoorSystem,private readonly audio:GameAudio,root:HTMLElement){
  this.slots=inventory.allSlots();
  for(const item of inventory.allItems()){const model=scene.getObjectByName(item.id);if(!model)throw new Error('Missing item model '+item.id);model.userData.itemId=item.id;this.items.set(item.id,model);}
  this.hand.position.set(.23,-.22,-.65);camera.add(this.hand);scene.add(camera);
  this.marker=new THREE.Mesh(new THREE.RingGeometry(.045,.055,32),new THREE.MeshBasicMaterial({color:0x92efb9,side:THREE.DoubleSide,depthWrite:false}));this.marker.rotation.x=-Math.PI/2;this.marker.visible=false;this.marker.userData.ignoreInteraction=true;scene.add(this.marker);
  this.hud=document.createElement('div');this.hud.className='interaction-hud';this.hud.hidden=true;
  this.hud.innerHTML='<div class="crosshair"></div><div class="interaction-hint"></div><div class="item-info"></div><div class="interaction-buttons"><button data-action="rotate">旋轉</button><button data-action="interact">互動</button></div>';
  root.appendChild(this.hud);this.info=this.hud.querySelector('.item-info')!;this.hint=this.hud.querySelector('.interaction-hint')!;this.rotateButton=this.hud.querySelector('[data-action=rotate]')!;this.actionButton=this.hud.querySelector('[data-action=interact]')!;
  this.rotateButton.addEventListener('click',()=>this.rotate());this.actionButton.addEventListener('click',()=>this.act());
 }
 setActive(active:boolean):void {this.hud.hidden=!active;this.marker.visible=false;this.target=null;}
 private tagged(object:THREE.Object3D):Target|null {let o:THREE.Object3D|null=object;while(o){if(typeof o.userData.itemId==='string')return {kind:'item',id:o.userData.itemId};if(typeof o.userData.doorId==='string')return {kind:'door',id:o.userData.doorId};o=o.parent;}return null;}
 private ignored(object:THREE.Object3D):boolean {let o:THREE.Object3D|null=object;while(o){if(o===this.camera||o.userData.ignoreInteraction)return true;o=o.parent;}return false;}
 private hits():THREE.Intersection[]{return this.ray.intersectObjects(this.scene.children,true).filter(h=>!this.ignored(h.object));}
 private findTarget():Target|null {
  this.scene.updateMatrixWorld(true);this.ray.setFromCamera(new THREE.Vector2(0,0),this.camera);this.ray.far=2.2;
  const hits=this.hits();const first=hits[0];const tagged=first?this.tagged(first.object):null;
  if(tagged?.kind==='door')return tagged;
  if(!this.inventory.held)return tagged?.kind==='item'?tagged:null;
  const origin=this.ray.ray.origin.clone(),direction=this.ray.ray.direction.clone();
  let best:Readonly<ItemSlot>|null=null,bestScore=Infinity;
  for(const slot of this.slots){
   if(!this.inventory.canPlace(slot.id))continue;
   const center=new THREE.Vector3(...slot.position);center.y+=.045;
   const delta=center.clone().sub(origin),depth=delta.dot(direction);if(depth<.1||depth>2.2)continue;
   const offset=delta.clone().addScaledVector(direction,-depth).length();if(offset>.22)continue;
   const distance=delta.length();this.ray.set(origin,delta.normalize());this.ray.far=Math.max(0,distance-.035);
   if(this.hits().length)continue;
   const score=offset+depth*.025;if(score<bestScore){bestScore=score;best=slot;}
  }
  return best?{kind:'slot',id:best.id}:null;
 }
 private syncItem(id:string):void {
  const item=this.inventory.getItem(id),model=this.items.get(id);if(!item||!model)return;
  if(item.location==='hand'){
   this.hand.add(model);model.position.set(0,-.06,0);model.rotation.set(...item.rotation);
   model.traverse(o=>{if(o instanceof THREE.Mesh)o.castShadow=false;});
  }else{
   const slot=this.inventory.getSlot(item.location);if(!slot)throw new Error('Missing item slot');
   this.scene.add(model);model.position.set(...slot.position);model.rotation.set(...item.rotation);
   model.traverse(o=>{if(o instanceof THREE.Mesh)o.castShadow=true;});
  }
 }
 private notify(message:string):void {this.message=message;this.messageUntil=performance.now()+1600;}
 act():void {
  const t=this.findTarget();if(!t){this.audio.play('error');this.notify('請靠近並瞄準物品或門');return;}
  if(t.kind==='door'){
   if(t.id==='entrance'){this.notify('入口為自動感應門');return;}
   this.doors.toggle(t.id);this.audio.play('door');return;
  }
  const held=this.inventory.held;
  const result=t.kind==='item'?this.inventory.pickup(t.id):this.inventory.place(t.id);
  if(!result.ok){this.audio.play('error');this.notify(result.reason);return;}
  this.syncItem(t.kind==='item'?t.id:held!.id);this.inventory.assertIntegrity();this.audio.play(t.kind==='item'?'pickup':'place');
 }
 rotate(dx=Math.PI/4,dy=0):void {const held=this.inventory.held;if(!held)return;const result=this.inventory.rotateHeld(dx,dy);if(result.ok)this.syncItem(held.id);}
 update():void {
  this.target=this.findTarget();const held=this.inventory.held,t=this.target;
  const item=held??(t?.kind==='item'?this.inventory.getItem(t.id):null);
  const product=item?.productId?PRODUCT_BY_ID.get(item.productId):null;
  const text=product?`${product.brand}｜${product.name}\n${formatPrice(product.price)} · ${product.description}\n條碼 ${product.barcode}\n有效期限 ${new Date(item!.expiresAt!).toLocaleDateString('zh-TW')}`:item?.kind==='carton'?'補貨紙箱｜倉庫物品':'';
  if(this.info.textContent!==text)this.info.textContent=text;this.info.hidden=!text;
  this.rotateButton.hidden=!held;
  const action=t?.kind==='door'?(t.id==='entrance'?'自動感應門':this.doors.get(t.id)?.target?'關門':'開門'):t?.kind==='slot'?'放置物品':t?.kind==='item'?'拿取商品':held?'尋找空置貨架或櫃台':'瞄準商品或設施';
  const hint=performance.now()<this.messageUntil?this.message:action;if(this.hint.textContent!==hint)this.hint.textContent=hint;
  this.actionButton.textContent=t?.kind==='slot'?'放置':t?.kind==='item'?'拿取':t?.kind==='door'?'開／關門':'互動';
  this.marker.visible=t?.kind==='slot';if(t?.kind==='slot'){const slot=this.inventory.getSlot(t.id)!;this.marker.position.set(slot.position[0],slot.position[1]+.006,slot.position[2]);}
 }
}
