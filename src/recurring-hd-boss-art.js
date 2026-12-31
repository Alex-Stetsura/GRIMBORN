// GRIMBORN | Independently authored native192 bodies for the siege marksman, choir gargoyle, bone chariot and abyss eye.
// Visual-only. Three lazily registered phase parts per region, no state writes, bounded shared LRU.
const RecurringMarksmanGargoyleHD=(()=>{
 'use strict';
 const N=192,CAP=48,registry=new Map(),cache=new Map();
 const valid=id=>id===26||id===30||id===33||id===34||id===37||id===38||id===340||id===370;
 function register(id,phase,data){
  if(!valid(id)||!Number.isInteger(phase)||phase<1||phase>3||!Array.isArray(data)||data.length!==32||!data.every(s=>typeof s==='string'&&s.length>16))throw Error('Recurring HD art pack invalid');
  const key=id+':'+phase;if(registry.has(key))throw Error('Recurring HD art duplicate phase');registry.set(key,Object.freeze(data));return true;
 }
 const phaseReady=(id,p)=>registry.has(Number(id)+':'+p),ready=id=>[1,2,3].every(p=>phaseReady(id,p));
 function sprite(id,phase,dir,frame,action){
  id=Number(id);const pack=registry.get(id+':'+phase);if(!pack)return null;
  const n=dir*8+(action===0?frame:action===1?6:7),tag=id+':'+phase+':'+n;
  if(cache.has(tag)){const cv=cache.get(tag);cache.delete(tag);cache.set(tag,cv);return cv;}
  const bytes=window.fflate?.unzlibSync(Uint8Array.from(atob(pack[n]),ch=>ch.charCodeAt(0)));if(!bytes)throw Error('Recurring HD decoder unavailable');
  const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),im=g.createImageData(N,N);let k=0;
  while(k<bytes.length){const first=bytes[k]+(bytes[k+1]<<8),len=bytes[k+2]+(bytes[k+3]<<8);k+=4;const end=k+len*4;if(!len||end>bytes.length||first+len>N*N)throw Error('Recurring HD atlas damaged');im.data.set(bytes.subarray(k,end),first*4);k=end;}
  g.putImageData(im,0,0);cache.set(tag,cv);while(cache.size>CAP)cache.delete(cache.keys().next().value);return cv;
 }
 return Object.freeze({register,phaseReady,ready,sprite,N,CAP,cacheSize:()=>cache.size});
})();
