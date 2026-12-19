export type PackageShape = 'bottle' | 'can' | 'carton' | 'bag' | 'box' | 'cup' | 'triangle' | 'sandwich' | 'tray';
export type ProductZone = 'drinks' | 'snacks' | 'instant' | 'fresh';
export interface ProductDefinition {
  readonly id: string;
  readonly name: string;
  readonly brand: string;
  readonly price: number;
  readonly barcode: string;
  readonly zone: ProductZone;
  readonly shape: PackageShape;
  readonly dimensions: readonly [number, number, number];
  readonly primary: string;
  readonly secondary: string;
  readonly description: string;
  readonly shelfLifeDays: number;
}
export const PRODUCTS: readonly ProductDefinition[] = [
  {id:'water',name:'天然礦泉水',brand:'山泉日常',price:25,barcode:'CL000001',zone:'drinks',shape:'bottle',dimensions:[.065,.225,.065],primary:'#a8d5df',secondary:'#17668b',description:'600mL 清爽飲用水',shelfLifeDays:365},
  {id:'tea',name:'無糖焙香綠茶',brand:'茶日和',price:35,barcode:'CL000002',zone:'drinks',shape:'bottle',dimensions:[.067,.21,.067],primary:'#d3df9b',secondary:'#345c32',description:'550mL 無糖茶飲',shelfLifeDays:270},
  {id:'coffee',name:'醇香黑咖啡',brand:'晨間製作所',price:45,barcode:'CL000003',zone:'drinks',shape:'can',dimensions:[.058,.135,.058],primary:'#30231d',secondary:'#c5a66b',description:'250mL 無糖黑咖啡',shelfLifeDays:180},
  {id:'milk',name:'全脂鮮乳',brand:'牧野小日子',price:42,barcode:'CL000004',zone:'drinks',shape:'carton',dimensions:[.065,.145,.065],primary:'#f2f1e7',secondary:'#315d91',description:'290mL 冷藏鮮乳',shelfLifeDays:12},
  {id:'soda',name:'檸檬氣泡汽水',brand:'泡泡研究室',price:32,barcode:'CL000005',zone:'drinks',shape:'can',dimensions:[.066,.122,.066],primary:'#d9e64d',secondary:'#266f42',description:'330mL 檸檬風味',shelfLifeDays:365},
  {id:'juice',name:'鮮橙果汁',brand:'果實時光',price:49,barcode:'CL000006',zone:'drinks',shape:'carton',dimensions:[.062,.16,.062],primary:'#ee922a',secondary:'#fff1b8',description:'300mL 柳橙果汁',shelfLifeDays:30},
  {id:'chips',name:'海鹽洋芋片',brand:'脆日子',price:39,barcode:'CL000007',zone:'snacks',shape:'bag',dimensions:[.155,.225,.065],primary:'#e6bb49',secondary:'#a34824',description:'65g 原味海鹽',shelfLifeDays:180},
  {id:'cookies',name:'巧克力奶油餅乾',brand:'午後烘焙',price:45,barcode:'CL000008',zone:'snacks',shape:'box',dimensions:[.13,.19,.045],primary:'#b68a64',secondary:'#492e25',description:'90g 香濃巧克力',shelfLifeDays:180},
  {id:'noodles',name:'紅燒牛肉杯麵',brand:'巷口食堂',price:55,barcode:'CL000009',zone:'instant',shape:'cup',dimensions:[.12,.105,.12],primary:'#9e312b',secondary:'#e5bd77',description:'100g 紅燒風味',shelfLifeDays:180},
  {id:'riceball',name:'鮪魚御飯糰',brand:'米食日記',price:39,barcode:'CL000010',zone:'fresh',shape:'triangle',dimensions:[.115,.105,.045],primary:'#eee9d7',secondary:'#344c3a',description:'110g 鮪魚飯糰',shelfLifeDays:2},
  {id:'sandwich',name:'雞蛋沙拉三明治',brand:'晨食廚房',price:59,barcode:'CL000011',zone:'fresh',shape:'sandwich',dimensions:[.14,.13,.065],primary:'#e5d0a6',secondary:'#648d46',description:'145g 雞蛋沙拉',shelfLifeDays:2},
  {id:'bento',name:'日式照燒雞腿便當',brand:'巷口食堂',price:109,barcode:'CL000012',zone:'fresh',shape:'tray',dimensions:[.215,.055,.165],primary:'#292b2a',secondary:'#d8a24e',description:'430g 照燒雞腿餐盒',shelfLifeDays:2}
];
export const PRODUCT_BY_ID = new Map(PRODUCTS.map(product => [product.id, product]));
export const formatPrice = (price: number): string => `NT$ ${price.toLocaleString('zh-TW')}`;
