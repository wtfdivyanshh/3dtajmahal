import * as T from './three.js'
// Keep fine detail in short garden sections. The distant silhouettes use the baked cutouts.
export function garden(scene,trees){
 let seed=7461
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const layers=[],blade=new T.ConeGeometry(1,1,3,1,true),leaf=new T.OctahedronGeometry(),bark=new T.CylinderGeometry(.62,1,1,6),obj=new T.Object3D()
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide})
 function batch(geo,list){
  const m=new T.InstancedMesh(geo,mat,list.length)
  list.forEach(([x,y,z,w,h,d,color,rx=0,ry=0,rz=0],i)=>{
   obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,rz);obj.updateMatrix()
   m.setMatrixAt(i,obj.matrix);m.setColorAt(i,new T.Color(color))
  })
  m.receiveShadow=true;scene.add(m);m.computeBoundingSphere();layers.push(m)
 }
 const trunks=[],branches=[]
 for(let [x,z,h] of trees){
   trunks.push([x,h*.24,z,h*.027,h*.48,h*.027,0x755239])
   for(let j=0;j<6;j++){
    let a=j*2.4
    branches.push([x+Math.cos(a)*h*.073,h*.392,z+Math.sin(a)*h*.073,h*.011,h*.29,h*.011,0x604632,0,-a,.6])
   }
 }
 batch(bark,trunks);batch(bark,branches)
 for(let j of [-1,1])for(let section=0;section<5;section++){
  const tufts=[],buds=[],needles=[]
  let base=64+section*32
  for(let i=0;i<4;i++){
   let h=3.6+rand()*1.1
   for(let n=0;n<200;n++){
    let t=rand(),a=n*2.4,r=(.54+.16*rand())*Math.sin(Math.PI*t)**.26*(1.13-.45*t)
    needles.push([j*10.95+r*Math.cos(a),.28+t*h,base+4+i*8+r*Math.sin(a),.12,.16+.25*rand(),.135,[0x516934,0x374f29,0x779046,0x294529,0x3a6029][n%5],.42*Math.sin(a),0,-.42*Math.cos(a)])
   }
  }
  for(let i=0;i<1700;i++){
   let z=base+32*rand(),x=j*(i%2?7.95+rand()*6.18:21.1+rand()*3.5),h=.05+rand()*.14
   tufts.push([x,h*.46,z,.024,h,.018,i%3?0x709348:0x96a84d,rand()-.5,rand()*6,rand()-.5])
   if(i%4===0){
    let x=j*(21+rand()*1.45),y=.39+rand()*.32
    tufts.push([x,y*.5,z,.037,y,.022,0x456431])
    buds.push([x,y,z,.068,.055,.071,[0xb7274f,0xffbc3b,0xf67d75,0xffe9ca,0xf6adbe][i%5]])
   }
  }
  batch(blade,tufts);batch(leaf,buds);batch(leaf,needles)
 }
 return position=>{for(const m of layers)m.visible=m.boundingSphere.distanceToPoint(position)<31}
}
