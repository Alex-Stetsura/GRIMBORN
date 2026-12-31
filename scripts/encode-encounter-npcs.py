"""Original native NPC art: alpha-preserving 8 identities × four source poses."""
from pathlib import Path
from PIL import Image
import numpy as np, json,base64,struct,zlib,hashlib
root=Path(__file__).resolve().parents[1];src=root/'art/source-raster';N=192
names=['traveler','knight','child','merchant','prisoner','smith','saint','elder']
files={k:src/f'encounter-npc-grimborn-v2-{k}.png' for k in ['a','b','left-a','left-b']}
def source_cell(key,row,col,rows):
 im=Image.open(files[key]).convert('RGBA');w,h=im.size
 a=np.array(im.crop((round(col*w/4),round(row*h/rows),round((col+1)*w/4),round((row+1)*h/rows))))
 a[a[:,:,3]<8]=0
 # Remove tiny isolated edge flecks, without cutting a hand, cane or prop.
 from scipy import ndimage as ndi
 labels,n=ndi.label(a[:,:,3]>30);counts=np.bincount(labels.flatten())
 keep=np.flatnonzero(counts>=45);keep=keep[keep!=0]
 mask=ndi.binary_dilation(np.isin(labels,keep),iterations=2)
 a[~mask]=0;a[a[:,:,3]==0]=0
 cell=Image.fromarray(a,'RGBA');box=cell.getchannel('A').getbbox();assert box,'empty cell'
 return cell.crop(box)
atlas=Image.new('RGBA',(4*N,8*N));meta=[];packed=[]
for i,name in enumerate(names):
 group,row=divmod(i,4); key='a' if group==0 else 'b'
 # First 3 poses are one consistent atlas; the opposite stride is explicitly
 # authored with the viewer-left boot forward and original props preserved.
 # Child's original col4 is the viewer-right stride; the others use col2.
 frames=[source_cell(key,row,0,4),source_cell(key,row,3 if i==2 else 1,4),source_cell(key,row,2,4),source_cell('left-a' if group==0 else 'left-b',0,row,2 if group==0 else 1)]
 # Same 166px head-to-ground height; source is uniformly reduced, not enlarged.
 for j,im in enumerate(frames):
  k=min(1.,166/im.height,178/im.width);assert k<1
  w,h=round(im.width*k),round(im.height*k);im=im.resize((w,h),Image.Resampling.LANCZOS)
  arr=np.array(im);mask=arr[:max(1,h//2),:,3]>128;cols=np.where(mask)[1];axis=round(float(np.median(cols))) if len(cols) else w//2
  x=max(4,min(N-w-4,N//2-axis));y=N-9-h;cell=Image.new('RGBA',(N,N));cell.paste(im,(x,y));a=np.array(cell);a[a[:,:,3]==0]=0;cell=Image.fromarray(a,'RGBA');atlas.paste(cell,(j*N,i*N))
  raw=bytearray();flat=a.reshape(-1,4);pos=0
  while pos<len(flat):
   while pos<len(flat) and flat[pos,3]==0:pos+=1
   z=pos
   while pos<len(flat) and flat[pos,3]!=0:pos+=1
   if pos>z:raw+=struct.pack('<HH',z,pos-z)+flat[z:pos].tobytes()
  sha=hashlib.sha256(a.tobytes()).hexdigest();meta.append({'name':name,'slot':i*4+j,'pose':['idle','strideA','passing','strideB'][j],'bbox':cell.getchannel('A').getbbox(),'scale':k,'sha256':sha,'rawSpanSHA256':hashlib.sha256(raw).hexdigest()});packed.append([sha,base64.b64encode(zlib.compress(raw,9)).decode()])
assert len(set(m['sha256'] for m in meta))==32
atlas.save(src/'encounter-npc-native192-atlas.png')
(src/'encounter-npc-native192-manifest.json').write_text(json.dumps({'sources':{k:hashlib.sha256(v.read_bytes()).hexdigest() for k,v in files.items()},'size':N,'names':names,'frames':meta},indent=2)+'\n')
js='''// GRIMBORN | 8 original encounter NPCs, actual native source poses.
const EncounterNPCArt=(()=>{const N=192,names=__NAMES__,packed=__DATA__,cache=[];
const heights=[34,37,23,35,34,37,35,30],strides=[15,13,10,16,10,17,14,10];
function slot(name,travel=0,moving=false){const i=Math.max(0,names.indexOf(name)),phase=moving?[1,2,3,2][Math.floor(Math.max(0,travel)/strides[i]*4)%4]:0;return i*4+phase;}
function sprite(id){if(cache[id])return cache[id];const data=window.fflate?.unzlibSync(Uint8Array.from(atob(packed[id][1]),x=>x.charCodeAt(0)));if(!data)throw Error('Encounter NPC decoder unavailable');const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),im=g.createImageData(N,N);let k=0;while(k<data.length){const start=data[k]+(data[k+1]<<8),len=data[k+2]+(data[k+3]<<8);k+=4;const end=k+len*4;if(!len||end>data.length||start+len>N*N)throw Error('NPC atlas damaged');im.data.set(data.subarray(k,end),start*4);k=end;}g.putImageData(im,0,0);cache[id]=cv;return cv;}
function draw(name,x,y,travel=0,moving=false,face=1){const id=slot(name,travel,moving),i=Math.floor(id/4),size=heights[i]*N/166,cv=sprite(id);
c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.translate(x,y);c.scale(face<0?-1:1,1);c.drawImage(cv,-size*.5,-size*(N-9)/N,size,size);c.restore();}
return Object.freeze({N,names,heights,strides,slot,sprite,draw,sourceDigest:id=>packed[id]?.[0],cacheSize:()=>cache.filter(Boolean).length});})();
'''.replace('__DATA__',json.dumps(packed,separators=(',',':'))).replace('__NAMES__',json.dumps(names))
(root/'src/encounter-npc-art.js').write_text(js)
print('PASS 8 original NPC identities, 32 independent native alpha poses')
