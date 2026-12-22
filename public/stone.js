import * as T from './three.js'
// The CPU fallback samples its own mip chain. Avoid duplicating it on phones with WebGL.
export async function surfaces(cpu){
 const maps={}
 await Promise.all('day dusk face portal inner archRim bay base jali gallery stonework floor path mosaic grass plinth jacaranda sapling cypress border'.split(' ').map(async name=>{
   const img=new Image()
   img.src='./'+name+(['day','dusk'].includes(name)?'.jpg':'.webp')
   await img.decode()
   const tex=new T.Texture(img);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;tex.needsUpdate=true
   const levels=[]
   if(cpu){
    const c=document.createElement('canvas')
    for(let w=img.width,h=img.height;w>=32&&h>=32;w>>=1,h>>=1){
     c.width=w;c.height=h;let d=c.getContext('2d');d.drawImage(img,0,0,w,h)
     levels.push({w,h,data:new Uint32Array(d.getImageData(0,0,w,h).data.buffer)})
    }
   }
   maps[name]={tex,levels}
 }))
 return maps
}
