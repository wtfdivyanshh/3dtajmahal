import {voiceLevel} from './range.js'
import * as T from './three.js'
import {visitor} from './traveller.js'
const $=id=>document.getElementById(id),token=()=>crypto.randomUUID().replaceAll('-','')
const node=(tag,text)=>{let e=document.createElement(tag);e.textContent=text;return e}
const palette=[0xe59875,0x6ed1bb,0xddafed,0xf6cd76,0x8cb3ff]
export function together(scene,cam,sample,teleport){
 let room='',key='',self='',cursor=0,cycle=0,timer=0,toast=0,busy=false,mic=null,enabled=false,pending=[],nextSay=0
 const peers=new Map(),pool=[],blocked=new Set(),sounds=new Map()
 const message=t=>{clearTimeout(toast);$('notice').hidden=false;$('notice').textContent=t;toast=setTimeout(()=>$('notice').hidden=true,3200)}
 const link=()=>location.origin+location.pathname
 $('nickname').value='Guest '+String(Math.floor(100+Math.random()*900))
 function show(on){
  $('social').hidden=!on
  if(on){$('friends').classList.remove('unread');$('menu').hidden=true;$('thread').scrollTop=1e6}
  else document.activeElement?.blur()
 }
 $('dismiss').onclick=()=>show(false)
 $('friends').onclick=()=>show($('social').hidden)
 $('places').addEventListener('click',()=>show(false))
 function level(p){
  return mic&&p.state?.[5]&&!blocked.has(p.id)&&performance.now()-p.seen<4000 ? voiceLevel(sample(),p.state) : 0
 }
 function clearVoice(p){
  pending=pending.filter(item=>item.signal?.to!==p.id)
  clearTimeout(p.deadline)
 
  if(p.pc){p.pc.ontrack=null;p.pc.onconnectionstatechange=null;p.pc.close();p.pc=null}
  sounds.get(p.id)?.remove();sounds.delete(p.id)
 }
 function mute(){
  mic?.getTracks().forEach(t=>t.stop());mic=null
  $('mic').classList.remove('live');$('voice').textContent='Mic off';$('slash').style.display=''
  peers.forEach(clearVoice);pending=pending.filter(v=>!v.signal)
 }
 function remove(p){
  clearVoice(p);p.tag.remove();peers.delete(p.id)
  if(p.actor){p.actor.human.visible=false;pool.push(p.actor)}
 }
 function leave(){
  if(room)fetch('/meet',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({room,key,leave:true}),keepalive:true}).catch(()=>{})
  ++cycle;clearTimeout(timer);room=self='';busy=false;pending=[];cursor=0;mute();peers.forEach(remove);blocked.clear()
  $('lounge').hidden=$('mic').hidden=$('link').hidden=true;$('joinbox').hidden=false;$('thread').replaceChildren();$('members').replaceChildren()
  $('count').textContent='Join chat';$('roomtitle').textContent='Visit together';$('join').textContent='Join public garden'
  history.replaceState(null,'',location.pathname+location.search)
 }
 $('leave').onclick=()=>{leave();show(false);message('Exploring solo · Tap Join chat to return')}
 window.addEventListener('pagehide',()=>{if(room)leave()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)mute()})
 const enqueue=v=>{pending.push(v);if(!busy){clearTimeout(timer);timer=setTimeout(sync,210)}}
 function roster(){
  $('members').replaceChildren()
  $('count').textContent='Chat · '+(1+peers.size)+' here'
  for(let p of peers.values()){
   const row=node('div','');row.className='row'
   let label=node('span',p.label+(p.pc?.connectionState==='connected'?' · Talking range':p.state[5]?' · Mic on':''))
   const meet=node('button','Meet'),hide=node('button',blocked.has(p.id)?'Unmute':'Mute')
   meet.onclick=()=>{if(teleport(p.state))show(false);else message('Ask them to land in an open area.')}
   hide.onclick=()=>{
    if(blocked.has(p.id))blocked.delete(p.id);else blocked.add(p.id)
    p.bubble='';if(blocked.has(p.id))clearVoice(p)
    roster()
   }
   row.append(label,meet,hide);$('members').append(row)
  }
 }
 async function signal(p,desc){
  if(!level(p)||!peers.has(p.id))return
  if(desc?.type==='offer')clearVoice(p)
  if(desc?.type==='answer'){
    if(p.pc?.signalingState==='have-local-offer')await p.pc.setRemoteDescription(desc)
    return
  }
  const pc=p.pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]})
  p.deadline=setTimeout(()=>{if(p.pc===pc&&pc.connectionState!=='connected')clearVoice(p)},16000)
  pc.addTrack(mic.getAudioTracks()[0],mic)
  pc.ontrack=e=>{
   const el=document.createElement('audio');el.autoplay=true;el.volume=level(p);el.srcObject=new MediaStream([e.track]);el.muted=blocked.has(p.id);document.body.append(el);sounds.set(p.id,el)
   el.play().catch(()=>{message('Tap the chat button to hear voices.');$('friends').addEventListener('click',()=>el.play().catch(()=>{}),{once:true})})
  }
  pc.onconnectionstatechange=()=>{roster();if(pc.connectionState==='failed'){message('Voice unavailable on this network. Chat is still available.');clearVoice(p);p.retry=Date.now()+15000}}
  if(desc)await pc.setRemoteDescription(desc)
  await pc.setLocalDescription(desc?await pc.createAnswer():await pc.createOffer())
  if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{
    let stop=setTimeout(resolve,3500)
    pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete'){clearTimeout(stop);resolve()}}
  })
  if(level(p)&&p.pc===pc)enqueue({signal:{to:p.id,type:pc.localDescription.type,sdp:pc.localDescription.sdp}})
 }
 const errVoice=()=>message('Voice could not connect. Try turning the mic off and on.')
 $('mic').onclick=async()=>{
  if(mic){mute();return}
  if(!confirm('Enable nearby voice? Visitors within 12 m with their mic on can hear you. Direct voice connections can reveal your IP address to them.'))return
  const generation=cycle
  $('mic').disabled=true
  try{
   if(!window.RTCPeerConnection||!navigator.mediaDevices?.getUserMedia)throw Error()
   const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false})
   if(generation!==cycle||document.hidden){stream.getTracks().forEach(t=>t.stop());return}
   mic=stream;mic.getAudioTracks()[0].onended=mute;$('mic').classList.add('live');$('voice').textContent='Mic on';$('slash').style.display='none'
   message('Mic on · Nearby voice within 12 m')
  }catch{message('Allow microphone access in your browser to use voice.')}finally{$('mic').disabled=false}
 }
 function add(row){
  const tag=node('div','');tag.className='nametag';tag.hidden=true;document.body.append(tag)
  const p={id:row.id,tag,bubble:'',until:0,actor:null,point:new T.Vector3()}
  peers.set(p.id,p)
  const color=palette[parseInt(p.id.slice(-2),16)%palette.length]
  Promise.resolve(pool.pop()||visitor(color)).then(a=>{
   if(peers.get(p.id)!==p){pool.push(a);return}
   p.actor=a;a.reset();a.human.visible=false;scene.add(a.human)
  }).catch(()=>message('A visitor model could not load.'))
  return p
 }
 function handle(data){
  self=data.id
  for(let p of peers.values())if(!data.people.some(q=>q.id===p.id))remove(p)
  for(let row of data.people){
   if(row.id===self)continue
   const p=peers.get(row.id)||add(row)
   p.label=row.label;p.state=JSON.parse(row.state);p.seen=performance.now()
   if(!level(p)){if(p.pc)clearVoice(p)}
   else if(mic&&!p.pc&&self<p.id&&(!p.retry||p.retry<Date.now()))signal(p).catch(errVoice)
  }
  let changed=false
  for(const m of data.messages){
   cursor=Math.max(cursor,m.seq)
   const p=peers.get(m.sender)
   if(m.dest){if(p&&mic)signal(p,JSON.parse(m.body)).catch(errVoice);continue}
   if(blocked.has(m.sender))continue
   const item=node('div','');item.append(node('b',(self===m.sender?'You':m.label)+'  '),document.createTextNode(m.body))
   $('thread').append(item);changed=true
   if($('thread').childElementCount>40)$('thread').firstChild.remove()
   if(p){
    p.bubble=m.body.slice(0,56);p.until=Date.now()+4800
    if($('social').hidden){$('friends').classList.add('unread');message(p.label+' · '+p.bubble)}
   }
  }
  if(changed)$('thread').scrollTop=1e6
  const sig=data.people.map(v=>v.id+v.label+JSON.parse(v.state)[5]).join()
  if($('members').dataset.sig!==sig){$('members').dataset.sig=sig;roster()}
  $('status').textContent=peers.size?'Use Meet to join someone. Within 12 m, turn on both mics to talk.':'You’re first here. New visitors join automatically.'
 }
 async function sync(){
  if(!room||busy)return
  busy=true;const generation=cycle,item=pending[0]
  let delay=peers.size?620:1550
  const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),8000)
  try{
   const res=await fetch('/meet',{method:'POST',headers:{'Content-Type':'application/json'},signal:ctrl.signal,body:JSON.stringify({room,key,name:$('nickname').value,state:[...sample(),!!mic,false],cursor,...item})})
   if(generation!==cycle)return
   if(res.status===409){leave();message('Garden full · Exploring solo. Tap Join chat to retry.');return}
   if(!res.ok)throw Error()
   const data=await res.json()
   if(generation!==cycle)return
   if(item&&pending[0]===item){pending.shift();if(item.text&&!data.sent)message('Please wait a moment before sending again.')}
   handle(data)
  }catch{if(generation===cycle){$('members').dataset.sig='';$('count').textContent='Chat · Offline';$('status').textContent='Reconnecting…';delay=2200}}
  finally{clearTimeout(timeout);if(generation===cycle){busy=false;timer=setTimeout(sync,pending.length?250:delay)}}
 }
 function join(which){
  key=token();room=which;history.replaceState(null,'',location.pathname+location.search);$('count').textContent='Chat · Joining…'
  $('members').dataset.sig='';$('joinbox').hidden=true;$('lounge').hidden=$('mic').hidden=false
  $('roomtitle').textContent='Public garden';$('status').textContent='Joining…';sync()
 }
 $('copy').onclick=async()=>{
  const url=link()
  try{await navigator.clipboard.writeText(url);message('Public link copied')}catch{$('link').hidden=false;$('link').value=url;$('link').select();message('Copy the selected public link')}
 }
 $('join').onclick=()=>join('garden')
 function say(text){
  text=text.trim();if(!text||!room)return
  if(Date.now()<nextSay||pending.length>5){message('Give it a moment');return}
  nextSay=Date.now()+1000;enqueue({text});$('line').value=''
 }
 $('compose').onsubmit=e=>{e.preventDefault();say($('line').value)}
 for(const b of $('quick').children)b.onclick=()=>say(b.textContent)
 $('social').onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')show(false)}
 $('social').onpointerdown=()=>window.onblur?.()
 return {
  open(on){
   if(enabled===on)return
   enabled=on;$('company').hidden=!on
   if(!on){show(false);if(room)leave()}else join('garden')
  },
  draw(dt){
   if(!room)return
   cam.updateMatrixWorld()
   for(const p of peers.values()){
    if(p.pc){
     const volume=level(p),audio=sounds.get(p.id)
     if(!volume){clearVoice(p);roster()}
     else if(audio)audio.volume=volume
    }
    const a=p.actor;if(!a)continue
    let [x,y,z,angle,pose]=p.state
    const h=a.human,point=p.point.set(x,y,z)
    if(!h.visible||point.distanceToSquared(h.position)>81)h.position.copy(point)
    else h.position.lerp(point,1-Math.exp(-dt*5))
    h.visible=point.distanceToSquared(cam.position)<115**2
    p.tag.hidden=true;if(!h.visible)continue
    h.rotation.y+=Math.atan2(Math.sin(angle-h.rotation.y),Math.cos(angle-h.rotation.y))*(1-Math.exp(-dt*10))
    if(pose!==p.pose){a.reset();p.pose=pose}
    if(['lie','ground','bench'].includes(pose))a.relax(pose,1)
    else a.animate(0,['run','walk'].includes(pose)?-1:0,dt,pose==='run')
    if(h.position.distanceToSquared(cam.position)>42**2)continue
    point.copy(h.position);point.y+=pose==='lie'?.6:pose==='ground'?1.2:pose==='bench'?1.62:2.03
    point.project(cam)
    if(point.z<0||point.z>1||Math.abs(point.x)>.94||Math.abs(point.y)>.92)continue
    const label=p.label+(p.until>Date.now()?'\n'+p.bubble:'')
    if(p.tag.textContent!==label)p.tag.textContent=label
    p.tag.hidden=false;p.tag.style.transform='translate('+Math.round((point.x+1)*innerWidth*.5)+'px,'+Math.round((1-point.y)*innerHeight*.5)+'px) translate(-50%,-100%)'
   }
  },
  paint(...args){for(let p of peers.values())if(p.actor?.human.visible)p.actor.paint(...args)}
 }
}
