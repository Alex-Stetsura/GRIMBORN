"""Native112 lossless authored 3 phase × 4 actual directions × 8 pose Hungry Corpse boss.
Only technically crop isolated alpha components, normalize real foot plane, no synthetic art or mirrored poses.
Keep source atlas separate from the shared legacy 11/22 texture, preserving Swamp Trapper exactly.
"""
from pathlib import Path
import json, hashlib, base64, struct, zlib
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
root=Path(__file__).resolve().parents[1]
src=root/'art/source-raster'
N=112
def components(path):
 raw=np.array(Image.open(path).convert('RGBA'));labels,n=ndi.label(raw[:,:,3]>64);boxes=ndi.find_objects(labels);sizes=np.bincount(labels.flatten())
 ids=sorted(range(1,n+1),key=lambda j:sizes[j],reverse=True)[:32]
 assert len(ids)==32 and min(sizes[i] for i in ids)>1000
 remain=[sizes[j] for j in range(1,n+1) if j not in ids];assert max(remain or [0])<min(sizes[i] for i in ids)*.2
 def center(i,axis):b=boxes[i-1][axis];return (b.start+b.stop)/2
 ids.sort(key=lambda i:center(i,0));order=[]
 for r in range(4):order+=sorted(ids[r*8:(r+1)*8],key=lambda i:center(i,1))
 out=[]
 for i in order:
  y,x=boxes[i-1];y0=max(0,y.start-4);y1=min(raw.shape[0],y.stop+4);x0=max(0,x.start-4);x1=min(raw.shape[1],x.stop+4)
  rgba=raw[y0:y1,x0:x1,:].copy();local=labels[y0:y1,x0:x1];mask=ndi.binary_dilation(local==i,iterations=3)
  rgba[:,:,3]=np.where(mask&(rgba[:,:,3]>=8),rgba[:,:,3],0);rgba[rgba[:,:,3]==0]=0
  im=Image.fromarray(rgba,'RGBA');b=im.getchannel('A').getbbox();out.append(im.crop(b))
 return out

frames=[];meta=[];atlas=Image.new('RGBA',(8*N,12*N))
for phase in range(1,4):
 order=components(src/f'hungry-corpse-phase{phase}-unified-original.png')
 # Same canvas, anatomical contact and actual body scale for all 32 poses.
 # Allow natural slight height differences; the boss never gains collision or world size.
 scale=min(96/max(z.height for z in order),104/max(z.width for z in order))
 for i,z in enumerate(order):
  z=z.resize((round(z.width*scale),round(z.height*scale)),Image.Resampling.LANCZOS)
  arr=np.array(z);a=arr[:,:,3];yy,xx=np.where(a>16);foot=yy.max();low=xx[yy>=foot-8];anchor=(low.min()+low.max())/2
  x=max(1,min(N-z.width-1,round(56-anchor)));y=104-foot
  assert y>0 and y+z.height<=N
  cv=Image.new('RGBA',(N,N));cv.paste(z,(x,y));arr=np.array(cv);arr[arr[:,:,3]==0]=0;cv=Image.fromarray(arr,'RGBA');alpha=cv.getchannel('A').point(lambda k:255 if k>16 else 0);bbox=alpha.getbbox()
  assert bbox[0]>0 and bbox[2]<N and bbox[1]>0 and 104<=bbox[3]<=106,(phase,i,bbox)
  digest=hashlib.sha256(arr.tobytes()).hexdigest();atlas.paste(cv,((i%8)*N,((phase-1)*4+i//8)*N));raw=bytearray();flat=arr.reshape(-1,4);j=0
  while j<len(flat):
   while j<len(flat) and flat[j,3]==0:j+=1
   k=j
   while j<len(flat) and flat[j,3]!=0:j+=1
   if j>k:raw+=struct.pack('<HH',k,j-k)+flat[k:j].tobytes()
  frames.append(base64.b64encode(zlib.compress(raw,9)).decode())
  meta.append({'phase':phase,'direction':i//8,'slot':i%8,'bbox':bbox,'nativeRgbaSHA256':digest,'rawSpanSHA256':hashlib.sha256(raw).hexdigest()})
assert len(set(x['nativeRgbaSHA256'] for x in meta))==96
atlas.save(src/'hungry-corpse-unified-native112-atlas.png')
(src/'hungry-corpse-unified-native112-manifest.json').write_text(json.dumps(meta,indent=2)+'\n')
code="""// GRIMBORN | Hungry Corpse recurring boss. Original 96 native112 authored alpha poses.
// Visual-only; same 96-world renderer scale and 3×4×8 slot contract.
// Lossless zlib spans decoded only on demand; bounded LRU. Shared legacy Trapper art stays untouched.
const HungryCorpseArt=(()=>{
 const N=112,packed=__PACKED__,cache=new Map(),CAP=48;
 function sprite(phase,dir,frame,action){
  const id=((phase-1)*4+dir)*8+(action===0?frame:action===1?6:7);
  if(cache.has(id)){const cv=cache.get(id);cache.delete(id);cache.set(id,cv);return cv;}
  const bytes=window.fflate?.unzlibSync(Uint8Array.from(atob(packed[id]),ch=>ch.charCodeAt(0)));
  if(!bytes)throw Error('Hungry Corpse art decoder unavailable');
  const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),im=g.createImageData(N,N);let k=0;
  while(k<bytes.length){const first=bytes[k]+(bytes[k+1]<<8),n=bytes[k+2]+(bytes[k+3]<<8);k+=4;const end=k+n*4;if(!n||end>bytes.length||first+n>N*N)throw Error('Hungry Corpse native atlas damaged');im.data.set(bytes.subarray(k,end),first*4);k=end;}
  g.putImageData(im,0,0);cache.set(id,cv);while(cache.size>CAP)cache.delete(cache.keys().next().value);return cv;
 }
 return Object.freeze({N,sprite,cacheSize:()=>cache.size,CAP});
})();
""".replace('__PACKED__',json.dumps(frames,separators=(',',':')))
(root/'src'/'hungry-corpse-art.js').write_text(code)
print('PASS 96 independent native112 lossless authored cells; 4 directions × 3 phases × 8 poses, exact foot plane.')
