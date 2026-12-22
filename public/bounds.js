// All movement samples use the same envelope as the shoulder camera.
export function floorAt(x,z){
 const a=Math.abs(x),b=Math.abs(z)
 if(Math.hypot(a,b)<13)return 6.11
 if(a<=50&&b<=50)return 6.03
 if(a<=8.5&&z>50&&z<63)return 6-.23*Math.floor((z-50)*2)
 if(a<61&&b<58)return 1
 if(a<8&&z<=-58&&z> -60.5)return .8-.2*Math.floor((-58-z)*2)
 if(Math.abs(a-17)<3&&z>=58&&z<60.5)return .8-.18*Math.floor((z-58)*2)
 if(Math.abs(a-29)<3&&Math.abs(z-120)<3)return .23
 if(z>58&&z<226)return a>=5&&a<7.73?.098:a>14.4&&a<20.9?.084:0
 return 0
}
export function solid(x,y,z,r=.18){
 const a=Math.abs(x),b=Math.abs(z),u=Math.min(a,b),v=Math.max(a,b),d=Math.hypot(a,b)
 if(y<floorAt(x,z)+r)return true
 if(a<50+r&&b<50+r&&y<6+r||a<61+r&&b<58+r&&y<1+r)return true
 if(v<31+r&&y<35.2+r){
   if(v<28.25+r&&a+b<47+1.5*r){
    if(y>29.8-r||d>11.52-r&&(u>4.68-r||y>17-r))return true
    if(v>25.8-r&&(u>2.94-r||y>9.55+3.7*Math.sqrt(Math.max(0,1-((u+r)/3)**2))-r))return true
    if(d>11-r&&v<13.2+r&&(u>1.68-r||y>16-r))return true
   }
   if(v>27-r&&v<30.5+r&&(u<19.5+r&&(u>6.95-r||y>19-r)&&y<35+r))return true
   if(v<30.3+r&&a+b>45-r*2&&a+b<48+r*2&&u>18-r&&y<32.5+r)return true
   if(a<3.8+r&&b<3+r&&y<7.65+r)return true
   if(y>30-r&&d<30+r&&y<32.3+r)return true
 }
 if(y>31-r&&d<16.3+r&&y<67+r||y>31-r&&Math.hypot(a-17,b-17)<5+r&&y<45+r)return true
 if(y<51+r&&Math.hypot(a-46,b-42)<2.85+r)return true
 if(a>99-r&&a<121+r&&b<35+r&&y<18.2+r||Math.hypot(a-111,b-Math.round(b/19)*19)<8+r&&b<27&&y<34&&y>18)return true
 if(Math.abs(z-226)<4+r&&a<36+r&&(a>7.15-r&&y<16.2+r||a<10+r&&y<24+r&&y>11-r))return true
 return false
}
export function allowed(x,z){
 let a=Math.abs(x)
 return a<130&&z>-63&&z<235&&!(a<5.12&&z>63&&z<220)&&!(Math.abs(a-20)<.64&&[75,101,128,155,182,209].some(k=>Math.abs(k-z)<1.65))&&!(Math.abs(a-10.95)<1&&z>65&&z<223&&Math.abs((z-64)%8-4)<1)&&!solid(x,floorAt(x,z)+1,z,.36)
}
export function move(x,y,z,X,Y,Z,fly){
 const n=Math.max(1,Math.ceil(Math.hypot(X-x,Z-z,Y-y)/.12)),dx=(X-x)/n,dz=(Z-z)/n,dy=(Y-y)/n
 const ok=(a,b)=>fly?!solid(a,y,b):allowed(a,b)&&Math.abs(floorAt(a,b)-floorAt(x,z))<.35
 for(let i=0;i<n;i++){
  if(ok(x+dx,z))x+=dx
  if(ok(x,z+dz))z+=dz
  if(fly&&!solid(x,y+dy,z))y+=dy
 }
 return [x,fly?y:floorAt(x,z)+1.65,z]
}
export function retract(from,to){
 const n=Math.ceil(from.distanceTo(to)/.085)
 for(let i=1;i<=n;i++){
  let k=i/n
  if(solid(from.x+(to.x-from.x)*k,from.y+(to.y-from.y)*k,from.z+(to.z-from.z)*k,.2))return (i-1)/n
 }
 return 1
}
