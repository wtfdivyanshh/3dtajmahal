import * as T from './three.js'
import {GLTFLoader} from './GLTFLoader.js'
let assets,sharedPixels
export async function visitor(tint=0xffffff){
 const [data,base,detail]=await (assets??=Promise.all([fetch('./visitor.glb').then(r=>r.arrayBuffer()),...['rig_basecolor','rig_normal'].map(async file=>{
   const im=new Image();im.src='./'+file+'.jpg';await im.decode()
   const tex=new T.Texture(im);tex.flipY=false;tex.needsUpdate=true;return tex
 })]))
 const {scene,animations}=await new GLTFLoader().parseAsync(data,'')
 const human=new T.Group();human.add(scene);scene.rotation.y=Math.PI
 base.colorSpace=T.SRGBColorSpace
 let model
 scene.traverse(obj=>{if(obj.isSkinnedMesh){
  model=obj;obj.material=new T.MeshStandardMaterial({color:tint,map:base,normalMap:detail,normalScale:new T.Vector2(.7,.7),roughness:.82,side:T.DoubleSide})
  obj.frustumCulled=false;obj.receiveShadow=true
 }})
 const mixer=new T.AnimationMixer(scene)
 const walk=mixer.clipAction(animations.find(a=>a.name==='walk')).play(),run=mixer.clipAction(animations.find(a=>a.name==='run')).play()
 if(!sharedPixels){const tiles=document.createElement('canvas');tiles.width=tiles.height=1024
 const ct=tiles.getContext('2d');ct.drawImage(base.image,0,0,1024,1024)
 sharedPixels=new Uint32Array(ct.getImageData(0,0,1024,1024).data.buffer)}
 const map=sharedPixels
 let blend=0,heading=0,drive=0
 // A neutral pose blends the two passing positions of the walk.
 const skeleton=model.skeleton.bones
 function pose(t){walk.weight=1;run.weight=0;mixer.setTime(t);return skeleton.map(b=>[b.position.clone(),b.quaternion.clone()])}
 const left=pose(0),right=pose(.5)
 const neutral=left.map(([p,q],i)=>[p.lerp(right[i][0],.5),q.slerp(right[i][1],.5)])
 // Construct the poses once in model space, then blend the local joint rotations.
 const bone=n=>human.getObjectByName(n)
 function restore(){
  skeleton.forEach((b,i)=>{b.position.copy(neutral[i][0]);b.quaternion.copy(neutral[i][1])})
  scene.position.y=-.051;scene.rotation.y=Math.PI;human.updateMatrixWorld(true)
 }
 function point(name,end,dir){
  const b=bone(name),origin=b.getWorldPosition(new T.Vector3())
  const axis=bone(end).getWorldPosition(new T.Vector3()).sub(origin).normalize()
  const world=b.getWorldQuaternion(new T.Quaternion())
  const turn=new T.Quaternion().setFromUnitVectors(axis,new T.Vector3(...dir).normalize())
  b.quaternion.copy(b.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(turn).multiply(world))
  b.updateMatrixWorld(true)
 }
 function buildPose(kind){
  restore()
  let low=kind==='ground',flat=kind==='lie'
  for(const [side,s] of [['Left',-1],['Right',1]]){
   const aim=(a,b,d)=>point(side+a,side+b,d)
   aim('UpLeg','Leg',flat?[s*.1,-1,-.01]:low?[s*.53,.54,-1]:[s*.19,-.1,-1])
   aim('Leg','Foot',flat?[s*.05,-1,.04]:low?[-s*.18,-.55,-1]:[0,-1,-.24])
   aim('Foot','ToeBase',flat?[s*.18,-.75,-1]:low?[s*.2,.05,-1]:[0,-.83,-1])
   aim('Arm','ForeArm',flat?[s*.37,-1,.03]:low?[s*.34,-1,.38]:[s*.12,-1,-.45])
   aim('ForeArm','Hand',flat?[s*.16,-1,-.02]:low?[s*.1,-1,.25]:[-s*.38,-.55,-1])
  }
  if(low)point('Spine02','Spine01',[0,1,.18])
  if(flat)point('Head','headfront',[.18,-.15,-1])
  return skeleton.map(b=>b.quaternion.clone())
 }
 const poses={bench:buildPose('bench'),ground:buildPose('ground'),lie:buildPose('lie')}
 restore()
 function relax(kind,k){
  const flat=kind==='lie'
  skeleton.forEach((b,i)=>{b.position.copy(neutral[i][0]);b.quaternion.copy(neutral[i][1]).slerp(poses[kind][i],k)})
  const angle=flat?k*Math.PI/2:0
  scene.rotation.set(-angle,Math.PI,0,'YXZ')
  // Keep the pelvis above the contact surface as the torso rolls onto its back.
  const h=kind==='bench'?.715:flat?.162:.17
  scene.position.y=.95+(h-.95)*k-1.001*Math.cos(angle)-.04*Math.sin(angle)
  scene.position.z=flat?-.89*Math.sin(angle):0
 }
 function animate(a,b,dt,fast){
  drive=T.MathUtils.damp(drive,Math.min(1,Math.hypot(a,b)),16,dt)
  const amount=drive
  if(Math.hypot(a,b)>.01){
   let angle=Math.atan2(-a,-b)
   heading+=Math.atan2(Math.sin(angle-heading),Math.cos(angle-heading))*(1-Math.exp(-dt*16))
  }
  scene.rotation.y=Math.PI+heading
  blend=T.MathUtils.damp(blend,fast?1:0,12,dt)
  run.weight=blend;walk.weight=1-blend
  mixer.update(dt*amount*(1.19+blend*.24))
  if(amount<1)skeleton.forEach((bone,i)=>{bone.position.lerp(neutral[i][0],1-amount);bone.quaternion.slerp(neutral[i][1],1-amount)})
  scene.position.y=-.019-(1-amount)*.032
 }
 // Textured triangle rendering for browsers without WebGL.
 const geo=model.geometry,index=geo.index.array,uv=geo.attributes.uv.array
 const count=geo.attributes.position.count,v=new Float32Array(count*3),p=new T.Vector3()
 function paint(cam,w,h,f,depth,pixels,dusk){
  model.skeleton.update()
  let mat=new T.Matrix4().multiplyMatrices(cam.matrixWorldInverse,model.matrixWorld)
  for(let i=0;i<count;i++){
   model.getVertexPosition(i,p).applyMatrix4(mat)
   v[3*i]=w*.5-f*p.x/p.z;v[3*i+1]=h*.5+f*p.y/p.z;v[3*i+2]=-1/p.z
  }
  for(let i=0;i<index.length;i+=3){
   let u=index[i],s=index[i+1],t=index[i+2],a=u*3,b=s*3,c=t*3
   let x=v[a],y=v[a+1],bx=v[b],by=v[b+1],cx=v[c],cy=v[c+1],det=(bx-x)*(cy-y)-(by-y)*(cx-x)
   if(Math.abs(det)<.0001||Math.min(v[a+2],v[b+2],v[c+2])<=0)continue
   let x0=Math.max(0,Math.ceil(Math.min(x,bx,cx))),x1=Math.min(w-1,Math.floor(Math.max(x,bx,cx))),y0=Math.max(0,Math.ceil(Math.min(y,by,cy))),y1=Math.min(h-1,Math.floor(Math.max(y,by,cy)))
   let nx=((v[b+2]-v[a+2])*(cy-y)-(v[c+2]-v[a+2])*(by-y))*f/det/v[a+2],ny=((v[c+2]-v[a+2])*(bx-x)-(v[b+2]-v[a+2])*(cx-x))*f/det/v[a+2]
   let brightness=.77+.4*Math.max(0,(.45+.46*nx+.73*ny)/Math.hypot(1,nx,ny))
   for(let j=y0;j<=y1;j++)for(let k=x0;k<=x1;k++){
    let B=((k-x)*(cy-y)-(j-y)*(cx-x))/det,C=((bx-x)*(j-y)-(by-y)*(k-x))/det,A=1-B-C
    if(Math.min(A,B,C)<-.001)continue
    let q=j*w+k,d=A*v[a+2]+B*v[b+2]+C*v[c+2]
    if(depth[q]>d)continue
    let tx=1024*(A*uv[2*u]+B*uv[2*s]+C*uv[2*t]),ty=1024*(A*uv[2*u+1]+B*uv[2*s+1]+C*uv[2*t+1]),col=map[(ty&1023)*1024+(tx&1023)]
    pixels[q]=0xff000000|Math.min(255,(col&255)*brightness)|(Math.min(255,(col>>8&255)*brightness*(dusk?.84:1))<<8)|(Math.min(255,(col>>16&255)*brightness*(dusk?.7:1))<<16)
    depth[q]=d
   }
  }
 }
 return {human,animate,paint,relax,reset(){scene.rotation.set(0,Math.PI,0);scene.position.set(0,-.051,0);heading=blend=drive=0}}
}
