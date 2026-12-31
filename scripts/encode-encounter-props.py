"""Twelve original rare-encounter props and a fortress wreck, native alpha-preserving source."""
from pathlib import Path
from PIL import Image
import numpy as np,json,base64,struct,zlib,hashlib
from scipy import ndimage as ndi
root=Path(__file__).resolve().parents[1];src=root/'art/source-raster';source=src/'encounter-props-original.png';N=192
names=['tent','chest','chapel','wagon','altar','anvil','grave','well','relic','portal','firepit','cage','siegeDebris']
img=Image.open(source).convert('RGBA');W,H=img.size
atlas=Image.new('RGBA',(4*N,4*N));meta=[];packed=[]
for i,name in enumerate(names):
 row,col=divmod(i,4);im=Image.open(src/'fortress-siege-debris-original.png').convert('RGBA') if i==12 else img.crop((round(W*col/4),round(H*row/3),round(W*(col+1)/4),round(H*(row+1)/3)))
 a=np.array(im);a[a[:,:,3]<8]=0;labels,n=ndi.label(a[:,:,3]>30);counts=np.bincount(labels.flatten());keep=np.flatnonzero(counts>=45);keep=keep[keep!=0];mask=ndi.binary_dilation(np.isin(labels,keep),iterations=2);a[~mask]=0;a[a[:,:,3]==0]=0
 im=Image.fromarray(a,'RGBA');im=im.crop(im.getchannel('A').getbbox());k=min(1.,174/im.width,174/im.height);assert k<1
 w,h=round(im.width*k),round(im.height*k);im=im.resize((w,h),Image.Resampling.LANCZOS);cell=Image.new('RGBA',(N,N));x=(N-w)//2;y=N-9-h;cell.paste(im,(x,y));a=np.array(cell);a[a[:,:,3]==0]=0;cell=Image.fromarray(a,'RGBA');atlas.paste(cell,(col*N,row*N))
 raw=bytearray();flat=a.reshape(-1,4);pos=0
 while pos<len(flat):
  while pos<len(flat) and flat[pos,3]==0:pos+=1
  z=pos
  while pos<len(flat) and flat[pos,3]!=0:pos+=1
  if pos>z:raw+=struct.pack('<HH',z,pos-z)+flat[z:pos].tobytes()
 sha=hashlib.sha256(a.tobytes()).hexdigest();bbox=cell.getchannel('A').getbbox();meta.append({'name':name,'slot':i,'bbox':bbox,'scale':k,'sha256':sha,'rawSpanSHA256':hashlib.sha256(raw).hexdigest()});packed.append([bbox,sha,base64.b64encode(zlib.compress(raw,9)).decode()])
assert len(set(m['sha256'] for m in meta))==13
atlas.save(src/'encounter-props-native192-atlas.png')
(src/'encounter-props-native192-manifest.json').write_text(json.dumps({'sourceSHA256':hashlib.sha256(source.read_bytes()).hexdigest(),'debrisSourceSHA256':hashlib.sha256((src/'fortress-siege-debris-original.png').read_bytes()).hexdigest(),'size':N,'names':names,'frames':meta},indent=2)+'\n')
js='''// GRIMBORN | 12 original encounter props and fortress wreck, native source.
const EncounterPropArt=(()=>{const N=192,names=__NAMES__,packed=__DATA__,cache=[];
function sprite(id){if(cache[id])return cache[id];const data=window.fflate?.unzlibSync(Uint8Array.from(atob(packed[id][2]),x=>x.charCodeAt(0)));if(!data)throw Error('Encounter prop decoder unavailable');const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),im=g.createImageData(N,N);let k=0;while(k<data.length){const start=data[k]+(data[k+1]<<8),len=data[k+2]+(data[k+3]<<8);k+=4;const end=k+len*4;if(!len||end>data.length||start+len>N*N)throw Error('Prop atlas damaged');im.data.set(data.subarray(k,end),start*4);k=end;}g.putImageData(im,0,0);cache[id]=cv;return cv;}
function draw(name,x,y,w,h){const id=names.indexOf(name);if(id<0)return false;const b=packed[id][0],bw=b[2]-b[0],bh=b[3]-b[1],cv=sprite(id),z=Math.min(w/bw,h/bh);const dw=bw*z,dh=bh*z;c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(cv,b[0],b[1],bw,bh,x-dw/2,y-dh,dw,dh);c.restore();return true;}
return Object.freeze({N,names,sprite,draw,sourceDigest:id=>packed[id]?.[1],cacheSize:()=>cache.filter(Boolean).length});})();
'''.replace('__DATA__',json.dumps(packed,separators=(',',':'))).replace('__NAMES__',json.dumps(names))
(root/'src/encounter-prop-art.js').write_text(js)
print('PASS 13 original distinct native alpha props')
