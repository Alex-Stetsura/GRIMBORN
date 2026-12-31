// GRIMBORN | Architecture based only on the established first two maps.
// Original broad-shape cartoon native RGBA props, compressed spans; decode
// only on first visible draw. No collision, physics or story mutations.
const InteriorWorldPropsArt=(()=>{
 const cells=Object.create(null),cache=new Map(),painted=new Map(),PAD=4,TOP=104,FOOT=8,MAX=16;
 // [map, extra height above projected solid footprint].
 const specs={plagueHouse:[2,64],villageFence:[2,12],villageWell:[2,13],bogMonolith:[3,22],fortWall:[4,28],fortTower:[4,42],cathedralWall:[5,28],cathedralPillar:[5,45],brokenPew:[5,12],cryptWall:[6,27],sarcophagus:[6,13],burialObelisk:[6,44],abyssColumn:[7,23],voidObelisk:[7,45]};
 const keys=area=>Object.keys(specs).filter(k=>specs[k][0]===area);
 function ready(area){const expected=keys(area);return expected.length>0&&expected.every(k=>Object.hasOwn(cells,k));}
 function register(area,data){const expected=keys(area);if(!expected.length||!data||Object.keys(data).length!==expected.length||expected.some(k=>!Array.isArray(data[k])||data[k].length!==3||!Number.isInteger(data[k][0])||!Number.isInteger(data[k][1])||data[k][0]<1||data[k][1]<1||typeof data[k][2]!=="string"||!data[k][2].length))throw Error("Invalid stylized regional props");if(expected.some(k=>Object.hasOwn(cells,k)))throw Error("Duplicate stylized regional props");for(const k of expected)cells[k]=Object.freeze(data[k]);return true;}
 function sprite(k){
  if(cache.has(k))return cache.get(k);const a=cells[k];if(!a)return null;
  const [w,h,encoded]=a,cv=document.createElement("canvas");cv.width=w;cv.height=h;const g=cv.getContext("2d"),im=g.createImageData(w,h),raw=window.fflate?.unzlibSync(Uint8Array.from(atob(encoded),ch=>ch.charCodeAt(0)));if(!raw)throw Error('Stylized prop decoder unavailable');
  const view=new DataView(raw.buffer,raw.byteOffset,raw.byteLength);let i=0;while(i<raw.length){if(i+8>raw.length)throw Error('Invalid stylized prop span');const first=view.getUint32(i,true),n=view.getUint32(i+4,true);i+=8;const end=i+n*4;if(!n||end>raw.length||first+n>w*h)throw Error('Invalid stylized prop raster');im.data.set(raw.subarray(i,end),first*4);i=end;}
  g.putImageData(im,0,0);cache.set(k,cv);return cv;
 }
 function draw(ctx,o,x,y,w,h,decorative=false){
  const k=o.kind,s=specs[k];if(!s||s[0]!==o.map||!o.solid&&!decorative)return false;
  const sw=Math.max(1,Math.round(o.w)),sh=Math.max(1,Math.round(o.h*.72)),q=window.gameSettings?.graphics,density=q==='low'?1:2,key=k+":"+sw+":"+sh+":"+density;let cv=painted.get(key);
  if(cv){painted.delete(key);painted.set(key,cv);}else{
   const src=sprite(k);if(!src)return false;cv=document.createElement("canvas");cv.width=(sw+PAD*2)*density;cv.height=(sh+TOP+FOOT)*density;const g=cv.getContext("2d");g.scale(density,density);g.translate(PAD,TOP);
   const base=sh,dh=sh+s[1];g.fillStyle="#15171a8c";g.beginPath();g.ellipse(sw*.5,base-2,sw*.50,Math.min(sh*.42,9),0,0,Math.PI*2);g.fill();g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";
   // Same projected solid base width and height: no deceptive playable gap.
   g.drawImage(src,0,base-dh,sw,dh);painted.set(key,cv);while(painted.size>MAX)painted.delete(painted.keys().next().value);
  }
  ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";ctx.drawImage(cv,x-PAD,y-TOP,w+PAD*2,h+TOP+FOOT);ctx.restore();return true;
 }
 return Object.freeze({draw,sprite,ready,register,sourceSize:k=>cells[k]?.slice(0,2)||null,cacheSize:()=>cache.size,paintedCount:()=>painted.size,clearCache:()=>painted.clear()});
})();
