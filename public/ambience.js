export function surface(x,z){
 const a=Math.abs(x)
 if(Math.max(a,Math.abs(z))<50||a<8.5&&z>=50&&z<=63)return 'marble'
 if(a<61&&Math.abs(z)<58||z>58&&z<226&&(a>5&&a<7.8||a>14.4&&a<21))return 'stone'
 return 'grass'
}
export function ambience(){
 const ctx=new AudioContext(),out=ctx.destination,buf=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),data=buf.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 const delay=ctx.createDelay(),reverb=ctx.createGain()
 delay.delayTime.value=.112;delay.connect(reverb);reverb.gain.value=0;reverb.connect(out);reverb.connect(delay)
 const noise=(freq,vol,loop=false)=>{
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),now=ctx.currentTime
  src.buffer=buf;src.loop=loop;filter.type=loop?'bandpass':'lowpass';filter.frequency.value=freq
  src.connect(filter).connect(gain).connect(out);gain.gain.value=vol
  src.start(now,Math.random())
  if(!loop){gain.connect(delay);gain.gain.exponentialRampToValueAtTime(.0001,now+.16);src.stop(now+.18)}
  return gain.gain
 }
 const fountain=noise(2150,0,true),wind=noise(330,.02,true)
 function note(t,hz,end,vol,duration){
  let tone=ctx.createOscillator(),amp=ctx.createGain()
  tone.frequency.setValueAtTime(hz,t);tone.frequency.exponentialRampToValueAtTime(end,t+duration)
  amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(vol,t+.009);amp.gain.exponentialRampToValueAtTime(.0001,t+duration)
  tone.connect(amp).connect(out);amp.connect(delay);tone.start(t);tone.stop(t+duration+.02)
 }
 let chirp=0,stride=0
 return {ctx,update(x,z,y,dist,fast){
  if(ctx.state!=='running')return
  const t=ctx.currentTime,inside=Math.max(Math.abs(x),Math.abs(z))<27&&y<30
  const near=Math.hypot(x,z-Math.min(219,Math.max(65,z)),y-1)
  fountain.setTargetAtTime(.105/(1+(near/9)**2),t,.15)
  wind.setTargetAtTime(inside?.003:.018,t,.2)
  reverb.gain.setTargetAtTime(inside?.38:0,t,.1)
  if(!inside&&t>chirp){
   let f=2200+Math.random()*900
   note(t,f,f*1.41,.022,.14);note(t+.17,f*1.27,f*.84,.016,.19);chirp=t+3+Math.random()*8
  }
  stride+=dist
  if(stride>(fast?1.55:.88)){
   stride=0
   let s=surface(x,z),hard=s==='marble',grass=s==='grass'
   noise(grass?5100:hard?2350:1250,grass?.052:.115)
   note(t,hard?194:124,65,grass?.032:.092,.123)
   if(hard)note(t+.025,760,480,.014,.07)
  }
 }}
}
