import { PRODUCT_BY_ID } from '../data/products';
export type Vec3 = readonly [number, number, number];
export type ItemKind = 'product' | 'carton';
export interface ItemInstance {
  readonly id: string;
  readonly kind: ItemKind;
  readonly productId: string | null;
  readonly expiresAt: number | null;
  location: string;
  rotation: Vec3;
}
export interface ItemSlot {
  readonly id: string;
  readonly kind: 'shelf' | 'counter' | 'warehouse';
  readonly position: Vec3;
  readonly accepts: readonly ItemKind[];
  readonly maxDimensions: Vec3;
}
export interface InventorySnapshot {
  items: ItemInstance[];
  heldId: string | null;
}
export type InteractionResult = {ok:true} | {ok:false;reason:string};
const failure = (reason:string):InteractionResult => ({ok:false,reason});
export class Inventory {
  private readonly items = new Map<string, ItemInstance>();
  private readonly slots = new Map<string, ItemSlot>();
  private readonly occupancy = new Map<string, string>();
  private heldId: string | null = null;
  constructor(slots: readonly ItemSlot[], items: readonly ItemInstance[]) {
    for (const slot of slots) {
      if (!slot.id || slot.id === 'hand' || this.slots.has(slot.id)) throw new Error('Duplicate or reserved slot: '+slot.id);
      if (slot.maxDimensions.some(n=>!Number.isFinite(n)||n<=0) || slot.position.some(n=>!Number.isFinite(n))) throw new Error('Invalid slot geometry');
      this.slots.set(slot.id, {...slot});
    }
    for (const item of items) {
      if (!item.id || this.items.has(item.id)) throw new Error('Duplicate item: '+item.id);
      if (item.kind === 'product' && (!item.productId || !PRODUCT_BY_ID.has(item.productId))) throw new Error('Unknown product');
      if (item.kind === 'carton' && item.productId !== null) throw new Error('Invalid carton');
      const slot = this.slots.get(item.location);
      if (!slot || this.occupancy.has(slot.id) || !this.fits(item,slot)) throw new Error('Invalid initial placement: '+item.id);
      this.items.set(item.id,{...item,rotation:[...item.rotation]});
      this.occupancy.set(slot.id,item.id);
    }
  }
  private fits(item:ItemInstance,slot:ItemSlot):boolean {
    if (!slot.accepts.includes(item.kind)) return false;
    const dimensions:Vec3 = item.kind==='carton'?[.4,.3,.3]:PRODUCT_BY_ID.get(item.productId!)!.dimensions;
    return dimensions.every((n,i)=>n<=slot.maxDimensions[i]);
  }
  get held():Readonly<ItemInstance>|null {return this.heldId?this.getItem(this.heldId):null;}
  getItem(id:string):Readonly<ItemInstance>|null {const item=this.items.get(id);return item?{...item,rotation:[...item.rotation]}:null;}
  getSlot(id:string):Readonly<ItemSlot>|null {const slot=this.slots.get(id);return slot?{...slot}:null;}
  itemAt(slotId:string):Readonly<ItemInstance>|null {const id=this.occupancy.get(slotId);return id?this.getItem(id):null;}
  allItems():Readonly<ItemInstance>[] {return [...this.items.keys()].map(id=>this.getItem(id)!);}
  allSlots():Readonly<ItemSlot>[] {return [...this.slots.values()].map(slot=>({...slot}));}
  canPlace(slotId:string):boolean {
    if(!this.heldId)return false;
    const slot=this.slots.get(slotId);
    return !!slot&&!this.occupancy.has(slotId)&&this.fits(this.items.get(this.heldId)!,slot);
  }
  pickup(id:string):InteractionResult {
    if(this.heldId) return failure('請先放下手中的物品');
    const item=this.items.get(id);
    if(!item || item.location==='hand' || this.occupancy.get(item.location)!==id) return failure('找不到物品');
    this.occupancy.delete(item.location);
    item.location='hand';item.rotation=[0,0,0];this.heldId=id;
    return {ok:true};
  }
  place(slotId:string):InteractionResult {
    if(!this.heldId)return failure('目前沒有手持物品');
    const slot=this.slots.get(slotId);
    if(!slot)return failure('此處不能放置物品');
    if(this.occupancy.has(slotId))return failure('此位置已有物品');
    const item=this.items.get(this.heldId)!;
    if(!this.fits(item,slot))return failure('物品尺寸或種類不適合此位置');
    item.location=slotId;item.rotation=[0,0,0];
    this.occupancy.set(slotId,item.id);this.heldId=null;
    return {ok:true};
  }
  rotateHeld(dx:number,dy:number):InteractionResult {
    if(!this.heldId)return failure('目前沒有手持物品');
    if(!Number.isFinite(dx)||!Number.isFinite(dy))return failure('無效旋轉');
    const item=this.items.get(this.heldId)!;
    const tau=Math.PI*2;
    item.rotation=[(item.rotation[0]+dy)%tau,(item.rotation[1]+dx)%tau,0];
    return {ok:true};
  }
  snapshot():InventorySnapshot {return {items:this.allItems().map(item=>({...item})),heldId:this.heldId};}
  assertIntegrity():void {
    const seen=new Set<string>();let heldCount=0;
    for(const item of this.items.values()){
      if(item.location==='hand'){heldCount++;if(item.id!==this.heldId)throw new Error('Held item mismatch');continue;}
      if(seen.has(item.location)||this.occupancy.get(item.location)!==item.id||!this.slots.has(item.location))throw new Error('Invalid item location');
      seen.add(item.location);
    }
    if(heldCount!==(this.heldId?1:0)||seen.size!==this.occupancy.size)throw new Error('Inventory integrity failure');
  }
}
