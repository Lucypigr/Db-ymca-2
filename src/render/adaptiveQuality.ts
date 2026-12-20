import * as THREE from 'three';
import { QUALITY_PRESETS,type Quality } from '../core/settings';

export class AdaptiveQuality {
 private elapsed=0;private frames=0;private cooldown=0;private slow=0;private fast=0;private scale=1;
 constructor(private readonly renderer:THREE.WebGLRenderer,private quality:Quality,private readonly mobile:boolean){this.apply();}
 private apply():void {const cap=QUALITY_PRESETS[this.quality].pixelRatio;this.renderer.setPixelRatio(Math.max(.65,Math.min(window.devicePixelRatio||1,cap)*this.scale));}
 reset(quality:Quality):void {this.quality=quality;this.elapsed=0;this.frames=0;this.cooldown=2;this.slow=0;this.fast=0;this.scale=1;this.apply();}
 tick(dt:number):void {
  if(!this.mobile||!Number.isFinite(dt)||dt<=0)return;
  this.cooldown=Math.max(0,this.cooldown-dt);this.elapsed+=dt;this.frames++;
  if(this.elapsed<2)return;
  const fps=this.frames/this.elapsed;this.elapsed=0;this.frames=0;
  if(this.cooldown>0)return;
  if(fps<26){this.slow++;this.fast=0;}else if(fps>48){this.fast++;this.slow=0;}else{this.slow=0;this.fast=0;}
  if(this.slow>=2&&this.scale>.66){this.scale=Math.max(.65,this.scale-.1);this.slow=0;this.cooldown=5;this.apply();}
  else if(this.fast>=4&&this.scale<1){this.scale=Math.min(1,this.scale+.05);this.fast=0;this.cooldown=5;this.apply();}
 }
}
