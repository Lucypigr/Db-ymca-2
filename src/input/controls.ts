export interface InputFrame {x:number;z:number;lookX:number;lookY:number;}
export class Controls {
  private keys=new Set<string>();
  private stickX=0;private stickY=0;
  private dx=0;private dy=0;
  private active=false;
  private readonly abort=new AbortController();
  constructor(private readonly canvas:HTMLCanvasElement,private readonly interact:()=>void,private readonly pause:()=>void){
    const signal=this.abort.signal;
    window.addEventListener('keydown',e=>{if(!this.active)return;if(['KeyW','KeyA','KeyS','KeyD','KeyE','Escape'].includes(e.code))e.preventDefault();this.keys.add(e.code);if(!e.repeat&&e.code==='KeyE')this.interact();if(!e.repeat&&e.code==='Escape')this.pause();},{signal});
    window.addEventListener('keyup',e=>this.keys.delete(e.code),{signal});
    window.addEventListener('blur',()=>{this.clear();if(this.active)this.pause();},{signal});
    document.addEventListener('visibilitychange',()=>{if(document.hidden){this.clear();if(this.active)this.pause();}},{signal});
    document.addEventListener('mousemove',e=>{if(this.active&&document.pointerLockElement===this.canvas)this.addLook(e.movementX,e.movementY);},{signal});
    this.canvas.addEventListener('click',()=>{if(this.active&&document.pointerLockElement===this.canvas)this.interact();},{signal});
    document.addEventListener('pointerlockchange',()=>{this.clear();if(this.active&&!document.pointerLockElement&&matchMedia('(pointer:fine)').matches)this.pause();},{signal});
  }
  setActive(active:boolean):void {this.active=active;this.clear();}
  async lockPointer():Promise<void>{if(matchMedia('(pointer:fine)').matches&&document.pointerLockElement!==this.canvas){try{await this.canvas.requestPointerLock();}catch{}}}
  unlockPointer():void {if(document.pointerLockElement===this.canvas)document.exitPointerLock();}
  setStick(x:number,y:number):void {if(!this.active)return;const n=Math.max(1,Math.hypot(x,y));this.stickX=x/n;this.stickY=y/n;}
  addLook(x:number,y:number):void {if(this.active&&Number.isFinite(x)&&Number.isFinite(y)){this.dx+=x;this.dy+=y;}}
  consume():InputFrame {
    const x=Number(this.keys.has('KeyD'))-Number(this.keys.has('KeyA'))+this.stickX;
    const z=Number(this.keys.has('KeyS'))-Number(this.keys.has('KeyW'))+this.stickY;
    const n=Math.max(1,Math.hypot(x,z));
    const frame={x:x/n,z:z/n,lookX:this.dx,lookY:this.dy};this.dx=this.dy=0;
    return this.active?frame:{x:0,z:0,lookX:0,lookY:0};
  }
  clear():void {this.keys.clear();this.stickX=this.stickY=this.dx=this.dy=0;}
  dispose():void {this.abort.abort();this.clear();}
}
