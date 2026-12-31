"""GRIMBORN original 16-cell late-Abyss poses; preserve display anchor."""
from pathlib import Path
from PIL import Image
from scipy import ndimage as ndi
import numpy as np, base64, json, struct, hashlib, zlib
root=Path(__file__).resolve().parents[1];src=root/'art/source-raster';N=192;packed={}
for id in (53,54):
 source=src/f'late{id}-toon-native192-original.png';a=np.array(Image.open(source).convert('RGBA'));labels,n=ndi.label(a[:,:,3]>64);boxes=ndi.find_objects(labels);sizes=np.bincount(labels.flatten());ids=sorted(range(1,n+1),key=lambda j:sizes[j],reverse=True)[:16];assert len(ids)==16 and min(sizes[i] for i in ids)>2000 and max([sizes[j] for j in range(1,n+1) if j not in ids] or [0])<min(sizes[i] for i in ids)*.2
 def center(i,axis):
  b=boxes[i-1][axis];return (b.start+b.stop)/2
 ids.sort(key=lambda i:center(i,0));order=[]
 for r in range(4):order+=sorted(ids[r*4:(r+1)*4],key=lambda i:center(i,1))
 poses=[]
 for j in order:
  y,x=boxes[j-1];y0=max(0,y.start-3);y1=min(a.shape[0],y.stop+3);x0=max(0,x.start-3);x1=min(a.shape[1],x.stop+3)
  rgba=a[y0:y1,x0:x1,:].copy();local=labels[y0:y1,x0:x1];mask=ndi.binary_dilation(local==j,iterations=2);rgba[:,:,3]=np.where(mask&(rgba[:,:,3]>=8),rgba[:,:,3],0);rgba[rgba[:,:,3]==0]=0
  solid=(rgba[:,:,3]>=245)&ndi.binary_erosion(rgba[:,:,3]>=64,iterations=2);rgba[:,:,3][solid]=255;im=Image.fromarray(rgba,'RGBA');im=im.crop(im.getchannel('A').point(lambda k:255 if k>16 else 0).getbbox());poses.append(im)
 scale=min(1.,174/max(max(z.size) for z in poses));atlas=Image.new('RGBA',(4*N,4*N));meta=[];cells=[]
 for slot in range(4):
  for d in range(4):
   im=poses[d*4+slot];im=im.resize((round(im.width*scale),round(im.height*scale)),Image.Resampling.LANCZOS);cv=Image.new('RGBA',(N,N));cv.paste(im,((N-im.width)//2,N-9-im.height));a=np.array(cv);a[a[:,:,3]==0]=0;cv=Image.fromarray(a,'RGBA');atlas.paste(cv,(d*N,slot*N));flat=a.reshape(-1,4);j=0;raw=bytearray()
   while j<len(flat):
    while j<len(flat) and flat[j,3]==0:j+=1
    k=j
    while j<len(flat) and flat[j,3]!=0:j+=1
    if j>k:raw+=struct.pack('<HH',k,j-k)+flat[k:j].tobytes()
   cells.append(base64.b64encode(zlib.compress(raw,9)).decode());meta.append({'direction':d,'slot':slot,'scale':scale,'bbox':cv.getchannel('A').point(lambda k:255 if k>16 else 0).getbbox(),'rgbaSHA256':hashlib.sha256(a.tobytes()).hexdigest(),'rawSHA256':hashlib.sha256(raw).hexdigest(),'sourceSHA256':hashlib.sha256(source.read_bytes()).hexdigest()})
 assert len(set(m['rgbaSHA256'] for m in meta))==16
 atlas.save(src/f'late{id}-toon-native192-atlas.png');(src/f'late{id}-toon-native192-manifest.json').write_text(json.dumps(meta,indent=2)+'\n');packed[id]=cells
js='''// GRIMBORN | Original 192px late Abyss bodies, 4 distinct directions × 4 action slots.
const AbyssLateHD=(()=>{
 const N=192,packed=__DATA__,cache=new Map();
 function sprite(id,dir,slot){
  const key=id+":"+dir+":"+slot;if(cache.has(key))return cache.get(key);
  const bytes=window.fflate?.unzlibSync(Uint8Array.from(atob(packed[id][slot*4+dir]),ch=>ch.charCodeAt(0)));if(!bytes)throw Error('Abyss late HD decode unavailable');
  const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),im=g.createImageData(N,N);let k=0;
  while(k<bytes.length){const first=bytes[k]+(bytes[k+1]<<8),len=bytes[k+2]+(bytes[k+3]<<8);k+=4;const end=k+len*4;if(!len||end>bytes.length||first+len>N*N)throw Error('Abyss late HD damaged');im.data.set(bytes.subarray(k,end),first*4);k=end;}
  g.putImageData(im,0,0);cache.set(key,cv);return cv;
 }
 return Object.freeze({N,sprite,cacheSize:()=>cache.size});
})();
'''.replace('__DATA__',json.dumps(packed,separators=(',',':')))
(root/'src/abyss-late-hd.js').write_text(js)
print('PASS 32 independently authored native192 frames with fixed anchored projection')
