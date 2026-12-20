import { PRODUCTS } from '../data/products';
import { Inventory, type ItemSlot, type ItemInstance, type Vec3 } from './inventory';
export const STORE_SIZE={width:10,depth:10,height:3.3} as const;
export interface Obstacle {id:string;position:Vec3;size:Vec3;}
export const SHELVES=[
  {id:'shelf-a',position:[-2.75,0,-1.2] as Vec3},
  {id:'shelf-b',position:[-.95,0,-1.2] as Vec3},
  {id:'shelf-c',position:[.85,0,-1.2] as Vec3},
  {id:'shelf-d',position:[2.65,0,-1.2] as Vec3}
];
export const OBSTACLES:readonly Obstacle[]=[
  {id:'wall-left',position:[-5,1.65,0],size:[.15,3.3,10]},
  {id:'wall-right',position:[5,1.65,0],size:[.15,3.3,10]},
  {id:'wall-back',position:[0,1.65,-5],size:[10,3.3,.15]},
  {id:'front-left',position:[-3.15,1.65,5],size:[3.7,3.3,.15]},
  {id:'front-right',position:[3.15,1.65,5],size:[3.7,3.3,.15]},
  {id:'warehouse-wall-left',position:[-2.95,1.65,-3.1],size:[4.1,3.3,.12]},
  {id:'warehouse-wall-right',position:[2.75,1.65,-3.1],size:[4.5,3.3,.12]},
  {id:'counter',position:[-3.3,.55,3.3],size:[2.4,1.1,.85]},
  {id:'cooler',position:[4.45,1.15,.1],size:[.85,2.3,4]},
  {id:'fresh-display',position:[-4.45,.65,.2],size:[.85,1.3,2.8]},
  {id:'service-station',position:[3.7,.55,3.8],size:[2.3,1.1,.75]},
  {id:'warehouse-rack',position:[-3.5,1,-4.5],size:[2.4,2,.65]},
  ...SHELVES.map(s=>({id:s.id,position:[s.position[0],.9,s.position[2]] as Vec3,size:[.65,1.8,2.4] as Vec3}))
];
export const DOORS=[
  {id:'entrance',position:[0,1.2,5] as Vec3,size:[2.6,2.4,.08] as Vec3,mode:'slide' as const},
  {id:'warehouse',position:[-.2,1.15,-3.1] as Vec3,size:[1.4,2.3,.07] as Vec3,mode:'swing' as const},
  ...Array.from({length:4},(_,i)=>({id:i===0?'cooler-door':`cooler-door-${i+1}`,position:[3.98,1.2,-1.4+i] as Vec3,size:[.07,2.2,.98] as Vec3,mode:'swing' as const}))
];
export function createInitialInventory():Inventory {
  const slots:ItemSlot[]=[],items:ItemInstance[]=[];
  const now=Date.now();
  for(const [index,product] of PRODUCTS.entries()){
    for(let n=0;n<6;n++){
      const row=Math.floor(n/3),column=n%3;
      let position:Vec3;
      if(product.zone==='drinks')position=[4.25,.55+row*.48,-1.65+index*.58+column*.16];
      else if(product.zone==='fresh')position=[-4.23,.52+row*.49,-.85+(index-9)*.65+column*.24];
      else {const shelf=SHELVES[index-6];position=[shelf.position[0]+.16,.58+row*.48,shelf.position[2]-.65+column*.6];}
      const id=`stock-${product.id}-${n}`;
      slots.push({id,kind:'shelf',position,accepts:['product'],maxDimensions:[.28,.34,.28]});
      items.push({id:`item-${product.id}-${n}`,kind:'product',productId:product.id,expiresAt:now+product.shelfLifeDays*86400000,location:id,rotation:[0,0,0]});
    }
  }
  for(let i=0;i<6;i++)slots.push({id:`counter-${i}`,kind:'counter',position:[-4.15+i*.32,1.1,3.3],accepts:['product'],maxDimensions:[.28,.5,.28]});
  for(let i=0;i<6;i++){
    const id=`warehouse-${i}`;
    slots.push({id,kind:'warehouse',position:[-4.2+(i%3)*.6,.15+Math.floor(i/3)*.65,-4.4],accepts:['carton','product'],maxDimensions:[.48,.45,.45]});
    if(i<4)items.push({id:`carton-${i}`,kind:'carton',productId:null,expiresAt:null,location:id,rotation:[0,0,0]});
  }
  return new Inventory(slots,items);
}
