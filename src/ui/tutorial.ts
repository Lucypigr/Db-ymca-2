import type { Inventory } from '../core/inventory';
import type { DoorSystem } from '../core/doors';

export class Tutorial {
 private stage=0;private moved=0;private previous:readonly number[]|null=null;private active=false;private finished=false;
 private readonly element:HTMLElement;private readonly title:HTMLElement;private readonly description:HTMLElement;
 constructor(root:HTMLElement,private readonly mobile:boolean){
  this.element=document.createElement('aside');this.element.className='tutorial';this.element.hidden=true;
  this.element.innerHTML='<small>新人值班訓練</small><strong></strong><p></p><button>略過教學</button>';
  this.title=this.element.querySelector('strong')!;this.description=this.element.querySelector('p')!;
  this.element.querySelector('button')!.addEventListener('click',()=>this.finish());root.appendChild(this.element);this.refresh();
 }
 private refresh():void {
  const steps=[['熟悉店內環境',this.mobile?'使用左側搖桿移動，拖曳畫面改變視角。':'使用 WASD 移動，滑鼠改變視角。'],['拿取第一件商品','靠近貨架，將準星對準商品後互動。'],['檢視商品包裝',this.mobile?'按下旋轉按鈕，查看商品的不同面。':'按 R 旋轉商品，查看商品的不同面。'],['將商品放回','瞄準空置貨架或櫃台，出現放置提示後互動。'],['熟悉店內設施','靠近冷藏櫃或倉庫門，瞄準門並互動。']];
  if(this.stage>=steps.length){this.finish();return;}
  this.title.textContent=`${this.stage+1} / ${steps.length} · ${steps[this.stage][0]}`;this.description.textContent=steps[this.stage][1];
 }
 private finish():void {this.finished=true;this.element.hidden=true;try{localStorage.setItem('convenience-life.tutorial.v1','done');}catch{}}
 setActive(active:boolean):void {this.active=active;this.previous=null;this.element.hidden=!active||this.finished;}
 restart():void {this.stage=0;this.moved=0;this.previous=null;this.finished=false;this.refresh();this.element.hidden=!this.active;try{localStorage.removeItem('convenience-life.tutorial.v1');}catch{}}
 restore():void {try{this.finished=localStorage.getItem('convenience-life.tutorial.v1')==='done';}catch{}}
 update(position:readonly number[],inventory:Inventory,doors:DoorSystem):void {
  if(!this.active||this.finished)return;
  if(this.previous)this.moved+=Math.hypot(position[0]-this.previous[0],position[2]-this.previous[2]);this.previous=[...position];
  const held=inventory.held;
  const done=this.stage===0?this.moved>=1.2:this.stage===1?held?.kind==='product':this.stage===2?!!held&&held.rotation.some(n=>Math.abs(n)>.1):this.stage===3?!held:doors.all().some(d=>d.id!=='entrance'&&d.progress>.5);
  if(done){this.stage++;this.refresh();}
 }
}
