"""Twenty original GRIMBORN physical weapon models matching the actual card art."""
from pathlib import Path
from PIL import Image
import numpy as np,json,base64,struct,zlib,hashlib
from scipy import ndimage as ndi
root=Path(__file__).resolve().parents[1];src=root/'art/source-raster';N=192
names=['spear','arrow','poison','ice','chakram','dagger','boneShield','runeMine']
dims={'spear':(184,52),'arrow':(158,39),'poison':(132,112),'ice':(160,94),'chakram':(156,156),'dagger':(156,72),'hammer':(164,152),'boneShield':(116,152),'runeMine':(140,106),'graveChain':(158,72)}
files=[src/'weapon-physical-projectiles-original.png',src/'weapon-physical-gear-original.png']
atlas=Image.new('RGBA',(4*N,6*N));meta=[];packed=[]
for i,name in enumerate(names):
 f=0 if i<6 else 1;index=(i if f==0 else i-5)*2
 for e in [0,1]:
  j=index+e;row,col=divmod(j,4);im=Image.open(files[f]).convert('RGBA');W,H=im.size;rows=3 if f==0 else 2
  a=np.array(im.crop((round(W*col/4),round(H*row/rows),round(W*(col+1)/4),round(H*(row+1)/rows))))
  # Restrict the thin anti-aliased alpha to the actual object. This rejects
  # isolated matte fragments in the generated source without adding outlines.
  labels,n=ndi.label(a[:,:,3]>110);counts=np.bincount(labels.flatten());keep=np.flatnonzero(counts>=70);keep=keep[keep!=0];mask=ndi.binary_dilation(np.isin(labels,keep),iterations=2)
  a[~mask]=0;a[a[:,:,3]<15]=0;a[a[:,:,3]==0]=0;im=Image.fromarray(a,'RGBA');im=im.crop(im.getchannel('A').getbbox())
  if name=='poison': im=im.transpose(Image.Transpose.ROTATE_270) # stopper points right along travel
  maxw,maxh=dims[name];k=min(1.,maxw/im.width,maxh/im.height);assert k<1
  w,h=round(im.width*k),round(im.height*k);im=im.resize((w,h),Image.Resampling.LANCZOS);cell=Image.new('RGBA',(N,N));cell.paste(im,((N-w)//2,(N-h)//2));a=np.array(cell);a[a[:,:,3]==0]=0;cell=Image.fromarray(a,'RGBA');slot=i*2+e;atlas.paste(cell,(slot%4*N,slot//4*N))
  raw=bytearray();flat=a.reshape(-1,4);pos=0
  while pos<len(flat):
   while pos<len(flat) and flat[pos,3]==0:pos+=1
   z=pos
   while pos<len(flat) and flat[pos,3]!=0:pos+=1
   if pos>z:raw+=struct.pack('<HH',z,pos-z)+flat[z:pos].tobytes()
  sha=hashlib.sha256(a.tobytes()).hexdigest();bbox=cell.getchannel('A').getbbox();meta.append({'name':name,'evolved':bool(e),'slot':slot,'bbox':bbox,'nativeScale':k,'sha256':sha,'rawSpanSHA256':hashlib.sha256(raw).hexdigest()});packed.append([sha,base64.b64encode(zlib.compress(raw,9)).decode()])
# Raven's actual beak position remains the flight anchor across four wing
# poses and two evolutions. Uniform reduction of the entire authored sheet.
raven=src/'weapon-raven-flight-original.png';im=Image.open(raven).convert('RGBA');W,H=im.size
parts=[]
for e in [0,1]:
 for f in range(4):
  a=np.array(im.crop((round(W*f/4),round(H*e/2),round(W*(f+1)/4),round(H*(e+1)/2))))
  labels,n=ndi.label(a[:,:,3]>110);counts=np.bincount(labels.flatten());keep=np.flatnonzero(counts>=70);keep=keep[keep!=0];mask=ndi.binary_dilation(np.isin(labels,keep),iterations=2)
  a[~mask]=0;a[a[:,:,3]<15]=0;a[a[:,:,3]==0]=0;part=Image.fromarray(a,'RGBA');part=part.crop(part.getchannel('A').getbbox());q=np.array(part)
  # Median vertical position of the rightmost beak pixels.
  xx=np.nonzero(q[:,:,-1]>64)[1];edge=max(xx);ys=np.where(q[:,max(0,edge-10):edge+1,3]>90)[0];beak=float(np.median(ys));parts.append((part,beak))
scale=min(1.,160/max(p.width for p,y in parts),170/max(p.height for p,y in parts),80/max(y for p,y in parts),80/max(p.height-y for p,y in parts));assert scale<1
for i,(part,beak) in enumerate(parts):
 w,h=round(part.width*scale),round(part.height*scale);part=part.resize((w,h),Image.Resampling.LANCZOS);cell=Image.new('RGBA',(N,N));x=173-w;y=96-round(beak*scale);assert x>=0 and y>=0 and y+h<=N;cell.paste(part,(x,y));a=np.array(cell);a[a[:,:,3]==0]=0;cell=Image.fromarray(a,'RGBA');slot=16+i;atlas.paste(cell,(slot%4*N,slot//4*N))
 raw=bytearray();flat=a.reshape(-1,4);pos=0
 while pos<len(flat):
  while pos<len(flat) and flat[pos,3]==0:pos+=1
  z=pos
  while pos<len(flat) and flat[pos,3]!=0:pos+=1
  if pos>z:raw+=struct.pack('<HH',z,pos-z)+flat[z:pos].tobytes()
 sha=hashlib.sha256(a.tobytes()).hexdigest();meta.append({'name':'raven','evolved':bool(i//4),'frame':i%4,'slot':slot,'bbox':cell.getchannel('A').getbbox(),'beakAnchor':[173,96],'nativeScale':scale,'sha256':sha,'rawSpanSHA256':hashlib.sha256(raw).hexdigest()});packed.append([sha,base64.b64encode(zlib.compress(raw,9)).decode()])
assert len(set(m['sha256'] for m in meta))==24
atlas.save(src/'weapon-physical-native192-atlas.png')
(src/'weapon-physical-native192-manifest.json').write_text(json.dumps({'sources':[hashlib.sha256(p.read_bytes()).hexdigest() for p in files+[raven]],'size':N,'names':names,'frames':meta},indent=2)+'\n')
js='''// GRIMBORN | original base/evolution physical weapon models, decoded on demand.
const WeaponPhysicalArt=(()=>{const N=192,names=__NAMES__,packed=__DATA__,cache=[];
const aliases={bone:"boneShield",mine:"runeMine",chain:"graveChain"};
function slot(name,e=false,frame=0){if(name==='raven')return 16+(e?4:0)+[0,1,2,2,3,3][((frame%6)+6)%6];let i=names.indexOf(aliases[name]||name);return i<0?-1:i*2+(e?1:0);}
function base64(s){if(typeof atob==="function")return Uint8Array.from(atob(s),x=>x.charCodeAt(0));const a="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",out=new Uint8Array(Math.floor(s.length*3/4));let b=0,n=0,j=0;for(const c of s){if(c==="=")break;const v=a.indexOf(c);if(v<0)continue;b=(b<<6)|v;n+=6;if(n>=8){n-=8;out[j++]=(b>>n)&255;}}return out.subarray(0,j);}
function sprite(name,e=false,frame=0){const id=slot(name,e,frame);if(id<0)return null;if(cache[id])return cache[id];const data=window.fflate?.unzlibSync(base64(packed[id][1]));if(!data)throw Error('Physical weapon decoder unavailable');const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),im=g.createImageData(N,N);let k=0;while(k<data.length){const start=data[k]+(data[k+1]<<8),len=data[k+2]+(data[k+3]<<8);k+=4;const end=k+len*4;if(!len||end>data.length||start+len>N*N)throw Error('Physical weapon atlas damaged');im.data.set(data.subarray(k,end),start*4);k=end;}g.putImageData(im,0,0);cache[id]=cv;return cv;}
return Object.freeze({N,names,slot,sprite,sourceDigest:id=>packed[id]?.[0],cacheSize:()=>cache.filter(Boolean).length});})();
window.WeaponPhysicalArt=WeaponPhysicalArt;
'''.replace('__DATA__',json.dumps(packed,separators=(',',':'))).replace('__NAMES__',json.dumps(names))
(root/'src/weapon-physical-art.js').write_text(js)
print('PASS 16 original native physical weapon models and 8 raven flight source poses')
