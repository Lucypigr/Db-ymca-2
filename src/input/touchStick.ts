import type { Controls } from './controls';
export function createTouchStick(root:HTMLElement,controls:Controls){
 const pad=document.createElement('div');pad.className='touch-stick';pad.hidden=true;const knob=document.createElement('div');knob.className='touch-knob';pad.appendChild(knob);root.appendChild(pad);
 let pointer:number|null=null;
 const reset=()=>{pointer=null;knob.style.transform='translate(-50%,-50%)';controls.setStick(0,0);};
 const move=(e:PointerEvent)=>{const r=pad.getBoundingClientRect();const x=(e.clientX-r.left-r.width/2)/(r.width*.35),y=(e.clientY-r.top-r.height/2)/(r.height*.35);const n=Math.max(1,Math.hypot(x,y));controls.setStick(x/n,y/n);knob.style.transform=`translate(calc(-50% + ${x/n*r.width*.28}px),calc(-50% + ${y/n*r.height*.28}px))`;};
 pad.addEventListener('pointerdown',e=>{if(pointer!==null)return;e.preventDefault();pointer=e.pointerId;pad.setPointerCapture(e.pointerId);move(e);});
 pad.addEventListener('pointermove',e=>{if(e.pointerId===pointer)move(e);});
 for(const name of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(name,e=>{if((e as PointerEvent).pointerId===pointer)reset();});
 return {setActive(active:boolean){reset();pad.hidden=!active;}};
}
