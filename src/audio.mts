let audio: AudioContext | null=null;
export function ding(enabled: boolean){
  if(!enabled)return;
  try{
    const Ctx=window.AudioContext||(window as Window & {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;if(!Ctx)return;
    audio??=new Ctx();if(audio.state==="suspended")audio.resume().catch(()=>{});
    const t=audio.currentTime+.25;
    for(const [freq,vol] of [[1150,.06],[1870,.025]]){
      const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=freq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.32);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.34);
    }
  }catch{}
}
