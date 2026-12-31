"""32 supplied independent poses, alpha-preserving, never upscale source."""
from pathlib import Path
from PIL import Image
from scipy import ndimage as ndi
import numpy as np, json,base64,struct,zlib,hashlib
root=Path(__file__).resolve().parents[1];src=root/'art/source-raster';source=src/'vil60-native192-original.png';N=192
a=np.array(Image.open(source).convert('RGBA'));labels,n=ndi.label(a[:,:,3]>64);co=np.bincount(labels.flatten());bs=ndi.find_objects(labels);ids=sorted(range(1,n+1),key=lambda j:co[j],reverse=True)[:32];assert min(co[j] for j in ids)>8000 and max([co[j] for j in range(1,n+1) if j not in ids] or [0])<50
ids.sort(key=lambda i:(bs[i-1][0].start+bs[i-1][0].stop)/2);ids=sum([sorted(ids[i*8:(i+1)*8],key=lambda j:(bs[j-1][1].start+bs[j-1][1].stop)/2) for i in range(4)],[])
parts=[]
for j in ids:
 y,x=bs[j-1];y0=max(0,y.start-3);y1=min(a.shape[0],y.stop+3);x0=max(0,x.start-3);x1=min(a.shape[1],x.stop+3);d=a[y0:y1,x0:x1,:].copy();mask=ndi.binary_dilation(labels[y0:y1,x0:x1]==j,iterations=2);d[:,:,3]=np.where(mask&(d[:,:,3]>=8),d[:,:,3],0);core=ndi.binary_erosion(d[:,:,3]>=64,iterations=2)&(d[:,:,3]>=245);d[:,:,3][core]=255;d[d[:,:,3]==0]=0;im=Image.fromarray(d,'RGBA');parts.append(im.crop(im.getchannel('A').getbbox()))
k=min(1.,175/max(p.height for p in parts),184/max(p.width for p in parts));atlas=Image.new('RGBA',(8*N,4*N));meta=[];packed=[]
for i,p in enumerate(parts):
 w,h=round(p.width*k),round(p.height*k);p=p.resize((w,h),Image.Resampling.LANCZOS);cell=Image.new('RGBA',(N,N));y=N-9-h;x=(N-w)//2;cell.paste(p,(x,y));a=np.array(cell);a[a[:,:,3]==0]=0;cell=Image.fromarray(a,'RGBA');atlas.paste(cell,(i%8*N,i//8*N));raw=bytearray();flat=a.reshape(-1,4);j=0
 while j<len(flat):
  while j<len(flat) and flat[j,3]==0:j+=1
  z=j
  while j<len(flat) and flat[j,3]!=0:j+=1
  if j>z:raw+=struct.pack('<HH',z,j-z)+flat[z:j].tobytes()
 sha=hashlib.sha256(a.tobytes()).hexdigest();meta.append({'slot':i,'bbox':cell.getchannel('A').getbbox(),'scale':k,'sha256':sha,'rawSpanSHA256':hashlib.sha256(raw).hexdigest()});packed.append([sha,base64.b64encode(zlib.compress(raw,9)).decode()])
assert len(set(m['sha256'] for m in meta))==32 and k<=1;atlas.save(src/'vil60-native192-atlas.png');(src/'vil60-native192-manifest.json').write_text(json.dumps({'sourceSHA256':hashlib.sha256(source.read_bytes()).hexdigest(),'size':N,'frames':meta},indent=2)+'\n')
js='''// GRIMBORN | native Village censer; 32 individual poses, original artwork.
const VillageCenserArt=(()=>{const N=192,packed=__DATA__,cache=[];function slot(d,f,a){return ((d%4+4)%4)*8+(a===1?5:a===2?(f>=4?7:6):[0,1,2,3,4,3][f]);}function sprite(d=0,f=0,a=0){const id=slot(d,((f%6)+6)%6,Math.max(0,Math.min(2,a|0)));if(cache[id])return cache[id];const data=window.fflate?.unzlibSync(Uint8Array.from(atob(packed[id][1]),x=>x.charCodeAt(0)));if(!data)throw Error('Censer decoder unavailable');const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),im=g.createImageData(N,N);let k=0;while(k<data.length){const start=data[k]+(data[k+1]<<8),len=data[k+2]+(data[k+3]<<8);k+=4;const end=k+len*4;if(!len||end>data.length||start+len>N*N)throw Error('Censer atlas damaged');im.data.set(data.subarray(k,end),start*4);k=end;}g.putImageData(im,0,0);cache[id]=cv;return cv;}return Object.freeze({N,sprite,slot,sourceDigest:id=>packed[id]?.[0],cacheSize:()=>cache.filter(Boolean).length});})();
'''.replace('__DATA__',json.dumps(packed,separators=(',',':')))
(root/'src/village-censer-art.js').write_text(js);print('PASS 32 poses original alpha native 192, uniform scale',k)
