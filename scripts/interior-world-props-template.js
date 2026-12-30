// GRIMBORN | Original authored high-detail interior world prop atlas.
// Source: art/source-raster/interior-world-props-master.png. Alpha RLE,
// on-first-visible decode; no load race, no geometry or gameplay mutations.
const InteriorWorldPropsArt=(()=>{
 const cells=Object.create(null);
 const cache=new Map(),painted=new Map(),PAD=4,TOP=104,FOOT=8,MAX=10;
 const specs={plagueHouse:[2,0,86],villageFence:[2,0,18],bogMonolith:[3,58,0],bogPool:[3,0,0],fortWall:[4,0,43],fortTower:[4,0,16],cathedralPillar:[5,83,4],brokenPew:[5,0,17],abyssColumn:[7,58,0],voidObelisk:[7,58,0]};
 const keys=area=>Object.keys(specs).filter(k=>specs[k][0]===area);
 function ready(area){const expected=keys(area);return expected.length===2&&expected.every(k=>Object.hasOwn(cells,k));}
 function register(area,data){const expected=keys(area);if(expected.length!==2||!data||Object.keys(data).length!==2||expected.some(k=>!Array.isArray(data[k])||data[k].length!==3||!Number.isInteger(data[k][0])||!Number.isInteger(data[k][1])||data[k][0]<1||data[k][1]<1||typeof data[k][2]!=="string"||!data[k][2].length))throw Error("Invalid interior regional props");if(ready(area))throw Error("Duplicate interior regional props");for(const k of expected)cells[k]=data[k];return true;}

 function sprite(k){
  if(cache.has(k))return cache.get(k);
  const a=cells[k];if(!a)return null;
  const [w,h,encoded]=a,cv=document.createElement("canvas");cv.width=w;cv.height=h;
  const g=cv.getContext("2d"),im=g.createImageData(w,h),raw=atob(encoded); let i=0,px=0;
  while(i<raw.length){const count=raw.charCodeAt(i++)|(raw.charCodeAt(i++)<<8),n=(count&32767)*4;if(count&32768){px+=n;continue;}for(let j=0;j<n;j++)im.data[px++]=raw.charCodeAt(i++);}
  if(px!==im.data.length)throw Error("Invalid interior prop raster");
  g.putImageData(im,0,0);cache.set(k,cv);return cv;
 }
 function draw(ctx,o,x,y,w,h){
  const k=o.kind,s=specs[k];if(!s||s[0]!==o.map||!o.solid)return false;
  // Water coverage is the complete projected collision rectangle: no
  // overdraw, offset, translucent corners or apparent dry route.
  if(k==="bogPool"){
   const src=sprite(k);if(!src)return false;
   ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
   ctx.drawImage(src,x,y,w,h);ctx.restore();return true;
  }
  const sw=Math.max(1,Math.round(o.w)),sh=Math.max(1,Math.round(o.h*.72)),key=k+":"+sw+":"+sh;
  let cv=painted.get(key);
  if(cv){painted.delete(key);painted.set(key,cv);}
  else{
   const src=sprite(k);if(!src)return false;
   cv=document.createElement("canvas");cv.width=(sw+PAD*2)*2;cv.height=(sh+TOP+FOOT)*2;
   const g=cv.getContext("2d");g.scale(2,2);g.translate(PAD,TOP);
   const base=sh,dh=k==="fortTower"?86:k==="fortWall"?sh+43:k==="brokenPew"?sh+17:k==="plagueHouse"?sh+86:k==="villageFence"?sh+18:s[1]+s[2];
   // All actual solid landing boundaries remain visually indicated:
   // base fills the original width, upper silhouette remains overhead.
   // Preserve the original footprint (a shadow never creates collision).
   g.fillStyle="#15171a8c";g.beginPath();g.ellipse(sw*.5,base-2,sw*.50,Math.min(sh*.42,9),0,0,Math.PI*2);g.fill();
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";
   g.drawImage(src,0,base-dh,sw,dh);
   painted.set(key,cv);while(painted.size>MAX)painted.delete(painted.keys().next().value);
  }
  ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
  ctx.drawImage(cv,x-PAD,y-TOP,w+PAD*2,h+TOP+FOOT);ctx.restore();return true;
 }
 return Object.freeze({draw,sprite,ready,register,sourceSize:k=>cells[k]?.slice(0,2)||null,cacheSize:()=>cache.size,paintedCount:()=>painted.size,clearCache:()=>painted.clear()});
})();
