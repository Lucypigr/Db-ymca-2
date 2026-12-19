import RAPIER from '@dimforge/rapier3d-compat';
import { OBSTACLES, DOORS } from '../core/layout';
import type { Vec3 } from '../core/inventory';
export class PlayerPhysics {
  private readonly world:RAPIER.World;
  private readonly body:RAPIER.RigidBody;
  private readonly collider:RAPIER.Collider;
  private readonly controller:RAPIER.KinematicCharacterController;
  private readonly doors=new Map<string,RAPIER.Collider>();
  private accumulator=0;
  private constructor(){
    this.world=new RAPIER.World({x:0,y:-9.81,z:0});
    this.world.timestep=1/60;
    for(const obstacle of OBSTACLES){const [x,y,z]=obstacle.position,[w,h,d]=obstacle.size;this.world.createCollider(RAPIER.ColliderDesc.cuboid(w/2,h/2,d/2).setTranslation(x,y,z));}
    this.world.createCollider(RAPIER.ColliderDesc.cuboid(7,.1,9).setTranslation(0,-.1,2));
    for(const door of DOORS){const [x,y,z]=door.position,[w,h,d]=door.size;this.doors.set(door.id,this.world.createCollider(RAPIER.ColliderDesc.cuboid(w/2,h/2,d/2).setTranslation(x,y,z)));}
    this.body=this.world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(0,.87,3.6));
    this.collider=this.world.createCollider(RAPIER.ColliderDesc.capsule(.56,.28),this.body);
    this.controller=this.world.createCharacterController(.025);
    this.controller.setSlideEnabled(true);
    this.world.step();
  }
  static async create():Promise<PlayerPhysics>{await RAPIER.init();return new PlayerPhysics();}
  get position():Vec3 {const p=this.body.translation();return [p.x,p.y,p.z];}
  setDoorPassable(id:string,passable:boolean):void {this.doors.get(id)?.setEnabled(!passable);}
  isNearDoor(id:string,radius=.65):boolean {const door=DOORS.find(d=>d.id===id);if(!door)return false;const [x,,z]=this.position;return Math.abs(x-door.position[0])<door.size[0]/2+radius&&Math.abs(z-door.position[2])<door.size[2]/2+radius;}
  move(vx:number,vz:number,dt:number):Vec3 {
    if(!Number.isFinite(vx)||!Number.isFinite(vz)||!Number.isFinite(dt))return this.position;
    this.accumulator+=Math.max(0,Math.min(dt,.1));
    while(this.accumulator>=1/60){
      this.accumulator-=1/60;
      const p=this.body.translation();
      const dx=Math.max(-6.4,Math.min(6.4,p.x+vx/60))-p.x;
      const dz=Math.max(-4.6,Math.min(10.4,p.z+vz/60))-p.z;
      this.controller.computeColliderMovement(this.collider,{x:dx,y:-.025,z:dz});
      const m=this.controller.computedMovement();
      this.body.setNextKinematicTranslation({x:p.x+m.x,y:p.y+m.y,z:p.z+m.z});
      this.world.step();
    }
    return this.position;
  }
  dispose():void {this.world.removeCharacterController(this.controller);this.world.free();}
}
