import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export class AssetLoader {
  private readonly textures=new Map<string,Promise<THREE.Texture>>();
  private readonly models=new Map<string,Promise<THREE.Group>>();
  private readonly textureLoader=new THREE.TextureLoader();
  private readonly modelLoader=new GLTFLoader();
  readonly failures=new Set<string>();
  private url(path:string):string {
    if(!path.startsWith('assets/')||path.includes('..')||path.includes('\\')||path.includes(':'))throw new Error('Invalid asset path');
    return new URL(import.meta.env.BASE_URL+path,document.baseURI).href;
  }
  texture(path:string,color=true):Promise<THREE.Texture>{
    const key=path+':'+color;let cached=this.textures.get(key);
    if(!cached){cached=this.textureLoader.loadAsync(this.url(path)).then(texture=>{texture.colorSpace=color?THREE.SRGBColorSpace:THREE.NoColorSpace;return texture;}).catch(error=>{this.failures.add(path);this.textures.delete(key);throw error;});this.textures.set(key,cached);}
    return cached;
  }
  async model(path:string):Promise<THREE.Group>{
    let cached=this.models.get(path);
    if(!cached){cached=this.modelLoader.loadAsync(this.url(path)).then(gltf=>gltf.scene).catch(error=>{this.failures.add(path);this.models.delete(path);throw error;});this.models.set(path,cached);}
    return (await cached).clone(true);
  }
}
