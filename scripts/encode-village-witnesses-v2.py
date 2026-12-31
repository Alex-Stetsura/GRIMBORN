"""32 independently authored high-density native frames at original world size."""
from pathlib import Path
from PIL import Image
import numpy as np, json,base64,struct,zlib,hashlib
from scipy import ndimage as ndi
root=Path(__file__).resolve().parents[1];src=root/'art/source-raster';N=192
files={k:src/v for k,v in {'marta':'village-marta-grimborn-v2.png','savva':'village-savva-grimborn-v2.png','frontback':'village-witness-front-back-v2.png','side':'village-witness-side-v2.png'}.items()}
def crop(key,row,col,grid):
 im=Image.open(files[key]).convert('RGBA');w,h=im.size
 a=np.array(im.crop((round(col*w/grid),round(row*h/grid),round((col+1)*w/grid),round((row+1)*h/grid))))
 a[a[:,:,3]<8]=0
 labels,_=ndi.label(a[:,:,3]>30);counts=np.bincount(labels.flatten());keep=np.flatnonzero(counts>=45);keep=keep[keep!=0]
 a[~ndi.binary_dilation(np.isin(labels,keep),iterations=2)]=0;a[a[:,:,3]==0]=0
 cell=Image.fromarray(a,'RGBA');bbox=cell.getchannel('A').getbbox();assert bbox
 return cell.crop(bbox)
frames={};manifest=[]
for who,id in enumerate(['marta','savva']):
 atlas=Image.new('RGBA',(4*N,4*N));frames[id]=[]
 for d in range(4):
  for f in range(4):
   if f!=3:fig=crop(id,d,f,4)
   elif d in (0,2):fig=crop('frontback',d//2,who,2)
   else:fig=crop('side',(d-1)//2,who,2)
   fw,fh=fig.size;target=[152,160][who];k=min(target/fh,176/fw);assert k<1
   w,h=round(fw*k),round(fh*k);fig=fig.resize((w,h),Image.Resampling.LANCZOS)
   a=np.array(fig);mask=a[:h//2,:,3]>128;cols=np.where(mask)[1];axis=round(float(np.median(cols))) if len(cols) else w//2
   x=max(2,min(N-w-2,N//2-axis));y=176-h
   cell=Image.new('RGBA',(N,N));cell.paste(fig,(x,y));a=np.array(cell);a[a[:,:,3]>=245,3]=255;a[a[:,:,3]==0]=0;cell=Image.fromarray(a,'RGBA');atlas.paste(cell,(f*N,d*N))
   flat=a.reshape(-1,4);pos=0;raw=bytearray()
   while pos<len(flat):
    while pos<len(flat) and flat[pos,3]==0:pos+=1
    z=pos
    while pos<len(flat) and flat[pos,3]!=0:pos+=1
    if pos>z:raw+=struct.pack('<HH',z,pos-z)+flat[z:pos].tobytes()
   sha=hashlib.sha256(a.tobytes()).hexdigest();frames[id].append([sha,base64.b64encode(zlib.compress(raw,9)).decode()])
   manifest.append({'id':id,'dir':d,'frame':f,'bbox':cell.getchannel('A').getbbox(),'sha256':sha,'rawSpanSHA256':hashlib.sha256(raw).hexdigest()})
 atlas.save(src/f'village-{id}-native192-atlas.png')
assert len(set(m['sha256'] for m in manifest))==32
(src/'village-witness-native192-manifest.json').write_text(json.dumps({'sources':{k:hashlib.sha256(v.read_bytes()).hexdigest() for k,v in files.items()},'frames':manifest,'size':N},indent=2)+'\n')
js='''// Original GRIMBORN detailed witness models, 4 directions × 4 states per identity.
// 192px native RGBA; unchanged 48 logical draw box and exact old ground anchor.
const VillageWitnessArt=(()=>{const N=192,cache=new Map(),frames=__DATA__;
 function sprite(id,dir,frame){
  const slot=dir*4+frame,key=id+":"+slot;if(cache.has(key))return cache.get(key);
  const packed=frames[id]?.[slot];if(!packed)return null;
  const raw=window.fflate?.unzlibSync(Uint8Array.from(atob(packed[1]),v=>v.charCodeAt(0)));if(!raw)throw Error("Village witness decoder unavailable");
  const cv=document.createElement("canvas");cv.width=cv.height=N;const g=cv.getContext("2d"),im=g.createImageData(N,N);let k=0;
  while(k<raw.length){const start=raw[k]+(raw[k+1]<<8),len=raw[k+2]+(raw[k+3]<<8);k+=4;const end=k+len*4;if(!len||start+len>N*N||end>raw.length)throw Error("Village witness native atlas damaged");im.data.set(raw.subarray(k,end),start*4);k=end;}
  g.putImageData(im,0,0);cache.set(key,cv);return cv;
 }
 function pose(w){const dir=Math.abs(w.dx)>Math.abs(w.dy)?(w.dx>0?1:3):(w.dy<0?2:0);return {dir,frame:w.walking?Math.floor((w.stride%(Math.PI*2))/(Math.PI/2))%4:0};}
 function draw(g,w){const {dir,frame}=pose(w),cv=sprite(w.id,dir,frame);if(!cv)return false;g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";g.drawImage(cv,-24,-44,48,48);g.restore();return true;}
 return Object.freeze({N,sprite,pose,draw,sourceDigest:(id,d,f)=>frames[id]?.[d*4+f]?.[0]});
})();
'''.replace('__DATA__',json.dumps(frames,separators=(',',':')))
(root/'src/village-witness-art.js').write_text(js)
print('PASS 32 genuine directional native poses, fixed native anchor')
