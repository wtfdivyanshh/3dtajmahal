import * as T from './three.js'
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.08,800),R=canvas.getContext("webgl2",{antialias:true})?new T.WebGLRenderer({canvas,antialias:true}):null,pi=Math.PI,V=T.Vector3
import {visitor} from './traveller.js'
const loadingVisitor=visitor()
const sky=new T.Mesh(new T.SphereGeometry(550,40,40),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{d:{value:0},skyTex:{value:null}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 v;uniform float d;uniform sampler2D skyTex;void main(){
 vec3 n=normalize(v);float h=abs(n.y);
 vec2 uv=vec2(fract(.26+atan(n.x,-n.z)/6.2831853),.5+asin(h)/3.141593);
 vec3 s=texture2D(skyTex,uv).rgb;
 vec3 horizon=mix(vec3(1.,.35,.085),vec3(.95,.51,.31),smoothstep(.015,.16,h));
 vec3 evening=mix(horizon,vec3(.064,.144,.315),smoothstep(.08,.56,h));
 float glow=pow(max(dot(n,normalize(vec3(-.08,.15,-1.))),0.),52.);
 evening+=vec3(.45,.22,.057)*glow+(.18*s)*smoothstep(.1,.34,h);
 gl_FragColor=vec4(mix(mix(vec3(.94,.89,.79),s,smoothstep(.0,.22,h)*.91),evening,d),1.);
 #include <colorspace_fragment>
}`}))
const light=new T.DirectionalLight(0xfff3d9,2.05),hemi=new T.HemisphereLight(0xebf6ff,0xffddbf,1.8)
light.position.set(-60,80,43);scene.add(light,hemi,sky);scene.fog=new T.FogExp2(0xfffae6,.00215)
const box=new T.BoxGeometry(),ball=new T.SphereGeometry(1,10,8),cyl=new T.CylinderGeometry(1,1,1,24),groups=new Map(),tmp=new T.Object3D()
let X=0,Z=0,A=0,seed=17
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function put(g,c,x,y,z,w,h,l,a=0){
 if(!groups.has(g))groups.set(g,[])
 tmp.position.set(X+x*Math.cos(A)+z*Math.sin(A),y,Z+z*Math.cos(A)-x*Math.sin(A));tmp.scale.set(w,h,l);tmp.rotation.y=A+a;tmp.updateMatrix();groups.get(g).push([tmp.matrix.clone(),new T.Color(c)])
}
const b=(...v)=>put(box,...v),o=(...v)=>put(ball,...v),r=(c,x,y,z,w,h)=>put(cyl,c,x,y,z,w,h,w)
const white=0xf6f2e9,trim=0xe6d6ba,shade=0x968470,dark=0x523d34,gold=0xa87b36,red=0xb35938
function turn(x=0,z=0,a=0){X=x;Z=z;A=a}
function lathe(points){return new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),48)}
const bulb=lathe([[0,0],[.9,0],[1,.2],[1.03,.39],[1,.56],[.92,.73],[.77,.91],[.53,1.09],[.24,1.25],[0,1.46]])
function dome(x,y,z,s){
 r(white,x,y+s*.2,z,s*.89,.45*s)
 for(let t of [0,.08,.39,.44])r(trim,x,y+t*s,z,s*.94,.04*s)
 if(s<10)put(bulb,white,x,y+s*.45,z,s,s,s)
 else{
 let knots=[[0,.927],[.19,.997],[.38,1.008],[.56,.967],[.74,.875],[.92,.72],[1.11,.495],[1.28,.225],[1.4,0]]
 let curve=new T.SplineCurve(knots.map(([v,u])=>new T.Vector2(u,v)))
 let rows=curve.getPoints(31)
 for(let j=0;j<31;j++){
 let p=rows[j],q=rows[j+1],count=Math.max(12,Math.round(86*p.x))
 let seg=new T.LatheGeometry([p,q],2,0,2*pi/count+.0007)
 for(let i=0;i<count;i++){
 let col=new T.Color(0xf8f3e8).multiplyScalar(.82+.18*rand())
 put(seg,col,x,y+s*.45,z,s,s,s,2*pi*(i+.5*(j%2))/count)
 }}
 for(let k of [.29,.42,.48])r(0xd4c9b9,x,y+k*s,z,s*.962,.24)
 }
 r(dark,x,y+1.98*s,z,s*.013,.55*s)
 for(let t of [1.77,1.86,1.98,2.11])o(dark,x,y+t*s,z,s*.042,s*.047,s*.042)
}
function kiosk(x,y,z,s){
 r(white,x,y,z,1.25*s,.32*s)
 for(let i=0;i<8;i++)r(white,x+s*Math.sin(i*pi/4),y+.8*s,z+s*Math.cos(i*pi/4),s*.115,1.5*s)
 r(white,x,y+1.55*s,z,s*1.32,.22*s);dome(x,y+1.63*s,z,s)
}
const taper=new T.CylinderGeometry(.78,1,1,32)
function tower(x,z){
 for(let j=0;j<3;j++){
 let y=6+j*10.5,s=2.35-.38*j
 for(let q=1;q<15;q++)r(0xc1b5a3,x,y+q*.66,z,s*(1.003-.22*q*.66/10.5),.032)
 put(taper,white,x,y+5.25,z,s,10.5,s)
 for(let k of [0,9.4,10,10.5])r(k==9.4?shade:white,x,y+k,z,s*(k==10?1.28:1.11),.36)
 for(let i=0;i<24;i++)r(white,x+s*1.04*Math.sin(i*pi/12),y+10.98,z+s*1.04*Math.cos(i*pi/12),.085,.8)
 r(trim,x,y+11.37,z,s*1.12,.14)
 }
 kiosk(x,38.5,z,1.62)
}
const shape=new T.Shape();shape.moveTo(-.5,0);shape.lineTo(-.5,1);shape.lineTo(.5,1);shape.lineTo(.5,0);shape.lineTo(.37,0);shape.lineTo(.37,.47);shape.bezierCurveTo(.37,.68,.24,.76,0,.91);shape.bezierCurveTo(-.24,.76,-.37,.68,-.37,.47);shape.lineTo(-.37,0)
const arch=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false})
import {surfaces} from './stone.js'
const maps=await surfaces(!R),panels=[],materials={}
sky.material.uniforms.skyTex.value=maps.day.tex
const foliage=new Set(['jacaranda','sapling','cypress','border'])
maps.grass.tex.wrapS=maps.grass.tex.wrapT=T.RepeatWrapping;maps.grass.tex.repeat.set(38,60)
const sod=new T.Mesh(new T.PlaneGeometry(290,450),new T.MeshStandardMaterial({map:maps.grass.tex}))
sod.position.set(0,-.01,120);sod.rotation.x=-pi/2;sod.receiveShadow=true;scene.add(sod)
function leaf(name,x,y,z,w,h,angle){
 turn(x,z,angle)
 panel(name,0,y,0,w,h)
 let obj=panels.at(-1).mesh
 obj.material.side=T.DoubleSide;obj.material.alphaTest=.24;obj.castShadow=true
 turn()
}
function panel(name,x,y,z,w,h,horizontal=false){
 const geo=new T.PlaneGeometry(w,h)
 const mat=materials[name]??=new T.MeshStandardMaterial({map:maps[name].tex,alphaTest:.45,roughness:.82})
 if(!foliage.has(name)&&!mat.bumpMap){
  mat.bumpMap=maps[name].tex
  mat.bumpScale=name==='path'?.045:name==='floor'?.013:.032
  mat.roughness=name==='path'?.9:name==='floor'||name==='mosaic'?.34:.51
 }
 const mesh=new T.Mesh(geo,mat)
 mesh.position.set(X+x*Math.cos(A)+z*Math.sin(A),y,Z+z*Math.cos(A)-x*Math.sin(A))
 mesh.rotation.set(horizontal?-pi/2:0,A,0,'YXZ')
 mesh.receiveShadow=true;mesh.updateMatrixWorld()
 panels.push({mesh,w,h,name});scene.add(mesh)
}
function decorate(){
 for(let i=0;i<4;i++){
 let a=i*pi/2
 turn(28*Math.sin(a),28*Math.cos(a),a)
 panel('inner',0,16.6,.09,12.1,21.2)
 for(let j of [-1,1]){
 for(let t=0;t<5;t++)b(t%2?0xb8aa98:white,j*29.3,5.16+t*.17,22.13,41.4,.14,.22)
 for(let k=0;k<4;k++)panel('base',j*(14+10*k),3.03,22.03,9.98,5.75)
 }
 for(let k=0;k<37;k++) {
 let xx=k-18
 r(trim,xx,32.36,.35,.34,.46)
 o(white,xx,32.58,.35,.31,.43,.31)
 }
 }
 turn()
 for(let k=0;k<16;k++){
 let a=k*pi/8;turn(12*Math.sin(a),12*Math.cos(a),a+pi)
 if(k%4){
 b(0x927863,0,14,-.62,5.25,16.1,.78)
 panel('jali',0,13.8,-.17,4.91,15.65)
 }else b(trim,0,19.55,-.67,5.25,5.1,1.08)
 panel('stonework',0,26,.58,4.84,8)
 }
 turn()
 
 for(let i=-5;i<5;i++)for(let j=-5;j<5;j++)panel('floor',i*10+5,6.025,j*10+5,10,10,true)
}
function portal(x,y,z,w,h,open=false,c=white){
 if(c===red&&!open)panel('path',x,y+h*.5,z-.6,w,h)
 if(c===white){
 panel(!open?'archRim':w===19?'portal':'face',x,y+h*.5,z+.365,w,h)
 if(!open){
 panel('bay',x,y+h*.5,z-.46,w,h)
 for(let j of [-1,1])b(trim,x+j*.373*w,y+.25*h,z-.05,.22,.5*h,.81)
 b(white,x,y+.058*h,z-.024,.75*w,.18,.94)
 }
 }
 if(!open&&c!==red)b(0x796353,x,y+h*.49,z-.64,w,.99*h,.25)
 put(arch,shade,x,y,z-.5,w*.96,h*.98,.52)
 put(arch,c,x,y,z,w,h,.32)
 for(let i of [-1,1]){
 b(dark,x+i*w*.434,y+h*.482,z+.33,w*.014,h*.964,.05)
 b(trim,x+i*w*.48,y+h*.5,z+.34,w*.033,h,.12)
 
 }
 b(dark,x,y+h*.963,z+.33,w*.88,h*.012,.06)
 b(trim,x,y+h,z+.2,w*1.04,.25,.68)
}
b(0xc98460,0,.46,0,122,.92,116);b(0xbd7c5a,0,.96,0,122,.08,116);b(white,0,3,0,100,6,100)
for(let k=0;k<5;k++){
 b(0xaf7554,0,.4-k*.1,-58.25-k*.5,16,.8-k*.2+.001,.5)
 for(let j of [-1,1])b(0xad7353,17*j,.4-k*.09,58.25+k*.5,6,.8-k*.18,.5)
}
for(let i=0;i<26;i++){
 b(i%2?0xd1c5b4:0xdbcfbf,0,3-i*.115,50.25+i*.5,17,6-i*.23,.5)
 b(0x918476,0,5.925-i*.23,50.525+i*.5,17,.08,.036)
}
for(let i of [-1,1])for(let j of [-1,1]){
 tower(i*46,j*42);kiosk(i*17,32,j*17,4)
}
dome(0,32,0,15.65)
for(let i=0;i<104;i++){
 let a=i*pi/52
 turn(14.13*Math.sin(a),14.13*Math.cos(a),a)

 b(0x938572,0,37.62,0,.66,1.43,.1)
 o(white,0,37.37,.07,.27,.79,.085)
 o(0x706353,0,38.46,.09,.105,.15,.06)
}
turn()
for(let i=0;i<4;i++){
 let a=i*pi/2;turn(28*Math.sin(a),28*Math.cos(a),a)
 b(white,0,24,-.95,38,16,2)
 // Stone tunnel returns, lintel and barrel opening.
 put(arch,trim,0,6,-2.17,8.15,8.35,2.23)
 b(trim,0,15.16,-1,10,1.72,2)
 b(0xb5a38a,0,17.36,-9,10,.75,14.6)
 for(let side of [-1,1]){
  b(0xc4ad90,side*5.03,11.5,-9,.53,11.1,14.65)
  b(trim,side*4.46,10.95,-1.06,2.94,10,2.1)
 }
 b(white,0,31.8,-4,38,.4,8)
 for(let j of [-1,1]){
 b(white,j*12,11,-1,14,10,2)
 for(let k=0;k<2;k++)portal(j*14,6+k*13,.62,10,13)
 for(let x of [9.6,19]){
 r(white,j*x,21,1.7,.58,30);r(trim,j*x,36,1.7,.76,.5);dome(j*x,36.2,1.7,.63)
 }
 }
 portal(0,6,2,19,29,true)
 for(let side of [-1,1])b(trim,side*4.5,10,0,3,8,.12)
 b(trim,0,32,0,38,.55,1)
 a+=pi/4;turn(23.5*Math.sign(Math.sin(a)),23.5*Math.sign(Math.cos(a)),a)
 b(trim,0,19,-1,13.4,26,2);b(trim,0,31.8,-4,13.4,.4,8)
 for(let k=0;k<2;k++)portal(0,6+k*13,.6,12.8,13)
 b(white,0,32,0,13,.55,1)
}
turn();r(trim,0,31,0,30,1);r(trim,0,6.05,0,13,.1)
for(let i=0;i<16;i++){
 let a=i*pi/8;turn(12*Math.sin(a),12*Math.cos(a),a+pi)
 portal(0,6,0,4.85,16,true);b(trim,0,26,0,4.9,8,1)
 r(white,2.33,14,0,.47,16);r(gold,2.33,7,0,.5,.2)
}
turn()
r(0x9a8060,0,30.2,0,13.2,.48)
panel('mosaic',0,29.94,0,17,17,true)
panels.at(-1).mesh.rotation.x=pi/2
for(let i=0;i<8;i++)r(i%2?gold:shade,0,29.91-i*.04,0,6-i*.69,.06)
panel('mosaic',0,6.105,0,16.6,16.6,true)
for(let i=0;i<4;i++){
 let a=i*pi/2;turn(19*Math.sin(a),19*Math.cos(a),a)
 for(let j of [-1,1]){
 turn(19*Math.sin(a)+j*4.75*Math.cos(a),19*Math.cos(a)-j*4.75*Math.sin(a),a-j*pi/2)
 panel('stonework',0,8.1,0,13.6,4.2)
 panel('gallery',0,13.6,0,13.95,6.8)
 b(trim,0,10.3,.1,13.6,.18,.27)
 }
}
turn()
for(let i=0;i<8;i++){
 let a=i*pi/4;turn(10.95*Math.sin(a),10.95*Math.cos(a),a+pi)
 for(let y of [17.3,17.6,21.6,22])b(trim,0,y,0,9.1,.2,.5)
 for(let j=-4;j<=4;j++){r(white,j,18.2,0,.1,1.38);o(gold,j,18.95,0,.15,.2,.15)}
 b(white,0,19,0,9.1,.16,.35)
}
turn()
r(dark,0,24,0,.035,12);o(0xc5873d,0,17.55,0,.53,.86,.53);r(dark,0,17.45,0,.6,.08)
for(let x of [-2,2])for(let k=0;k<3;k++)b(k==1?shade:white,x,6.18+k*.12,0,3.35-k*.25,.13,5.8-.25*k)
for(let x of [-2,2]){b(trim,x,6.5,0,2.6,1,5);b(white,x,7.2,0,2,.6,4);b(gold,x,7.55,0,1,.1,3)}
for(let j of [-1,1]){
 turn(j*101,0,-j*pi/2);b(red,0,9,-10,70,18,20)
 for(let k=-3;k<=3;k++)panel('path',k*10,9,.01,10,18)
 for(let k=-3;k<=3;k++)portal(k*10,1,1,10,17,false,red)
 for(let k=-1;k<=1;k++)dome(k*19,18,-10,k?6:8)
}
turn();b(0x758545,0,-.4,120,290,.7,450);b(0x849d9c,0,.01,-112,920,.1,96)
for(let j of [-1,1]){
 for(let i=0;i<21;i++){
 let z=62+8*i
 panel('path',j*6.36,.098,z,2.74,8,true)
 panel('path',j*17.65,.084,z,6.5,8,true)
 }
 for(let edge of [7.82,14.33,20.98])for(let n=0;n<84;n++)b(n%3?0xd6b998:0xc5a789,edge*j,.057,59+n*2,.17,.17,1.98)
 b(0x9e684b,j*6.36,.002,142,2.74,.15,168)
 b(0xcca58d,j*17.65,.002,142,6.5,.12,168)
 b(0xb79a82,j*4.95,.1,142,.27,.32,168)
 for(let k=0;k<42;k++){
 let z=61+4*k
 r(0x364738,14.25*j,.36,z,.042,.84)
 b(0x354a38,14.25*j,.68,z, .04,.036,4)
 }
 for(let k=0;k<20;k++){
 let z=68+k*8,x=j*10.95,h=3.65+rand()*1.21
 r(dark,x,.38,z,.12,.8)
 for(let d=0;d<3;d++)leaf('cypress',x,h*.53,z,1.73+.26*Math.sin(k*31),h,d*pi/3+.22)
 for(let n=0;n<8;n++){
 let a=n*pi/4
 b(0xc5ac83,x+2.65*Math.sin(a),.016,z+2.65*Math.cos(a),2.22,.03,.155,a)
 }
 }
 for(let i=0;i<32;i++){
   let center=66+i*4.85
   for(let layer=0;layer<3;layer++)leaf('border',j*(21.42+layer*.43),.57,center,5.03,1.18,-j*pi/2+.075*Math.sin(i+layer))
 }

}
for(let j of [-1,1])for(let z of [75,101,128,155,182,209]){
 let x=j*20
 b(0xbb7552,x,.575,z,.72,.14,2.76)
 b(0x894832,x,.48,z,.64,.07,2.64)
 for(let k of [-1,1]){
 b(0x9c5b41,x,.29,z+k*.94,.55,.34,.26)
 b(0x86432f,x,.145,z+k*.94,.64,.12,.38)
 }
}
for(let i=0;i<25;i++){
 let z=65+i*6.4;r(0x446869,0,.36,z,.075,.48)
 o(0x3a6366,0,.53,z,.14,.17,.14);r(0x4d7575,0,.695,z,.06,.18)
}
// Raised viewing decks and low shade trees off both paths.
const trees=[]
for(let side of [-1,1]){
 const X=side*29
 for(let i=0;i<24;i++)b([0xb37b50,0xac724a,0xc48a58][i%3],X,.118,117.125+i*.25,6,.22,.242)
 b(0x875b40,X,.07,120,6.02,.14,6.02)
 for(let j of [-1,1]){
  b(trim,X+2*j,.21,123.25,.86,.42,.45)
  b(0xc4875b,X+2*j,.44,123.25,1,.1,.55)
 }
 for(let [xx,zz,h] of [[3.65,1,12],[1,6.5,11],[-.4,12,10]]){
  const tx=X+xx*side,tz=120+zz
  trees.push([tx,tz,h])
  for(let i=0;i<3;i++)leaf('jacaranda',tx,h*.485,tz,h*1.17,h,i*pi/3+.33)
 }
}
for(let i=0;i<225;i++){
 let x=(rand()-.5)*286,z=rand()*331-110
 if(z< -64||Math.abs(x)<(z<60?67:26)||z<60&&Math.abs(x)<130&&z>-64)continue
 let h=5+rand()*10,name=i%3?'jacaranda':'sapling',w=h*(i%3?1.32:.69),angle=rand()*pi
 trees.push([x,z,h])
 for(let k=0;k<2;k++)leaf(name,x,h*.49,z,w,h,angle+k*pi/2)
}
// Continue the landscape into the fog and curve the opposite bank.
turn()
b(0x7e874f,0,-.77,0,1400,1,1400)
for(let i=-42;i<=42;i++){
 const shore=-153+6*Math.sin(i*.33)+3*Math.sin(i*.79)
 b(0x94855c,i*10,-.13,shore-15,10.1,.6,30)
 for(let k=0;k<2;k++){
 let h=6+rand()*10
 leaf(i%3?'jacaranda':'sapling',i*10+rand()*7,h*.48,shore-4-k*18,h*1.38,h,0)
 }
}
for(let j of [-1,1])for(let i=0;i<82;i++){
 let h=8+rand()*14,z=-61+i*5.4
 leaf('jacaranda',j*(155+rand()*23),h*.49,z,h*1.46,h,pi/2)
 leaf('jacaranda',i*6-246,h*.49,286+rand()*18,h*1.5,h,0)
}
const yamuna=new T.Mesh(new T.PlaneGeometry(920,96),new T.ShaderMaterial({
 uniforms:{time:{value:0},evening:{value:0}},
 vertexShader:`varying vec2 uv0;void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 uv0;uniform float time,evening;void main(){
 float wave=sin(uv0.y*490.+time+sin(uv0.x*713.))*sin(uv0.y*257.-time*.73);
 float sun=exp(-abs(uv0.x-.49)*76.);
 vec3 col=mix(vec3(.24,.39,.42),vec3(.25,.2,.22)+vec3(.68,.28,.062)*sun,evening);
 gl_FragColor=vec4(col+wave*(.023+.105*sun),1.);
 #include <colorspace_fragment>
 }`}))
yamuna.rotation.x=-pi/2;yamuna.position.set(0,.072,-112);scene.add(yamuna)
import {garden} from './garden.js'
const gardenLOD=R?garden(scene,trees):null
turn(0,225,pi)
for(let j of [-1,1]){
 for(let t=0;t<3;t++)portal(j*(15+t*8),.1,1,7.9,15,false,red)
 for(let i=0;i<5;i++)kiosk(j*(1+i*2),24.2,0,.83)
}
portal(0,0,0,20,24,true,red)
for(let j of [-1,1]){b(red,23*j,8,-2,26,16,5);kiosk(j*11,16,0,2.2)}
turn()
for(let i=0;i<32;i++){
 let a=i*pi/16
 for(let d of [5.5,6,10,10.25])b(d===6?gold:dark,d*Math.sin(a),6.11,d*Math.cos(a),d*.199,.025,.075,a)
 b(0x55726c,8*Math.sin(a),6.12,8*Math.cos(a),.61,.035,.61,a+pi/4)
}
for(let j of [-1,1]){
 for(let i=0;i<18;i++)b(shade,j*6,6.02,13+i*2,.12,.05,1.98)
 for(let i=0;i<26;i++)b(shade,0,6-i*.23,50.46+i*.5,17,.04,.06)
}
decorate()
for(let xx of [-2,2]){
 for(let side of [-1,1]){
 turn(xx,side*2.51,side<0?pi:0)
 panel('plinth',0,6.58,0,2.58,.79)
 turn(xx+side*1.31,0,side*pi/2)
 panel('plinth',0,6.58,0,4.98,.79)
 }
}
turn()
if(R){
 R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.91
 // Batch planes sharing textures, retaining the originals for CPU projection.
 for(let name of Object.keys(materials)){
  const instances=panels.filter(e=>e.name===name)
  const batch=new T.InstancedMesh(new T.PlaneGeometry(),materials[name],instances.length)
  instances.forEach(({mesh,w,h},i)=>{
    mesh.scale.set(w,h,1);mesh.updateMatrix()
    batch.setMatrixAt(i,mesh.matrix);scene.remove(mesh)
  })
  batch.castShadow=foliage.has(name);batch.receiveShadow=true;scene.add(batch)
 }
 light.target.position.set(0,0,66);scene.add(light.target);light.position.z+=66/1.8
 R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
 light.castShadow=true;light.shadow.mapSize.set(2048,2048);light.position.multiplyScalar(1.8)
 Object.assign(light.shadow.camera,{left:-147,right:147,top:147,bottom:-147,near:1,far:420});light.shadow.camera.updateProjectionMatrix()
 light.shadow.normalBias=.052;light.shadow.bias=-.00011;light.shadow.autoUpdate=false;light.shadow.needsUpdate=true
}
// Analytic contact shading in architectural coordinates avoids a screen-space pass.
function stoneLight(m){
 m.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 wp;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 vec4 localPoint=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 localPoint=instanceMatrix*localPoint;
 #endif
 wp=(modelMatrix*localPoint).xyz;`)
 shader.fragmentShader='varying vec3 wp;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec2 q=abs(wp.xz);float u=min(q.x,q.y),v=max(q.x,q.y),r=length(q);
 float inside=1.-smoothstep(25.,28.5,v);
 float sill=1.-smoothstep(0.,.92,abs(wp.y-6.1));
 float edge=min(abs(r-11.85),abs(u-4.77)+max(0.,12.-v));
 float ao=1.-.32*exp(-edge*1.6)*(.33+.67*sill);
 float archShade=(1.-smoothstep(27.7,30.4,v))*smoothstep(25.,27.,v)*(1.-smoothstep(18.,20.,u));
 float interior=inside*smoothstep(5.9,6.08,wp.y)*(1.-smoothstep(29.97,30.4,wp.y));
 float shafts=exp(-.28*u*u)*smoothstep(3.,12.,v);
 outgoingLight*=mix(vec3(1.),vec3(.51,.405,.32)+.25*shafts,interior)*ao*(1.-.24*archShade);
 outgoingLight+=interior*vec3(.18,.10,.041)*(exp(-abs(r-11.75)*1.13)*smoothstep(7.,10.,wp.y)+shafts*.39);
 #include <opaque_fragment>`)
 }
 return m
}
for(const [key,m] of Object.entries(materials))if(!foliage.has(key))stoneLight(m)
for(let [g,arr] of groups){let m=new T.InstancedMesh(g,stoneLight(new T.MeshStandardMaterial({side:T.DoubleSide})),arr.length);arr.forEach(([mat,c],i)=>{m.setMatrixAt(i,mat);m.setColorAt(i,c)});m.castShadow=m.receiveShadow=true;scene.add(m)}
const rt=new T.WebGLRenderTarget(innerWidth<800?384:640,innerWidth<800?320:420),mirror=new T.PerspectiveCamera(),plane=new T.Plane(new V(0,1,0),-.14)
const water=new T.Mesh(new T.PlaneGeometry(9.7,162.9),new T.ShaderMaterial({uniforms:{map:{value:rt.texture},t:{value:0}},vertexShader:`varying vec4 v;varying vec2 u;void main(){u=uv;gl_Position=v=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform sampler2D map;uniform float t;varying vec4 v;varying vec2 u;void main(){vec2 p=.5+.5*v.xy/v.w;p.y=1.-p.y;float a=sin(u.y*1280.+sin(u.x*35.+t*.69)*1.5+t*.88)*sin(u.y*631.-t*.77);
 p+=vec2(.0008*sin(40.*u.x+u.y*500.+t),.0025*a);
 vec2 offset=vec2(.0012,.0018);
 vec3 reflected=texture2D(map,p).rgb*.4+.15*(texture2D(map,p+offset).rgb+texture2D(map,p-offset).rgb+texture2D(map,p+vec2(offset.x,-offset.y)).rgb+texture2D(map,p+vec2(-offset.x,offset.y)).rgb);
 gl_FragColor=vec4(mix(reflected,vec3(.09,.19,.18),.23)+.009*a,1.);
 #include <tonemapping_fragment>
#include <colorspace_fragment>
}`}))
water.rotation.x=-pi/2;water.position.set(0,.13,144.55);scene.add(water)
const actor=await loadingVisitor,human=actor.human
const pad=document.createElement('canvas');pad.width=pad.height=256
const ink=pad.getContext('2d',{willReadFrequently:true})
const shadow=new T.Mesh(new T.PlaneGeometry(5,5),new T.MeshBasicMaterial({map:new T.CanvasTexture(pad),transparent:true,depthWrite:false}))
shadow.rotation.x=-pi/2;scene.add(shadow)
function projectShadow(ground,x=human.position.x,z=human.position.z){
 ink.filter="blur(1.7px)";let indoor=Math.abs(x)<28&&Math.abs(z)<28,stretch=indoor?.21:dusk?1.15:.76
 human.updateMatrixWorld()
 const bone=name=>{let v=human.getObjectByName(name).getWorldPosition(new V())
 return [128+51*(v.x-x+(dusk?.24:1)*stretch*(v.y-ground)),128+51*(v.z-z+(dusk?1:-.52)*stretch*(v.y-ground))]}
 ink.clearRect(0,0,256,256)
 ink.strokeStyle='#1c1620';ink.lineCap='round';ink.lineJoin='round'
 function limb(names,radius){
  ink.lineWidth=radius*51;ink.beginPath()
  names.forEach((name,i)=>{const [xx,yy]=bone(name);if(i)ink.lineTo(xx,yy);else ink.moveTo(xx,yy)})
  ink.stroke()
 }
 limb(['Hips','Spine','neck'],.365);limb(['Head','head_end'],.212)
 for(let side of ['Left','Right']){
  limb([side+'UpLeg',side+'Leg',side+'Foot',side+'ToeBase'],.147)
  limb([side+'Arm',side+'ForeArm',side+'Hand'],.102)
 }
 const fade=ink.createRadialGradient(128,128,0,128,128,25)
 fade.addColorStop(0,'#16101d');fade.addColorStop(1,'#16101d00')
 ink.fillStyle=fade;ink.fillRect(93,93,70,70)
 shadow.position.set(x,ground+.018,z);shadow.material.opacity=indoor?.31:.47
 shadow.material.map.needsUpdate=true
}
scene.add(human)
import {ambience} from './ambience.js'
const birds=new T.BufferGeometry(),wings=new T.BufferAttribute(new Float32Array(12*12),3)
birds.setAttribute('position',wings)
const flock=new T.LineSegments(birds,new T.LineBasicMaterial({color:0x493535}))
flock.frustumCulled=false;scene.add(flock)
function drift(t){
 for(let i=0;i<12;i++){
  let x=(t*3+i*9)%168-84,y=50+8*Math.sin(i*33)+2*Math.sin(t*.4+i),z=-56+i*3
  let a=.62*Math.sin(t*6+i)
  wings.setXYZ(4*i,x-1.3,y+a,z);wings.setXYZ(4*i+1,x,y,z)
  wings.setXYZ(4*i+2,x,y,z);wings.setXYZ(4*i+3,x+1.3,y+a,z)
 }
 wings.needsUpdate=true
}
const guests=[]
for(const [lane,mid,color,scale] of [[16,139,0xffa88b,.94],[7.25,147,0x95e2cd,1.04]]){
 const person=await visitor(color)
 person.human.scale.setScalar(scale);scene.add(person.human)
 const shade=new T.Mesh(new T.CircleGeometry(.35,12),new T.MeshBasicMaterial({color:0x24150d,opacity:.31,transparent:true,depthWrite:false}))
 shade.rotation.x=-pi/2;scene.add(shade)
 guests.push({person,lane,mid,shade})
}
let velocityX=0,velocityZ=0

let play=false,third=true,flying=false,yaw=0,pitch=0,x=0,y=0,z=0,keys={},dx=0,dz=0,look,joy,step=0,dusk=false,audio,dirty=true
const clamp=T.MathUtils.clamp
function size(){R?.setPixelRatio(Math.min(devicePixelRatio,1.3,Math.sqrt(1550000/(innerWidth*innerHeight)))*budget);R?.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.fov=play?Math.max(55,Math.min(78,55/cam.aspect)):2*Math.atan(.448/Math.min(cam.aspect,1.36))*180/pi;cam.updateProjectionMatrix();dirty=true}
onresize=size
function modes(){social?.open(play);prompts();shadow.visible=human.visible=third&&!flying&&play;$('view').textContent=third?'First person':'Third person';$('fly').textContent=flying?'Land':'Fly';$('alt').hidden=!flying;dirty=true}
import {together} from './social.js'
let lastPose='idle',lastHeading=0
const social=typeof window==='undefined'?null:together(scene,cam,()=>{
 const p=rest?human.position:{x,y:y-1.65,z}
 return [p.x,p.y,p.z,rest?human.rotation.y:lastHeading,rest?.kind||(flying?'fly':lastPose)]
},([xx,yy,zz,angle,pose])=>{
 if(pose==='fly')return false
 for(let d of [1.25,1.85,2.5,3.5])for(let j=0;j<12;j++){
  let u=xx+d*Math.cos(j*pi/6),v=zz+d*Math.sin(j*pi/6)
  if(allowed(u,v)&&Math.abs(floorAt(u,v)-yy)<.9){
   start(u,v,0,Math.atan2(u-xx,v-zz));return true
  }
 }
 return false
})
let sprint=false,rest=null,spot=null
const benchRows=[75,101,128,155,182,209]
function nearby(){
 if(!play||flying)return null
 const a=Math.abs(x)
 for(const row of benchRows)if(Math.hypot(a-20,Math.max(0,Math.abs(z-row)-1.28))<2.25)
  return {bench:true,x:20*Math.sign(x),z:row,angle:Math.sign(x)*pi/2}
 if(Math.abs(a-29)<2&&Math.abs(z-120)<2)return {deck:true,x,z,angle:yaw}
 if(Math.abs(a-29)<3.95&&Math.abs(z-120)<3.95)return null
 if(z>65&&z<222&&(a>23.6&&a<127||a>8.85&&a<13.35)){
  const free=(xx,zz)=>allowed(xx,zz)&&!trees.some(([tx,tz])=>Math.hypot(tx-xx,tz-zz)<.82)
  if([-1,-.5,0,.5,1].every(d=>free(x+d*Math.sin(yaw),z+d*Math.cos(yaw))))return {bench:false,x,z,angle:yaw}
 }
 return null
}
function prompts(){
 spot=rest?.spot||nearby()
 $('actions').hidden=!play||flying
 $('run').hidden=!!rest
 const label=sprint?'Walk':'Run';if($('run').textContent!==label)$('run').textContent=label
 $('run').classList.toggle('on',sprint)
 $('sit').hidden=!spot||!!rest
 const seat=spot?.bench?'Sit on bench':spot?.deck?'Sit on deck':'Sit';if($('sit').textContent!==seat)$('sit').textContent=seat
 $('lie').hidden=!spot||rest?.kind==='lie'||!!rest?.leaving
 $('stand').hidden=!rest||rest.leaving
}
function finishRest(){
 if(!rest)return
 yaw=rest.back;pitch=rest.pitch;third=rest.third
 rest=null;actor.reset();reach=1;velocityX=velocityZ=0;modes()
}
function relax(kind){
 if(rest){
  if(kind==='lie'&&!rest.leaving){rest.next='lie';rest.leaving=true}
  else {rest.next=null;rest.leaving=true}
  return
 }
 const s=nearby()
 if(!s)return
 rest={kind:kind==='lie'?'lie':s.bench?'bench':'ground',spot:s,k:0,third,back:yaw,pitch}
 third=true;sprint=false;velocityX=velocityZ=0;dx=dz=0;keys={};actor.reset()
 yaw=s.bench?-.77*Math.sign(s.x):s.angle-1.1
 pitch=kind==='lie'?-.41:-.25
 modes();prompts()
}
$('sit').onclick=()=>relax('sit')
$('lie').onclick=()=>relax('lie')
$('stand').onclick=()=>relax('stand')
$('run').onclick=()=>{sprint=!sprint;prompts()}
function restFrame(dt){
 const q=rest,s=q.spot,flat=q.kind==='lie'
 if(dx||dz||keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||keys.ArrowUp||keys.ArrowDown||keys.ArrowLeft||keys.ArrowRight){q.leaving=true;q.next=null}
 q.k=clamp(q.k+(q.leaving?-1:1)*dt/(flat?.75:.48),0,1)
 const k=T.MathUtils.smoothstep(q.k,0,1),angle=s.angle+(flat&&s.bench?pi/2:0)
 const px=s.x-(s.bench&&!flat?Math.sign(s.x)*.13:0),pz=s.z
 const floor=floorAt(px,pz),base=floor+(flat&&s.bench?.56*k:0)
 human.position.set(px,base,pz);human.rotation.y=angle
 actor.relax(q.kind,k);human.visible=shadow.visible=third
 let height=flat?.28:s.bench?.99:.57
 cam.rotation.set(clamp(pitch,-1.28,1.24),yaw,0,'YXZ')
 cam.position.set(px,base+height+(1-k)*.48,pz)
 if(third){
  const pivot=cam.position.clone(),dist=(flat?3.32:2.87)/(2*Math.tan(cam.fov*pi/360))
  cam.translateZ(dist);cam.position.y=Math.max(cam.position.y,floor+.3)
  cam.position.lerp(pivot,1-retract(pivot,cam.position))
 }else cam.position.y=base+(flat?.23:s.bench?1.27:.7)
 projectShadow(floor,px,pz);audio?.update(px,pz,base+height,0,false)
 dirty=true
 if(!q.k&&q.leaving){
  if(q.next){q.kind=q.next;q.next=null;q.leaving=false;pitch=-.41}
  else finishRest()
 }
}
function start(xx=6.35,zz=154,yy=0,angle=0){
 finishRest();sprint=false;velocityX=velocityZ=0;reach=1;actor.reset();play=true;x=xx;z=zz;y=yy;pitch=yy?-.32:cam.aspect<.84?-.076:-.017;yaw=angle;flying=!!yy;document.body.classList.add('play');$('menu').hidden=true;modes();size()
}
$('go').onclick=()=>start(5.8+Math.random()*1.7,154+Math.random()*3);$('home').onclick=()=>{finishRest();play=flying=false;third=true;document.body.classList.remove('play');$('menu').hidden=true;modes();size()}
$('view').onclick=()=>{third=!third;if(flying&&!allowed(x,z)){x=7;z=119}flying=false;modes()}
$('fly').onclick=()=>{finishRest();flying=!flying;if(flying)y+=3;else if(!allowed(x,z)){x=7;z=119};modes()}
$('places').onclick=()=>$('menu').hidden=!$('menu').hidden
for(let [name,...args] of [['Main gate',0,222],['Garden',17,120],['Bench',18.55,129,0,-.4],['Lawn',25,136,0,.18],['Shade',29,134,0,.22],['Deck',29,120,0,.18],['Reflecting pool',0,223],['Terrace',0,42],['Chamber',0,9],['River',0,-56,0,0],['Aerial view',-57,86,65,-.55]]){
 let el=document.createElement('button');el.textContent=name;el.onclick=()=>start(...args);$('spots').append(el)
}
$('sun').onclick=()=>{dusk=!dusk;sky.material.uniforms.skyTex.value=maps[dusk?"dusk":"day"].tex;sky.material.uniforms.d.value=+dusk;light.color.set(dusk?0xffab64:0xfff3d9);light.position.set(...(dusk?[-19,36,-145]:[-108,144,143]));light.intensity=dusk?3:2.05;hemi.intensity=dusk?1.28:1.8;light.shadow.needsUpdate=true;hemi.color.set(dusk?0xffd4ad:0xebf6ff);scene.fog.color.set(dusk?0xffb687:0xfffae6);$('sun').classList.toggle('on',dusk);dirty=true}
$('sound').onclick=()=>{
 if(!audio)audio=ambience()
 if(audio.ctx.state==='running'&&$('sound').classList.contains('on'))audio.ctx.suspend()
 else audio.ctx.resume()
 $('waves').setAttribute('d',$('sound').classList.toggle('on')?'M16 9q3 3 0 6m3-9q6 6 0 12':'M16 10l5 5m0-5-5 5')
}
onkeydown=e=>{keys[e.code]=1;if(play&&!e.repeat){if(!flying&&e.code==='KeyR'&&!rest)$('run').onclick();if(!flying&&e.code==='KeyC')relax(rest?'stand':'sit');if(!flying&&e.code==='KeyL')relax('lie');if(e.code=='KeyF')$('fly').click();if(e.code=='KeyV')$('view').click()}}
onkeyup=e=>keys[e.code]=0;onblur=()=>{keys={};dx=dz=0;look=joy=null}
canvas.onpointerdown=e=>{if(!play)return;$('menu').hidden=true;canvas.setPointerCapture(e.pointerId);look=e}
canvas.onpointermove=e=>{if(look?.pointerId===e.pointerId){yaw-=(e.clientX-look.clientX)*.005;pitch=clamp(pitch-(e.clientY-look.clientY)*.005,-1.48,1.48);look=e;dirty=true}}
canvas.onlostpointercapture=()=>look=null
let stick=$('stick')
stick.onpointerdown=e=>{joy=e.pointerId;stick.setPointerCapture(joy);stick.onpointermove(e)}
stick.onpointermove=e=>{if(joy!==e.pointerId)return;let q=stick.getBoundingClientRect(),a=e.clientX-q.left-q.width*.5,b=e.clientY-q.top-q.height*.5,h=Math.max(36,Math.hypot(a,b));dx=a/h;dz=b/h;$('nub').style.transform='translate('+36*dx+'px,'+36*dz+'px)'}
stick.onlostpointercapture=()=>{joy=null;dx=dz=0;$('nub').style.transform=''}
for(let [id,key] of [['up','KeyE'],['down','KeyQ']]){$(id).onpointerdown=e=>{$(id).setPointerCapture(e.pointerId);keys[key]=1};$(id).onlostpointercapture=()=>keys[key]=0}
import {allowed,move,floorAt,retract} from './bounds.js'
let reach=1
let budget=1,avg=16,frames=0,wasMoving=false,last=0,prev=-1,lastMirror=-100
function loop(ms){
 requestAnimationFrame(loop);let dt=Math.min(.06,(ms-last)/1000);last=ms
 if(R&&play){
  avg=avg*.94+dt*60
  if(++frames%90===0){
   const next=clamp(budget+(avg>36?-.1:avg<22?.05:0),.65,1)
   if(next!==budget){budget=next;size()}
  }
 }
 if(play)prompts()
 if(play&&rest)restFrame(dt)
 else if(play){
 let a=dx+Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft)),b=dz+Number(!!(keys.KeyS||keys.ArrowDown))-Number(!!(keys.KeyW||keys.ArrowUp)),speed=dt*(flying?19:keys.ShiftLeft||keys.ShiftRight||sprint?6.6:2.25)/Math.max(1,Math.hypot(a,b)),s=Math.sin(yaw),c=Math.cos(yaw),nx=x+(a*c+b*s)*speed,nz=z+(b*c-a*s)*speed
 const oldX=x,oldZ=z
 velocityX=T.MathUtils.damp(velocityX,(nx-x)/Math.max(dt,.0001),14,dt)
 velocityZ=T.MathUtils.damp(velocityZ,(nz-z)/Math.max(dt,.0001),14,dt)
 nx=x+velocityX*dt;nz=z+velocityZ*dt
 ;[x,y,z]=move(x,y,z,clamp(nx,-160,160),flying?clamp(y+speed*((keys.KeyE||0)-(keys.KeyQ||0)-b*Math.sin(pitch)),.45,145):y,clamp(nz,-140,250),flying)
 const distance=Math.hypot(x-oldX,z-oldZ),running=keys.ShiftLeft||keys.ShiftRight||sprint
 lastPose=distance>.001?(running?'run':'walk'):'idle'
 lastHeading=yaw+(distance>.001&&Math.hypot(a,b)>.05?Math.atan2(-a,-b):0)
 audio?.update(x,z,y,flying?0:distance,running)
 let ground=floorAt(x,z)
 if(distance>.0001)dirty=true
 cam.position.set(x,y,z);cam.rotation.set(pitch,yaw,0,'YXZ')
 if(third&&!flying){
   human.position.set(x,y-1.65,z);human.rotation.y=yaw
   actor.animate(distance>.0001?a:0,distance>.0001?b:0,dt,running)
   // Preserve centered framing as the vertical field of view changes.
   const portrait=cam.aspect<.84,span=portrait?4.18:3.96
   const dist=span/(2*Math.tan(cam.fov*pi/360))
   const tilt=clamp(pitch-(portrait?.052:.092),-1.15,1.28)
   cam.rotation.x=tilt
   cam.position.y=ground+span*.395
   cam.translateZ(dist/Math.max(.61,Math.cos(tilt)))
   cam.position.y=Math.max(ground+.38,cam.position.y)
   if(cam.position.z>50&&cam.position.z<63&&Math.abs(cam.position.x)<8.5)cam.position.y=Math.max(cam.position.y,(63-cam.position.z)*6/13+.38)
   const eye=new V(x,y-.1,z),limit=retract(eye,cam.position)
   reach=Math.min(limit,T.MathUtils.damp(reach,1,9,dt))
   cam.position.lerp(eye,1-reach)
   human.visible=shadow.visible=cam.position.distanceTo(eye)>.64
   if(reach<.999)dirty=true
   if(dirty||a||b||wasMoving||keys.ShiftLeft)projectShadow(ground)
 }
 if(a||b||keys.KeyE||keys.KeyQ||wasMoving)dirty=true;wasMoving=!!(a||b)
 }else{cam.position.set(0,4.2,cam.aspect<.8?201:181);cam.rotation.set(.107,0,0,'YXZ')}
 social?.draw(dt)
 drift(ms*.001)
 for(const {person,lane,mid,shade} of guests){
  const p=ms*.00006+mid*2.76,zz=mid+18*Math.sin(p),dir=Math.cos(p)
  person.human.visible=shade.visible=cam.position.distanceToSquared(person.human.position)<125**2||!person.human.position.x
  person.human.position.set(lane,floorAt(lane,zz),zz);shade.position.set(lane,floorAt(lane,zz)+.005,zz)
  if(person.human.visible)person.animate(0,.57*dir,dt,false)
 }
 if(!play)audio?.update(0,181,4,0,false)
 scene.fog.density=.0027+.0019*T.MathUtils.smoothstep(cam.position.y,9,90)
 yamuna.material.uniforms.time.value=ms*.0008;yamuna.material.uniforms.evening.value=+dusk
 gardenLOD?.(cam.position)
 sky.position.copy(cam.position);water.material.uniforms.t.value=ms*.001
 if(!R){if(dirty||prev!==pitch||ms-lastMirror>280){soft();lastMirror=ms;dirty=false;prev=pitch}return}
 if(dirty&&ms-lastMirror>(innerWidth<800?82:50)&&cam.position.z>35&&cam.position.y>.13){
 lastMirror=ms
 mirror.copy(cam);mirror.position.y=.26-cam.position.y;mirror.rotation.x=-cam.rotation.x;sky.position.copy(mirror.position);water.visible=false;R.clippingPlanes=[plane];R.setRenderTarget(rt);R.render(scene,mirror);R.setRenderTarget(null);R.clippingPlanes=[];water.visible=true;sky.position.copy(cam.position);dirty=false
 }
 R.render(scene,cam);if(cam.position.z<=35)dirty=false
}
$('sun').onclick()
size();$('go').disabled=false;$('go').firstChild.nodeValue='Explore ';requestAnimationFrame(loop)
function soft(){
 const ctx=canvas.getContext('2d'),scale=Math.min(1,(play?950:1400)/Math.max(innerWidth,innerHeight)),w=canvas.width=Math.round(innerWidth*scale),h=canvas.height=Math.round(innerHeight*scale),f=h*.5/Math.tan(cam.fov*pi/360),im=ctx.createImageData(w,h),pixels=new Uint32Array(im.data.buffer),depth=new Float32Array(w*h)
 let globe=maps[dusk?'dusk':'day'].levels[0], tilt=cam.rotation.x,ang=cam.rotation.y,st=Math.sin(tilt),ct=Math.cos(tilt)
 const rows=new Float32Array(w)
 for(let j=0;j<h;j++){
  let ny=(h*.5-j)/f,up=st+ny*ct,front=ct-ny*st
  for(let k=0;k<w;k++){
   let side=(k-w*.5)/f,altitude=Math.abs(up)/Math.sqrt(1+ny*ny+side*side)
   let ix=(2048*(1.26+(Math.atan2(side,front)-ang)/(2*pi)))&2047,iy=clamp(Math.floor(512-1024*Math.asin(altitude)/pi),0,1023)
   let c=globe.data[iy*2048+ix],mix=Math.min(.89,altitude*4.7)
   let rr=(dusk?255:245)*(1-mix)+(dusk?122+.52*(c&255):(c&255))*mix
   let gg=(dusk?173:238)*(1-mix)+(dusk?.74:1)*(c>>8&255)*mix
   let bb=(dusk?82:224)*(1-mix)+(dusk?.6:1)*(c>>16&255)*mix
   if(dusk){
    let t=T.MathUtils.smoothstep(altitude,.07,.57),g=Math.exp(-21*(side*side+(up-.145)**2))*Math.max(0,Math.cos(ang))
    rr=255-176*t;gg=147+40*g-33*t;bb=71+51*g+96*t
   }
   pixels[j*w+k]=0xff000000|(bb<<16)|(gg<<8)|rr
  }
 }
 cam.updateMatrixWorld();scene.updateMatrixWorld()
 const mat=new T.Matrix4(),p=new V(),n=new V(),sun=light.position.clone().normalize(),cache=new Map()
 function tri(a,b,c,col){
 if(a[1]>b[1])[a,b]=[b,a];if(b[1]>c[1])[b,c]=[c,b];if(a[1]>b[1])[a,b]=[b,a]
 let end=Math.min(h,Math.ceil(c[1])),dy=c[1]-a[1]
 for(let j=Math.max(0,Math.ceil(a[1]));j<end;j++){
 let l=j<b[1]?a:b,r=j<b[1]?b:c,t=(j-a[1])/dy,s=(j-l[1])/(r[1]-l[1]),x1=a[0]+t*(c[0]-a[0]),x2=l[0]+s*(r[0]-l[0]),z1=a[2]+t*(c[2]-a[2]),z2=l[2]+s*(r[2]-l[2])
 if(x1>x2){let v=x1;x1=x2;x2=v;v=z1;z1=z2;z2=v}
 let k=Math.max(0,Math.ceil(x1)),stop=Math.min(w,Math.ceil(x2)),dz=(z2-z1)/(x2-x1),d=z1+(k-x1)*dz
 for(let i=j*w+k;k<stop;k++,i++,d+=dz)if(d>depth[i]){depth[i]=d;pixels[i]=col}
 }
 }
 const low=new T.SphereGeometry(1,6,4),tube=new T.CylinderGeometry(1,1,1,10),tiny=new T.SphereGeometry(1,4,3)
 function draw(g,m,color){
 let e=m.elements; p.setFromMatrixPosition(m).applyMatrix4(cam.matrixWorldInverse)
 let sz=Math.max(Math.abs(e[0])+Math.abs(e[2]),e[5],Math.abs(e[8])+Math.abs(e[10])),dist=-p.z
 if(g!==water.geometry&&g!==cyl&&(dist+sz*2<.08||Math.abs(p.x)>dist*w/(2*f)+sz*3||Math.abs(p.y)>dist*h/(2*f)+sz*3||sz*f/dist<.65&&dist>0))return
 if(g===ball&&sz<2)g=sz<.3?tiny:low
 if(g===cyl&&sz<10)g=tube
 mat.multiplyMatrices(cam.matrixWorldInverse,m)
 let points=g.attributes.position,ix=g.index?.array,vs=cache.get(g)
 if(!vs){vs=Array.from({length:points.count},()=>[0,0,0,0]);cache.set(g,vs)}
 for(let i=0;i<points.count;i++){
 p.fromBufferAttribute(points,i).applyMatrix4(mat);let v=vs[i];v[0]=p.x;v[1]=p.y;v[2]=-p.z
 }
 let rgb=color.getHex(),rr=rgb>>16,gg=rgb>>8&255,bb=rgb&255
 for(let i=0;i<(ix?ix.length:vs.length);i+=3){
 let a=vs[ix?ix[i]:i],b=vs[ix?ix[i+1]:i+1],c=vs[ix?ix[i+2]:i+2]
 if(Math.max(a[2],b[2],c[2])<.08)continue
 let ux=b[0]-a[0],uy=b[1]-a[1],uz=a[2]-b[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=a[2]-c[2]
 n.set(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)
 if(n.x*a[0]+n.y*a[1]-n.z*a[2]>0)continue
 n.normalize().applyQuaternion(cam.quaternion)
 let br=.73+.34*Math.max(0,n.dot(sun))+.11*n.y
 let col=0xff000000|(Math.min(255,bb*br*(dusk?.67:1))<<16)|(Math.min(255,gg*br*(dusk?.82:1))<<8)|Math.min(255,rr*br)
 if(g===water.geometry)waterColor=col>>>0;let list=[a,b,c]
 if(Math.min(a[2],b[2],c[2])<.08){
 list=[];for(let [u,v] of [[a,b],[b,c],[c,a]]){
 if(u[2]>=.08)list.push(u)
 if((u[2]>=.08)!=(v[2]>=.08)){let t=(.08-u[2])/(v[2]-u[2]);list.push([u[0]+t*(v[0]-u[0]),u[1]+t*(v[1]-u[1]),.08])}
 }}
 let screen=list.map(v=>[w/2+v[0]*f/v[2],h/2-v[1]*f/v[2],1/v[2]])
 tri(screen[0],screen[1],screen[2],col);if(screen.length===4)tri(screen[0],screen[2],screen[3],col)
 }
 }
 for(let [g,entries] of groups)for(let [m,c] of entries)draw(g,m,c)
 function texture({mesh,w:pw,h:ph,name}){
 let pos=mesh.position,normal=new V(0,0,1).applyQuaternion(mesh.quaternion)
 if(!foliage.has(name)&&normal.dot(cam.position.clone().sub(pos))<=0)return
 let mv=new T.Matrix4().multiplyMatrices(cam.matrixWorldInverse,mesh.matrixWorld)
 let x0=w,x1=0,y0=h,y1=0,behind=0
 for(let j of [-1,1])for(let k of [-1,1]){
 p.set(j*pw/2,k*ph/2,0).applyMatrix4(mv)
 if(p.z>-.08)behind++
 let xx=w/2-p.x*f/p.z,yy=h/2+p.y*f/p.z
 x0=Math.min(x0,xx);x1=Math.max(x1,xx);y0=Math.min(y0,yy);y1=Math.max(y1,yy)
 }
 if(behind===4)return
 if(behind){x0=y0=0;x1=w;y1=h}
 if(x0>=w||x1<=0||y0>=h||y1<=0)return
 let levels=maps[name].levels,level=levels[clamp(Math.floor(Math.log2(levels[0].w/Math.max(1,x1-x0))),0,levels.length-1)]
 let e=mv.invert().elements
 if(Math.abs(e[14])<.01)return
 let lum=(name==='floor'?.98:.81+.25*Math.max(0,normal.dot(sun)))*(name==='jali'?.78:1)
 if(foliage.has(name))lum=name==='cypress'?1.02:1.16;let base=-1/e[14],lx=Math.max(0,Math.floor(x0)),rx=Math.min(w,Math.ceil(x1))
 if(lx>=rx)return
 for(let j=Math.max(0,Math.floor(y0));j<Math.min(h,y1);j++){
 let dy=(h/2-j)/f
 for(let k=lx;k<rx;k++){
 let dx=(k-w/2)/f,idx=j*w+k,d=(e[2]*dx+e[6]*dy-e[10])*base
 if(d<depth[idx]||d<=0||d>12.5)continue
 let u=.5+(e[12]+(e[0]*dx+e[4]*dy-e[8])/d)/pw,v=.5-(e[13]+(e[1]*dx+e[5]*dy-e[9])/d)/ph
 if(u<0||u>=1||v<0||v>=1)continue
 let c=level.data[(v*level.h|0)*level.w+(u*level.w|0)]
 if(c>>>24<75)continue
 depth[idx]=d;pixels[idx]=0xff000000|Math.min(255,(c&255)*lum)|(Math.min(255,(c>>8&255)*lum*(dusk?.82:1))<<8)|(Math.min(255,(c>>16&255)*lum*(dusk?.67:1))<<16)
 }
 }
 }
 const grass=maps.grass.levels[0]
 const cY=Math.cos(ang),sY=Math.sin(ang)
 for(let j=0;j<h;j++){
  let ny=(h*.5-j)/f,down=-st-ny*ct,front=ct-ny*st,d=down/(cam.position.y+.01)
  if(d<=0)continue
  for(let k=0;k<w;k++){
   let idx=j*w+k;if(depth[idx]>d)continue
   const side=(k-w*.5)/f,wx=cam.position.x+(side*cY-front*sY)/d,wz=cam.position.z-(side*sY+front*cY)/d
   if(wz< -64&&wz> -160||d<.0015)continue
   const col=grass.data[((wz*133&1023)<<10)+(wx*133&1023)]
   depth[idx]=d;pixels[idx]=0xff000000|((col&255))|((col>>8&255)*(dusk?.76:1)<<8)|((col>>16&255)*(dusk?.58:1)<<16)
  }
 }
 for(let panel of panels)texture(panel)

 let waterColor=0;draw(water.geometry,water.matrixWorld,new T.Color(0x88a5a3))
 if(!play||Math.abs(cam.rotation.y)<.01&&cam.position.z>66&&Math.abs(cam.position.x)<11&&Math.abs(cam.rotation.x)<.25){
 let horizon=Math.round(h/2+f*Math.tan(cam.rotation.x))
 for(let j=horizon;j<h;j++)for(let k=0;k<w;k++){
 let idx=j*w+k,ref=(2*horizon-j+Math.round(Math.sin(j*1.37+water.material.uniforms.t.value)*1.35))*w+k
 if(waterColor&&pixels[idx]===waterColor&&ref>=0)pixels[idx]=0xff000000|((pixels[ref]>>1)&0x7f7f7f)+((pixels[Math.max(0,ref-w)]>>2)&0x3f3f3f)+(dusk?0x191e23:0x2a2720)
 }
 }
  const silhouette=human.visible?ink.getImageData(0,0,256,256).data:null
 // Reconstruct ground position for contact shadows and aerial perspective.
 for(let j=0;j<h;j++){
   let ny=(h*.5-j)/f,vy=st+ny*ct,vz=ct-ny*st
   for(let k=0;k<w;k++){
    let idx=j*w+k,inv=depth[idx]
    if(!inv)continue
    let distance=1/inv,wy=cam.position.y+vy*distance,shade=1
    if(wy<6.17){
      let side=(k-w*.5)/f,wx=cam.position.x+distance*(side*cY-vz*sY),wz=cam.position.z-distance*(side*sY+vz*cY)
      if(silhouette&&Math.abs(wy-human.position.y)<.12){
       let u=(wx-human.position.x)*51+128,v=(wz-human.position.z)*51+128
       if(u>=0&&u<256&&v>=0&&v<256)shade*=1-shadow.material.opacity*silhouette[4*((v|0)*256+(u|0))+3]/255
      }
      if(wz>60&&wz<225&&wy<.11&&Math.abs(wx)>4.95){
        const a=wx-(wx>0?10.95:-10.95),t=clamp(a,0,dusk?7.9:3.6),b=(wz+t*.59+4)%8-4
        let dist=(a-t)**2+b*b
        shade*=1-.43*clamp(1.47-dist,0,1)
        if(Math.abs(wx)>18)shade*=.89+.1*Math.sin(wx*1.45+Math.sin(wz*.72))*Math.cos(wz)
      }
      if(wy>5.96&&Math.max(Math.abs(wx),Math.abs(wz))<29)shade*=.74
    }
    if(wy>=6&&wy<30&&distance<75){
      let lateral=(k-w*.5)/f,ax=Math.abs(cam.position.x+distance*(lateral*cY-vz*sY)),az=Math.abs(cam.position.z-distance*(lateral*sY+vz*cY))
      if(Math.max(ax,az)<28)shade*=.74+.14*Math.exp(-.32*Math.min(ax,az)**2)
    }
    if(wy<.26&&distance<68){
      const ax=Math.abs(cam.position.x+distance*((k-w*.5)/f*cY-vz*sY)),az=cam.position.z-distance*((k-w*.5)/f*sY+vz*cY)
      if(Math.abs(ax-29)<7&&az>115&&az<140){
        const radial=Math.hypot(ax-29,Math.min(Math.abs(az-120),Math.abs(az-134)))
        shade*=1-clamp(4.8-radial,0,1)*(.24+.08*Math.sin(ax*9+az)*Math.cos(az*6))
      }
    }
    let fog=Math.min(.99,1-Math.exp(-distance*distance*scene.fog.density**2)),col=pixels[idx],m=shade*(1-fog)
    pixels[idx]=0xff000000|((col&255)*m+fog*241)|(((col>>8&255)*m+fog*(dusk?164:228))<<8)|(((col>>16&255)*m+fog*(dusk?123:211))<<16)
   }
 }
 for(let {person} of guests)if(person.human.visible)person.paint(cam,w,h,f,depth,pixels,dusk)
 social?.paint(cam,w,h,f,depth,pixels,dusk)
 if(human.visible)actor.paint(cam,w,h,f,depth,pixels,dusk)
 ctx.putImageData(im,0,0)
 if(cam.position.z>65&&!flying){
  ctx.strokeStyle='#42363bcc';ctx.lineWidth=1.2
  for(let i=0;i<wings.count;i+=2){
   ctx.beginPath()
   for(let j=0;j<2;j++){
    p.fromBufferAttribute(wings,i+j).project(cam)
    if(p.z>1||p.z<0)break
    ctx[j?'lineTo':'moveTo']((p.x+1)*w/2,(1-p.y)*h/2)
   }
   ctx.stroke()
  }
 }
}
