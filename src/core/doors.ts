export interface DoorState {readonly id:string;progress:number;target:0|1;}
export class DoorSystem {
  private readonly states=new Map<string,DoorState>();
  constructor(ids:readonly string[]){for(const id of ids){if(this.states.has(id))throw new Error('Duplicate door');this.states.set(id,{id,progress:0,target:0});}}
  get(id:string):Readonly<DoorState>|null {const state=this.states.get(id);return state?{...state}:null;}
  setOpen(id:string,open:boolean):boolean {const state=this.states.get(id);if(!state)return false;state.target=open?1:0;return true;}
  toggle(id:string):boolean {const state=this.states.get(id);return state?this.setOpen(id,state.target===0):false;}
  tick(dt:number,blocked:(id:string)=>boolean=()=>false):void {
    if(!Number.isFinite(dt)||dt<=0)return;
    for(const state of this.states.values()){
      if(state.target===0&&blocked(state.id))state.target=1;
      const delta=Math.min(dt*1.7,Math.abs(state.target-state.progress));
      state.progress+=Math.sign(state.target-state.progress)*delta;
      state.progress=Math.max(0,Math.min(1,state.progress));
    }
  }
  all():Readonly<DoorState>[] {return [...this.states.values()].map(state=>({...state}));}
}
