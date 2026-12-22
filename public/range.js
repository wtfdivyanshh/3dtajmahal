export function voiceLevel(a,b){
 const d=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
 return Math.max(0,Math.min(1,(12-d)/8))
}
