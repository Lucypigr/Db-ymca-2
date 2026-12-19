export type Quality='low'|'medium'|'high';
export interface Settings {quality:Quality;volume:number;sensitivity:number;}
export const QUALITY_PRESETS={
  low:{pixelRatio:1,shadowSize:512,shadows:false,anisotropy:2,environmentIntensity:.65},
  medium:{pixelRatio:1.35,shadowSize:1024,shadows:true,anisotropy:4,environmentIntensity:.85},
  high:{pixelRatio:1.75,shadowSize:2048,shadows:true,anisotropy:8,environmentIntensity:1}
} as const;
const KEY='convenience-life.settings.v1';
export function sanitizeSettings(input:unknown,mobile=false):Settings {
  const defaults:Settings={quality:mobile?'low':'medium',volume:.65,sensitivity:1};
  if(!input||typeof input!=='object')return defaults;
  const value=input as Partial<Settings>;
  const quality=value.quality==='low'||value.quality==='medium'||value.quality==='high'?value.quality:defaults.quality;
  const volume=typeof value.volume==='number'&&Number.isFinite(value.volume)?Math.max(0,Math.min(1,value.volume)):defaults.volume;
  const sensitivity=typeof value.sensitivity==='number'&&Number.isFinite(value.sensitivity)?Math.max(.3,Math.min(2.5,value.sensitivity)):defaults.sensitivity;
  return {quality,volume,sensitivity};
}
export function loadSettings(mobile=false):Settings {try{return sanitizeSettings(JSON.parse(localStorage.getItem(KEY)||'null'),mobile);}catch{return sanitizeSettings(null,mobile);}}
export function saveSettings(settings:Settings):void {try{localStorage.setItem(KEY,JSON.stringify(sanitizeSettings(settings)));}catch{}}
