"""Technical source-alpha isolation and aligned native weathered beacon props."""
from pathlib import Path
from PIL import Image
from scipy import ndimage as ndi
import numpy as np,json,base64,struct,zlib,hashlib
root=Path(__file__).resolve().parents[1];src=root/'art/source-raster';source=src/'swamp-beacons-native192-original.png';N=192
im=Image.open(source).convert('RGBA');parts=[]
for i in range(3):
 tile=np.array(im.crop((i*im.width//3,0,(i+1)*im.width//3,im.height)))
 labels,n=ndi.label(tile[:,:,3]>64);co=np.bincount(labels.flatten());co[0]=0;main=co.argmax();assert co[main]>10000
 mask=ndi.binary_dilation(labels==main,iterations=3);tile[:,:,3]=np.where(mask&(tile[:,:,3]>=17),tile[:,:,3],0);tile[tile[:,:,3]==0]=0;rgba=Image.fromarray(tile,'RGBA');bbox=rgba.getchannel('A').getbbox();assert bbox
 p=rgba.crop(bbox);parts.append(p)
# Equal fixed scale for unlit/lit physical posts; never upscale original input.
base=min(1.,172/max(p.height for p in parts[:2]),170/max(p.width for p in parts[:2]));hand=min(1.,170/parts[2].height,170/parts[2].width)
atlas=Image.new('RGBA',(3*N,N));meta=[];packed=[]
for i,p in enumerate(parts):
 scale=base if i<2 else hand;w,h=round(p.width*scale),round(p.height*scale);p=p.resize((w,h),Image.Resampling.LANCZOS)
 c=Image.new('RGBA',(N,N));c.paste(p,((N-w)//2,178-h));a=np.array(c);a[a[:,:,3]==0]=0;c=Image.fromarray(a,'RGBA');atlas.paste(c,(i*N,0));flat=a.reshape(-1,4);j=0;raw=bytearray()
 while j<len(flat):
  while j<len(flat) and flat[j,3]==0:j+=1
  z=j
  while j<len(flat) and flat[j,3]!=0:j+=1
  if j>z:raw+=struct.pack('<HH',z,j-z)+flat[z:j].tobytes()
 sha=hashlib.sha256(a.tobytes()).hexdigest();meta.append({'slot':i,'bbox':c.getchannel('A').getbbox(),'scale':scale,'sha256':sha,'spanSHA256':hashlib.sha256(raw).hexdigest()});packed.append([sha,base64.b64encode(zlib.compress(raw,9)).decode()])
atlas.save(src/'swamp-beacons-native192-atlas.png')
(src/'swamp-beacons-native192-manifest.json').write_text(json.dumps({'sourceSHA256':hashlib.sha256(source.read_bytes()).hexdigest(),'props':meta},indent=2)+'\n')
js='''// GRIMBORN | three original Swamp expedition native192 props, map3 only.
const SwampBeaconArt=(()=>{const N=192,packed=__DATA__,cache=[];
function sprite(kind){const id=typeof kind==="number"?kind:["unlit","lit","carry"].indexOf(kind);if(id<0||id>2)return null;if(cache[id])return cache[id];const raw=window.fflate?.unzlibSync(Uint8Array.from(atob(packed[id][1]),x=>x.charCodeAt(0)));if(!raw)throw Error('Beacon decoder unavailable');const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),im=g.createImageData(N,N);let j=0;while(j<raw.length){const p=raw[j]|raw[j+1]<<8,n=raw[j+2]|raw[j+3]<<8;j+=4;if(!n||p+n>N*N||j+n*4>raw.length)throw Error('Beacon native span damaged');im.data.set(raw.subarray(j,j+n*4),p*4);j+=n*4;}g.putImageData(im,0,0);cache[id]=cv;return cv;}
function draw(ctx,kind,x,y,size,alpha=1){const v=sprite(kind);if(!v)return false;ctx.save();ctx.globalAlpha*=alpha;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(v,x-size*.5,y-size*178/192,size,size);ctx.restore();return true;}
return Object.freeze({N,sprite,draw,cacheSize:()=>cache.filter(Boolean).length,sourceDigest:id=>packed[id]?.[0]});})();
window.SwampBeaconArt=SwampBeaconArt;
'''.replace('__DATA__',json.dumps(packed,separators=(',',':')))
(root/'src/swamp-beacon-art.js').write_text(js)
print('PASS 3 original native192 props',base,hand)
