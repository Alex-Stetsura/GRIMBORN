"""Normalize 32 new 192px body poses + one independent 128px articulated weight.
Only uniform downscale, grounded anchor and transparent-edge cleanup."""
from PIL import Image
from scipy import ndimage as ndi
from pathlib import Path
import numpy as np, base64, json, struct, hashlib, zlib
root=Path(__file__).resolve().parents[1];art=root/'art/source-raster';records={};data={}
for tag,cols,rows,N,feet,limit in [('brazier',8,4,192,9,175),('weight',1,1,128,0,112)]:
 src=art/f'fort56-{tag}-original.png';raw=np.array(Image.open(src).convert('RGBA'));labels,n=ndi.label(raw[:,:,3]>96);boxes=ndi.find_objects(labels);sizes=np.bincount(labels.flatten());ids=sorted(range(1,n+1),key=lambda j:sizes[j],reverse=True)[:rows*cols];assert len(ids)==rows*cols
 assert max([sizes[j] for j in range(1,n+1) if j not in ids] or [0])<min(sizes[j] for j in ids)*.05
 def center(j,k):b=boxes[j-1][k];return (b.start+b.stop)/2
 ids.sort(key=lambda j:center(j,0));order=[]
 for d in range(rows):order+=sorted(ids[d*cols:(d+1)*cols],key=lambda j:center(j,1))
 parts=[]
 for j in order:
  ys,xs=boxes[j-1];assert xs.start>1 and ys.start>1 and xs.stop<raw.shape[1]-1 and ys.stop<raw.shape[0]-1
  y0,y1=max(0,ys.start-4),min(raw.shape[0],ys.stop+4);x0,x1=max(0,xs.start-4),min(raw.shape[1],xs.stop+4)
  b=raw[y0:y1,x0:x1,:].copy();core=labels[y0:y1,x0:x1]==j;mask=ndi.binary_dilation(core,iterations=3);solid=ndi.binary_erosion(ndi.binary_fill_holes(core),iterations=2)
  b[:,:,3]=np.where(mask&(b[:,:,3]>=12),b[:,:,3],0);b[:,:,3]=np.where(solid&(b[:,:,3]>=224),255,b[:,:,3]);b[b[:,:,3]==0]=0
  im=Image.fromarray(b,'RGBA');parts.append(im.crop(im.getchannel('A').getbbox()))
 k=min(1.,limit/max(i.width for i in parts),limit/max(i.height for i in parts));atlas=Image.new('RGBA',(cols*N,rows*N));meta=[];packed=[]
 for i,im in enumerate(parts):
  d,f=divmod(i,cols);w,h=round(im.width*k),round(im.height*k);im=im.resize((w,h),Image.Resampling.LANCZOS);cell=Image.new('RGBA',(N,N));y=N-feet-h if feet else (N-h)//2;cell.paste(im,((N-w)//2,y));a=np.array(cell);a[a[:,:,3]<4]=0;cell=Image.fromarray(a,'RGBA');atlas.paste(cell,(f*N,d*N));flat=a.reshape(-1,4);b=bytearray();j=0
  while j<len(flat):
   while j<len(flat) and flat[j,3]==0:j+=1
   z=j
   while j<len(flat) and flat[j,3]!=0:j+=1
   if j>z:b.extend(struct.pack('<HH',z,j-z));b.extend(flat[z:j].tobytes())
  digest=hashlib.sha256(a.tobytes()).hexdigest();bbox=cell.getchannel('A').getbbox();assert bbox[0]>0 and bbox[1]>0 and bbox[2]<N and bbox[3]<N
  meta.append(dict(direction=d,slot=f,bbox=bbox,scale=k,sha256=digest));packed.append(base64.b64encode(zlib.compress(b,9)).decode())
 assert len(set(m['sha256'] for m in meta))==rows*cols
 atlas.save(art/f'fort56-{tag}-native{N}-atlas.png');records[tag]={'sourceSHA256':hashlib.sha256(src.read_bytes()).hexdigest(),'size':N,'frames':meta};data[tag]=packed
(art/'fort56-native-manifest.json').write_text(json.dumps(records,indent=2)+'\n')
js='''// GRIMBORN | 32 authentic 192px forge poses and one separate 128px articulated weight.
const ForgePendulumArt=(()=>{
 const packed=__DATA__,cache=new Map();
 function decode(tag,dir,slot){const N=tag==='brazier'?192:128,cols=tag==='brazier'?8:1;dir=tag==='brazier'?((dir%4)+4)%4:0;slot=Math.max(0,Math.min(cols-1,slot|0));const key=tag+':'+(dir*cols+slot);if(cache.has(key))return cache.get(key);const data=packed[tag][dir*cols+slot],cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),im=g.createImageData(N,N),raw=window.fflate.unzlibSync(Uint8Array.from(atob(data),c=>c.charCodeAt(0)));let p=0;while(p<raw.length){const k=raw[p]+256*raw[p+1],n=raw[p+2]+256*raw[p+3];p+=4;const end=p+n*4;if(!n||k+n>N*N||end>raw.length)throw Error('Forge atlas corrupt');im.data.set(raw.subarray(p,end),k*4);p=end;}g.putImageData(im,0,0);cache.set(key,cv);return cv;}
 return Object.freeze({sprite:(d,s)=>decode('brazier',d,s),weight:()=>decode('weight',0,0),cacheSize:()=>cache.size});
})();\n'''.replace('__DATA__',json.dumps(data,separators=(',',':')))
(root/'src/forge-pendulum-art.js').write_text(js)
print('PASS 32+1 native frames from originals, fixed parent scale, opaque physical weight')
