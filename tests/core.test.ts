import {describe,it,expect} from 'vitest';
import {PRODUCTS,PRODUCT_BY_ID,formatPrice} from '../src/data/products';
import {createInitialInventory} from '../src/core/layout';
import {Inventory} from '../src/core/inventory';
import {DoorSystem} from '../src/core/doors';
import {sanitizeSettings} from '../src/core/settings';
describe('product catalogue',()=>{
  it('contains exactly twelve unique products',()=>{expect(PRODUCTS).toHaveLength(12);expect(PRODUCT_BY_ID.size).toBe(12);});
  it('has unique barcodes',()=>expect(new Set(PRODUCTS.map(p=>p.barcode)).size).toBe(12));
  it('uses positive real-world dimensions',()=>expect(PRODUCTS.every(p=>p.dimensions.every(n=>n>0&&n<.5))).toBe(true));
  it('defines expiry metadata',()=>expect(PRODUCTS.every(p=>p.shelfLifeDays>0)).toBe(true));
  it('formats Taiwan dollars',()=>expect(formatPrice(109)).toBe('NT$ 109'));
});
describe('inventory conservation',()=>{
  it('creates 72 products and four cartons',()=>{const i=createInitialInventory();expect(i.allItems()).toHaveLength(76);i.assertIntegrity();});
  it('picks up an existing item without duplication',()=>{const i=createInitialInventory();expect(i.pickup('item-water-0').ok).toBe(true);expect(i.held?.id).toBe('item-water-0');expect(i.itemAt('stock-water-0')).toBeNull();expect(i.allItems()).toHaveLength(76);i.assertIntegrity();});
  it('rejects holding multiple items',()=>{const i=createInitialInventory();i.pickup('item-water-0');expect(i.pickup('item-tea-0').ok).toBe(false);i.assertIntegrity();});
  it('returns an item to its original shelf',()=>{const i=createInitialInventory();i.pickup('item-water-0');expect(i.place('stock-water-0').ok).toBe(true);expect(i.held).toBeNull();expect(i.itemAt('stock-water-0')?.id).toBe('item-water-0');i.assertIntegrity();});
  it('places an item on the counter',()=>{const i=createInitialInventory();i.pickup('item-bento-0');expect(i.place('counter-0').ok).toBe(true);expect(i.itemAt('counter-0')?.productId).toBe('bento');i.assertIntegrity();});
  it('rejects occupied slots without losing items',()=>{const i=createInitialInventory();i.pickup('item-water-0');expect(i.place('stock-tea-0').ok).toBe(false);expect(i.held?.id).toBe('item-water-0');i.assertIntegrity();});
  it('rejects cartons on product-only slots',()=>{const i=createInitialInventory();i.pickup('carton-0');expect(i.place('counter-0').ok).toBe(false);expect(i.place('warehouse-4').ok).toBe(true);i.assertIntegrity();});
  it('rotates held items and resets orientation when placed',()=>{const i=createInitialInventory();i.pickup('item-coffee-0');i.rotateHeld(.5,.3);expect(i.held?.rotation).toEqual([.3,.5,0]);i.place('counter-0');expect(i.itemAt('counter-0')?.rotation).toEqual([0,0,0]);});
  it('rejects nonfinite rotation',()=>{const i=createInitialInventory();i.pickup('item-water-0');expect(i.rotateHeld(Infinity,0).ok).toBe(false);});
  it('rejects unknown item and slot identifiers',()=>{const i=createInitialInventory();expect(i.pickup('missing').ok).toBe(false);i.pickup('item-water-0');expect(i.place('missing').ok).toBe(false);i.assertIntegrity();});
  it('rejects duplicate slots',()=>{const i=createInitialInventory();const slot=i.allSlots()[0];expect(()=>new Inventory([slot,slot],[])).toThrow();});
  it('preserves all items after repeated transfers',()=>{const i=createInitialInventory();for(let n=0;n<100;n++){expect(i.pickup('item-water-0').ok).toBe(true);expect(i.place('counter-0').ok).toBe(true);expect(i.pickup('item-water-0').ok).toBe(true);expect(i.place('stock-water-0').ok).toBe(true);}expect(i.allItems()).toHaveLength(76);i.assertIntegrity();});
});
describe('interaction placement eligibility',()=>{
  it('requires a held item',()=>{const i=createInitialInventory();expect(i.canPlace('counter-0')).toBe(false);});
  it('accepts an empty compatible slot',()=>{const i=createInitialInventory();i.pickup('item-water-0');expect(i.canPlace('counter-0')).toBe(true);expect(i.canPlace('stock-water-0')).toBe(true);});
  it('rejects occupied and unknown slots',()=>{const i=createInitialInventory();i.pickup('item-water-0');expect(i.canPlace('stock-tea-0')).toBe(false);expect(i.canPlace('missing')).toBe(false);});
  it('rejects cartons on retail shelves and counters',()=>{const i=createInitialInventory();i.pickup('carton-0');expect(i.canPlace('counter-0')).toBe(false);expect(i.canPlace('warehouse-4')).toBe(true);});
  it('does not mutate inventory while checking placement',()=>{const i=createInitialInventory();i.pickup('item-water-0');const before=i.snapshot();for(const slot of i.allSlots())i.canPlace(slot.id);expect(i.snapshot()).toEqual(before);i.assertIntegrity();});
  it('updates eligibility after successful placement',()=>{const i=createInitialInventory();i.pickup('item-water-0');i.place('counter-0');expect(i.canPlace('counter-1')).toBe(false);i.pickup('item-tea-0');expect(i.canPlace('counter-0')).toBe(false);i.assertIntegrity();});
});
describe('doors',()=>{
  it('opens and closes continuously',()=>{const d=new DoorSystem(['warehouse']);d.toggle('warehouse');d.tick(.2);expect(d.get('warehouse')!.progress).toBeCloseTo(.34);d.tick(1);expect(d.get('warehouse')!.progress).toBe(1);d.toggle('warehouse');d.tick(1);expect(d.get('warehouse')!.progress).toBe(0);});
  it('reopens when closing would obstruct a player',()=>{const d=new DoorSystem(['entrance']);d.setOpen('entrance',true);d.tick(1);d.setOpen('entrance',false);d.tick(.2,()=>true);expect(d.get('entrance')!.target).toBe(1);});
  it('rejects invalid doors and time deltas',()=>{const d=new DoorSystem(['entrance']);expect(d.toggle('missing')).toBe(false);d.toggle('entrance');d.tick(NaN);expect(d.get('entrance')!.progress).toBe(0);});
});
describe('settings',()=>{
  it('defaults mobile to low quality',()=>expect(sanitizeSettings(null,true).quality).toBe('low'));
  it('clamps volume and sensitivity',()=>expect(sanitizeSettings({quality:'high',volume:4,sensitivity:0})).toEqual({quality:'high',volume:1,sensitivity:.3}));
  it('recovers invalid persisted settings',()=>expect(sanitizeSettings({quality:'invalid',volume:NaN,sensitivity:Infinity})).toEqual({quality:'medium',volume:.65,sensitivity:1}));
});
