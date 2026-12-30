// Story-only authored neutral body atlas. 20 independent front/right poses,
// lossless sparse RGBA data, feet normalized to the existing story contact
// anchor. Combat motion and player state are intentionally untouched.
const StoryHeroNeutral=(()=>{
 "use strict";
 const SIZE=320,cache=new Map();
 function sprite(id,dir=1){
  if(!Number.isInteger(id)||id<0||id>=10||!(dir===0||dir===1))return null;
  const key=id*2+dir;if(cache.has(key))return cache.get(key);
  const frame=window.HeroMotion?.neutralFrames(id)?.[dir];if(typeof frame!=="string")return null;
  const cv=document.createElement("canvas");cv.width=cv.height=SIZE;
  const g=cv.getContext("2d");if(!g?.createImageData||!g?.putImageData||typeof atob!=="function")return null;
  const b=atob(frame),im=g.createImageData(SIZE,SIZE);
  let i=0;
  while(i<b.length){
   if(i+6>b.length)throw Error("Invalid neutral story span");
   const off=b.charCodeAt(i)+256*b.charCodeAt(i+1)+65536*b.charCodeAt(i+2)+16777216*b.charCodeAt(i+3),len=b.charCodeAt(i+4)+256*b.charCodeAt(i+5);i+=6;
   if(!len||off+len>SIZE*SIZE||i+len*4>b.length)throw Error("Invalid neutral story raster");
   for(let j=0;j<len*4;j++)im.data[off*4+j]=b.charCodeAt(i++);
  }
  g.putImageData(im,0,0);cache.set(key,cv);return cv;
 }
 return Object.freeze({sprite,SIZE,cacheSize:()=>cache.size});
})();
