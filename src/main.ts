import * as THREE from 'three';
import { PlayerPhysics } from './physics/playerPhysics';
import { createInitialInventory, DOORS, OBSTACLES } from './core/layout';
import { DoorSystem } from './core/doors';
import { loadSettings, QUALITY_PRESETS } from './core/settings';
import { Controls } from './input/controls';
import { GameAudio } from './audio/audio';
import './style.css';
async function boot():Promise<void>{
  const root=document.getElementById('game')!;
  const mobile=matchMedia('(pointer:coarse)').matches;
  const settings=loadSettings(mobile),preset=QUALITY_PRESETS[settings.quality];
  const canvas=document.createElement('canvas');
  const context=canvas.getContext('webgl2',{antialias:true,alpha:false});
  if(!context)throw new Error('此裝置不支援 WebGL 2');
  const renderer=new THREE.WebGLRenderer({canvas,context});
  renderer.setPixelRatio(Math.min(devicePixelRatio,preset.pixelRatio));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.shadowMap.enabled=preset.shadows;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  root.appendChild(canvas);
  const scene=new THREE.Scene();scene.background=new THREE.Color('#202e38');
  const camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.05,60);camera.rotation.order='YXZ';
  const physics=await PlayerPhysics.create(),inventory=createInitialInventory(),doors=new DoorSystem(DOORS.map(d=>d.id)),audio=new GameAudio();
  audio.setVolume(settings.volume);inventory.assertIntegrity();
  scene.add(new THREE.HemisphereLight(0xffffff,0x7c817d,2));
  const light=new THREE.DirectionalLight(0xfff4e2,2);light.position.set(2,6,3);scene.add(light);
  const grid=new THREE.GridHelper(10,20,0x608b82,0x344f4b);scene.add(grid);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(14,18),new THREE.MeshStandardMaterial({color:0x354b48,roughness:.9}));floor.rotation.x=-Math.PI/2;floor.position.set(0,-.012,2);scene.add(floor);
  const debugMaterial=new THREE.MeshBasicMaterial({color:0x6fa9a0,wireframe:true});
  for(const obstacle of OBSTACLES){const mesh=new THREE.Mesh(new THREE.BoxGeometry(...obstacle.size),debugMaterial);mesh.position.set(...obstacle.position);scene.add(mesh);}
  const panel=document.createElement('section');panel.className='panel';panel.innerHTML='<small>CONVENIENCE LIFE / M01-A</small><h1>便利人生</h1><p>核心碰撞開發驗證版</p><p>目前顯示碰撞線框，並非正式超商美術。商品渲染、完整互動介面及素材整合尚待後續批次。</p><button>進入開發場景</button>';root.appendChild(panel);
  const badge=document.createElement('div');badge.className='debug-label';badge.textContent='M01-A｜碰撞驗證｜非正式美術';root.appendChild(badge);
  let running=false,yaw=0,pitch=0,last=performance.now();
  const pause=()=>{running=false;controls.setActive(false);controls.unlockPointer();panel.hidden=false;};
  const controls=new Controls(canvas,()=>{},pause);
  panel.querySelector('button')!.addEventListener('click',()=>{running=true;panel.hidden=true;controls.setActive(true);void controls.lockPointer();void audio.activate();});
  let drag:{id:number;x:number;y:number}|null=null;
  canvas.addEventListener('pointerdown',e=>{if(!running||document.pointerLockElement)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;controls.addLook(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY;});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,()=>{drag=null;});
  const frame=(now:number)=>{
    const dt=Math.min(.1,(now-last)/1000);last=now;
    if(running){const input=controls.consume();yaw-=input.lookX*.0025*settings.sensitivity;pitch=Math.max(-1.4,Math.min(1.4,pitch-input.lookY*.0025*settings.sensitivity));const speed=2.7;const vx=(Math.cos(yaw)*input.x+Math.sin(yaw)*input.z)*speed;const vz=(-Math.sin(yaw)*input.x+Math.cos(yaw)*input.z)*speed;doors.setOpen('entrance',physics.isNearDoor('entrance',1.5));doors.tick(dt,id=>physics.isNearDoor(id));for(const door of doors.all())physics.setDoorPassable(door.id,door.progress>.92);const p=physics.move(vx,vz,dt);camera.position.set(p[0],p[1]+.78,p[2]);camera.rotation.set(pitch,yaw,0);}
    renderer.render(scene,camera);requestAnimationFrame(frame);
  };
  const p=physics.position;camera.position.set(p[0],p[1]+.78,p[2]);
  window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
  requestAnimationFrame(frame);
}
boot().catch(error=>{const root=document.getElementById('game')!;root.replaceChildren();const message=document.createElement('p');message.className='fatal';message.textContent='初始化失敗：'+(error instanceof Error?error.message:String(error));root.appendChild(message);});
