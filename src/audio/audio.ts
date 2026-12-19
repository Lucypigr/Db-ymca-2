export class GameAudio {
  private context:AudioContext|null=null;
  private gain:GainNode|null=null;
  private volume=.65;
  async activate():Promise<void>{try{if(!this.context){this.context=new AudioContext();this.gain=this.context.createGain();this.gain.gain.value=this.volume;this.gain.connect(this.context.destination);}if(this.context.state==='suspended')await this.context.resume();}catch{}}
  setVolume(value:number):void {this.volume=Math.max(0,Math.min(1,value));if(this.gain)this.gain.gain.value=this.volume;}
  play(kind:'pickup'|'place'|'door'|'error'):void {
    if(!this.context||!this.gain||this.context.state!=='running')return;
    const now=this.context.currentTime,osc=this.context.createOscillator(),envelope=this.context.createGain();
    osc.type='sine';osc.frequency.setValueAtTime({pickup:520,place:330,door:220,error:120}[kind],now);osc.frequency.exponentialRampToValueAtTime(90,now+.12);
    envelope.gain.setValueAtTime(.035,now);envelope.gain.exponentialRampToValueAtTime(.0001,now+.14);
    osc.connect(envelope);envelope.connect(this.gain);osc.start(now);osc.stop(now+.15);osc.onended=()=>{osc.disconnect();envelope.disconnect();};
  }
}
