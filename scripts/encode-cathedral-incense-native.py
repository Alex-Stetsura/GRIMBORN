"""32 independent original GRIMBORN censer poses, alpha-preserving technical normalization."""
from pathlib import Path
from statistics import median
from PIL import Image
from scipy import ndimage as ndi
import numpy as np,json,base64,struct,zlib,hashlib
root=Path(__file__).resolve().parents[1]; src=root/'art/source-raster'
source=src/'cat32-native192-original.png'; N=192
opposite=src/'cat32-native192-opposite-original.png'
def isolate(im,cols,rows):
 parts=[]
 for row in range(rows):
  for col in range(cols):
   tile=np.array(im.crop((col*im.width//cols,row*im.height//rows,(col+1)*im.width//cols,(row+1)*im.height//rows)))
   # Keep authored body, chain/censer details; remove only low alpha or detached debris.
   labels,n=ndi.label(tile[:,:,3]>64);co=np.bincount(labels.flatten());co[0]=0
   main=co.argmax();assert co[main]>4000
   mask=labels==main
   for i in range(1,len(co)):
    if i!=main and co[i]>max(25,co[main]*.002):mask|=labels==i
   mask=ndi.binary_dilation(mask,iterations=3)
   tile[:,:,3]=np.where(mask&(tile[:,:,3]>=17),tile[:,:,3],0);tile[tile[:,:,3]==0]=0
   rgba=Image.fromarray(tile,'RGBA');bbox=rgba.getchannel('A').getbbox()
   assert bbox and bbox[0]>2 and bbox[1]>2 and bbox[2]<rgba.width-2 and bbox[3]<rgba.height-2,(row,col,bbox)
   parts.append(rgba.crop(bbox))
 return parts
parts=isolate(Image.open(source).convert('RGBA'),8,4)
alternate=isolate(Image.open(opposite).convert('RGBA'),4,1)
# Old 80px actor has a bottom anchor at 74px and a 62-66px visible body.
# Native 192px cell preserves the corresponding ground anchor (178) and same
# logical 44-world-pixel draw size. One uniform scale, never upscale input.
k=min(1.,151/median(p.height for p in parts),168/max(p.height for p in parts),165/max(p.width for p in parts))
k_alt=min(1.,151/median(p.height for p in alternate),168/max(p.height for p in alternate),165/max(p.width for p in alternate))
atlas=Image.new('RGBA',(8*N,4*N));meta=[];packed=[]
for i,p in enumerate(parts):
 scale=k;source_name=source.name
 if i%8==1:p=alternate[i//8];scale=k_alt;source_name=opposite.name
 w,h=round(p.width*scale),round(p.height*scale);p=p.resize((w,h),Image.Resampling.LANCZOS)
 cell=Image.new('RGBA',(N,N));y=178-h;x=(N-w)//2;cell.paste(p,(x,y));a=np.array(cell);a[a[:,:,3]==0]=0;cell=Image.fromarray(a,'RGBA')
 atlas.paste(cell,((i%8)*N,(i//8)*N));raw=bytearray();flat=a.reshape(-1,4);j=0
 while j<len(flat):
  while j<len(flat) and flat[j,3]==0:j+=1
  z=j
  while j<len(flat) and flat[j,3]!=0:j+=1
  if j>z:raw+=struct.pack('<HH',z,j-z)+flat[z:j].tobytes()
 sha=hashlib.sha256(a.tobytes()).hexdigest();meta.append({'slot':i,'bbox':cell.getchannel('A').getbbox(),'scale':scale,'source':source_name,'sha256':sha,'rawSpanSHA256':hashlib.sha256(raw).hexdigest()});packed.append([sha,base64.b64encode(zlib.compress(raw,9)).decode()])
assert len(set(m['sha256'] for m in meta))==32 and k<=1 and k_alt<=1
atlas.save(src/'cat32-native192-atlas.png')
(src/'cat32-native192-manifest.json').write_text(json.dumps({'sourceSHA256':hashlib.sha256(source.read_bytes()).hexdigest(),'oppositeSHA256':hashlib.sha256(opposite.read_bytes()).hexdigest(),'poses':meta},indent=2)+'\n')
js='''// GRIMBORN | native Cathedral incense bearer, 32 independently authored poses.
const IncenseBearerArt=(()=>{const N=192,packed=__DATA__,cache=[];
function slot(d,f,a){return ((d%4+4)%4)*8+(a===1?3:a===2?(f>=4?7:6):[0,4,5,0,1,2][f]);}
function sprite(d=0,f=0,a=0){const id=slot(d,((f%6)+6)%6,Math.max(0,Math.min(2,a|0)));if(cache[id])return cache[id];const raw=window.fflate?.unzlibSync(Uint8Array.from(atob(packed[id][1]),x=>x.charCodeAt(0)));if(!raw)throw Error('Incense native decoder unavailable');const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),im=g.createImageData(N,N);let j=0;while(j<raw.length){const p=raw[j]|raw[j+1]<<8,n=raw[j+2]|raw[j+3]<<8;j+=4;if(!n||p+n>N*N||j+n*4>raw.length)throw Error('Incense native span damaged');im.data.set(raw.subarray(j,j+n*4),p*4);j+=n*4;}g.putImageData(im,0,0);cache[id]=cv;return cv;}
return Object.freeze({N,sprite,slot,cacheSize:()=>cache.filter(Boolean).length,sourceDigest:id=>packed[id]?.[0]});})();
window.IncenseBearerArt=IncenseBearerArt;
'''.replace('__DATA__',json.dumps(packed,separators=(',',':')))
(root/'src/incense-bearer-art.js').write_text(js)
print('PASS 32 original native192 poses, scale',k)
