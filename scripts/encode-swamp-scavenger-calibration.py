"""Lossless original swamp scavenger 4x4 atlas, 16 independent poses.
Rows are directions and columns are idle / opposite steps / gathering.
Output native 128px, exact existing LateSpeciesArt pose index order."""
from PIL import Image
from scipy import ndimage as ndi
from pathlib import Path
import numpy as np, base64, json, struct, hashlib, zlib
root=Path(__file__).parent.parent
N=128
src=root/'art/source-raster/swamp46-native128-original.png'
a=np.array(Image.open(src).convert('RGBA'));labels,n=ndi.label(a[:,:,3]>96);rows=ndi.find_objects(labels);sizes=np.bincount(labels.flatten());ids=sorted(range(1,n+1),key=lambda j:sizes[j],reverse=True)[:16];assert len(ids)==16 and min(sizes[i] for i in ids)>1000
parts=[]
for i in ids:
 ys,xs=rows[i-1];assert xs.start>1 and ys.start>1 and xs.stop<a.shape[1]-1 and ys.stop<a.shape[0]-1
 y0=max(0,ys.start-4);y1=min(a.shape[0],ys.stop+4);x0=max(0,xs.start-4);x1=min(a.shape[1],xs.stop+4)
 b=a[y0:y1,x0:x1].copy();core=labels[y0:y1,x0:x1]==i;mask=ndi.binary_dilation(core,iterations=3);solid=ndi.binary_erosion(ndi.binary_fill_holes(core),iterations=2)
 b[:,:,3]=np.where(mask&(b[:,:,3]>=17),b[:,:,3],0);b[:,:,3]=np.where(solid,255,b[:,:,3]);b[b[:,:,3]==0]=0
 im=Image.fromarray(b,'RGBA');bbox=im.getchannel('A').getbbox();parts.append(((ys.start+ys.stop)/2,(xs.start+xs.stop)/2,im.crop(bbox)))
parts.sort(key=lambda t:t[0]);ordered=[q[2] for i in range(4) for q in sorted(parts[i*4:i*4+4],key=lambda t:t[1])]
# Use independently authored opposite rear foot to correct the source
# sheet's two same-foot rear strides. Only resize source uniformly.
rear=np.array(Image.open(root/'art/source-raster/swamp46-native128-rear-opposite-original.png').convert('RGBA'));labels,n=ndi.label(rear[:,:,3]>96);sz=np.bincount(labels.flatten());sz[0]=0;core=labels==int(sz.argmax());mask=ndi.binary_dilation(core,iterations=3);solid=ndi.binary_erosion(ndi.binary_fill_holes(core),iterations=2)
rear[:,:,3]=np.where(mask&(rear[:,:,3]>=17),rear[:,:,3],0);rear[:,:,3]=np.where(solid,255,rear[:,:,3]);rear[rear[:,:,3]==0]=0
im=Image.fromarray(rear,'RGBA');im=im.crop(im.getchannel('A').getbbox());height=ordered[10].height
ordered[10]=im.resize((round(im.width*height/im.height),height),Image.Resampling.LANCZOS)
scale=min(112/max(z.height for z in ordered),116/max(z.width for z in ordered));atlas=Image.new('RGBA',(4*N,4*N));cells=[];meta=[]
for f in range(4):
 for d in range(4):
  z=ordered[d*4+f];w,h=round(z.width*scale),round(z.height*scale);assert w>24 and h>24
  z=z.resize((w,h),Image.Resampling.LANCZOS);cell=Image.new('RGBA',(N,N));cell.paste(z,((N-w)//2,N-6-h))
  arr=np.array(cell);arr[arr[:,:,3]<=3]=0;cell=Image.fromarray(arr,'RGBA');atlas.paste(cell,(d*N,f*N));p=arr.reshape(-1,4);b=bytearray();i=0
  while i<len(p):
   if p[i,3]==0:i+=1;continue
   j=i+1
   while j<len(p) and p[j,3]:j+=1
   b.extend(struct.pack('<HH',i,j-i));b.extend(p[i:j].tobytes());i=j
  digest=hashlib.sha256(arr.tobytes()).hexdigest();cells.append([digest,base64.b64encode(zlib.compress(b,9)).decode()]);meta.append({'direction':d,'slot':f,'bbox':cell.getchannel('A').getbbox(),'sha256':digest})
assert len(set(q[0] for q in cells))==16
atlas.save(root/'art/source-raster/swamp46-native128-v2-atlas.png')
(root/'art/source-raster/swamp46-native128-v2-manifest.json').write_text(json.dumps(meta,indent=2))
js='''// Original calibrated marsh scavenger: lossless native 128 RGBA spans.
const SwampScavengerArt=(()=>{
 const N=128,packed=__DATA__,cache=new Map();
 function sprite(dir=0,slot=0){dir=((dir%4)+4)%4;slot=Math.max(0,Math.min(3,slot|0));const id=slot*4+dir;if(cache.has(id))return cache.get(id);const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),im=g.createImageData(N,N);if(!window.fflate?.unzlibSync)throw Error('Marsh scavenger lossless decoder unavailable');const bytes=Uint8Array.from(atob(packed[id][1]),ch=>ch.charCodeAt(0)),src=window.fflate.unzlibSync(bytes);let k=0;
 while(k<src.length){const first=src[k]+(src[k+1]<<8),n=src[k+2]+(src[k+3]<<8);k+=4;const end=k+n*4;if(!n||end>src.length||first+n>N*N)throw Error('Marsh scavenger alpha damaged');im.data.set(src.subarray(k,end),first*4);k=end;}
 g.putImageData(im,0,0);cache.set(id,cv);return cv;}
 return Object.freeze({N,sprite,cacheSize:()=>cache.size,sourceDigest:id=>packed[id]?.[0]});
})();\n'''.replace('__DATA__',json.dumps(cells,separators=(',',':')))
(root/'src/swamp-scavenger-art.js').write_text(js)
print('PASS 16 native128 original scavenger poses')
