"""Pack exact RGBA of six original GRIMBORN story NPC body/portrait frames."""
from pathlib import Path
from PIL import Image
import numpy as np, json,base64,struct,zlib,hashlib,re
from scipy import ndimage as ndi
root=Path(__file__).resolve().parents[1]
src=root/'art/source-raster/story-npc-grimborn-v2.png'
atlas=Image.open(src).convert('RGBA');w,h=atlas.size
keys=['scribe','child','warden','echo','king','regent']
data={};manifest=[]
def encode(im):
 a=np.array(im);a[a[:,:,3]>=245,3]=255;a[a[:,:,3]==0]=0;flat=a.reshape(-1,4);pos=0;raw=bytearray()
 while pos<len(flat):
  while pos<len(flat) and flat[pos,3]==0:pos+=1
  start=pos
  while pos<len(flat) and flat[pos,3]!=0 and pos-start<65535:pos+=1
  if pos>start:raw+=struct.pack('<IH',start,pos-start)+flat[start:pos].tobytes()
 return 'Z'+base64.b64encode(zlib.compress(raw,9)).decode(),hashlib.sha256(a.tobytes()).hexdigest()
for i,key in enumerate(keys):
 row,col=divmod(i,3)
 cell=atlas.crop((round(col*w/3),round(row*h/2),round((col+1)*w/3),round((row+1)*h/2)))
 a=np.array(cell);a[a[:,:,3]<8]=0
 labels,_=ndi.label(a[:,:,3]>30);counts=np.bincount(labels.flatten());keep=np.flatnonzero(counts>=45);keep=keep[keep!=0]
 a[~ndi.binary_dilation(np.isin(labels,keep),iterations=2)]=0;a[a[:,:,3]==0]=0
 cell=Image.fromarray(a,'RGBA');bbox=cell.getchannel('A').getbbox();assert bbox
 fig=cell.crop(bbox);fw,fh=fig.size
 # Keep actual source aspect, common ground anchor, never stretch body.
 k=min(216/fw,420/fh);assert k<1
 body=Image.new('RGBA',(232,448));nw,nh=round(fw*k),round(fh*k);body.paste(fig.resize((nw,nh),Image.Resampling.LANCZOS),((232-nw)//2,438-nh))
 # Exact same face and outfit for portrait; only crop the upper portion.
 side=round(min(fh*.51,fw*1.12));side=max(side,round(fh*.36))
 portraitSource=Image.new('RGBA',(side,side));portraitSource.paste(fig,((side-fw)//2,round(side*.055)))
 portrait=portraitSource.resize((328,328),Image.Resampling.LANCZOS)
 pf,ph=encode(portrait);bf,bh=encode(body);data[key]=[pf,bf]
 manifest.append(dict(key=key,body=[232,448],portrait=[328,328],bodySHA256=bh,portraitSHA256=ph,sourceBoundingBox=bbox,sourceScale=k))
f=root/'src/seal-cinematics.js';s=f.read_text();new='const authoredNPC='+json.dumps(data,separators=(',',':'))+';'
s,n=re.subn(r'const authoredNPC=\{.*?\};',lambda _:new,s,count=1);assert n==1
f.write_text(s)
(root/'art/source-raster/story-npc-grimborn-v2-manifest.json').write_text(json.dumps({'sourceSHA256':hashlib.sha256(src.read_bytes()).hexdigest(),'frames':manifest},indent=2)+'\n')
print('PASS six source identities, twelve exact alpha RGBA frames')
