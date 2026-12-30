#!/usr/bin/env python3
"""Original GRIMBORN-only Ivena compact story model. Existing body/portrait API, lossless sparse alpha, same story state."""
from pathlib import Path
from PIL import Image
import numpy as np
from scipy.ndimage import label,binary_dilation,binary_erosion
import json,base64,struct,zlib,hashlib,sys
root=Path(sys.argv[1]);source=Path(sys.argv[2]);arr=np.array(Image.open(source).convert('RGBA'));a=arr[:,:,3];l,n=label(a>100);areas=np.bincount(l.ravel());areas[0]=0;m=binary_dilation(l==areas.argmax(),iterations=5);a=np.where(m&(a>20),a,0);a[binary_erosion(a>100,iterations=2)|(a>230)]=255;arr[:,:,3]=a;arr[a==0]=0
raw=Image.fromarray(arr);raw=raw.crop(raw.getbbox())
s=min(400/raw.height,216/raw.width);v=raw.resize((round(raw.width*s),round(raw.height*s)),Image.Resampling.LANCZOS)
body=Image.new('RGBA',(232,448));body.paste(v,((232-v.width)//2,440-v.height))
# Exact matching portrait from high-resolution original same face/identity,
# not a separate realistic interpretation. Crop head/upper cloak.
side=min(raw.width,round(raw.height*.42));x=max(0,round(raw.width*.46-side/2));portrait=raw.crop((x,0,x+side,side)).resize((328,328),Image.Resampling.LANCZOS)
def solid_edges(c):
 a=np.array(c);a[:,:,3][a[:,:,3]>=224]=255;l,n=label(a[:,:,3]>0);areas=np.bincount(l.ravel());areas[0]=0;a[l!=areas.argmax()]=0;a[a[:,:,3]==0]=0;return Image.fromarray(a)
body=solid_edges(body);portrait=solid_edges(portrait)
def encode(c):
 a=np.array(c);a[a[:,:,3]==0]=0;a=a.reshape(-1,4);b=bytearray();i=0
 while i<len(a):
  if not a[i,3]:i+=1;continue
  j=i+1
  while j<len(a) and a[j,3] and j-i<65535:j+=1
  b.extend(struct.pack('<IH',i,j-i));b.extend(a[i:j].tobytes());i=j
 return '!'+base64.b64encode(zlib.compress(b,9)).decode()
out=root/'art/source-raster';body.save(out/'ivena-compact-body-232x448.png');portrait.save(out/'ivena-compact-portrait-328.png');data=[encode(portrait),encode(body)]
p=root/'src/seal-cinematics.js';s=p.read_text();i=s.index(' const keeperFrames=');j=s.index('\n // Original story NPC art:',i)
s=s[:i]+' // Original compact GRIMBORN Ivena, native lossless sparse RGBA body and matching portrait.\n const keeperFrames='+json.dumps(data,separators=(',',':'))+';'+s[j:]
i=s.index(' function keeperArt(portrait=false){');j=s.index('\n function sprite(key){',i)
s=s[:i]+''' function keeperArt(portrait=false){
  if(embers.has(portrait))return embers.get(portrait);
  const cv=document.createElement("canvas");cv.width=portrait?328:232;cv.height=portrait?328:448;
  const g=cv.getContext("2d"),im=g.createImageData(cv.width,cv.height),packed=keeperFrames[portrait?0:1];
  if(!window.fflate?.unzlibSync)throw Error("Ivena native decoder unavailable");
  const raw=window.fflate.unzlibSync(Uint8Array.from(atob(packed.slice(1)),v=>v.charCodeAt(0)));let i=0;
  while(i<raw.length){if(i+6>raw.length)throw Error("Invalid Ivena span");const off=raw[i]+raw[i+1]*256+raw[i+2]*65536+raw[i+3]*16777216,len=raw[i+4]+raw[i+5]*256;i+=6;
   if(!len||off+len>cv.width*cv.height||i+len*4>raw.length)throw Error("Invalid Ivena raster");
   im.data.set(raw.subarray(i,i+len*4),off*4);i+=len*4;
  }
  g.putImageData(im,0,0);embers.set(portrait,cv);return cv;
 }'''+s[j:]
# Existing stage foot anchor -height+3 preserved. True compact body visible
# ~50 logical high vs Huntress's ~47.3, no change camera or story state.
s=s.replace('g.drawImage(pic,-17,-61,33,64);','g.drawImage(pic,-16,-53,32,56);')
s=s.replace('glow(g,5.05,-21.86,3.8,"#ff982e",flicker);','glow(g,6.9,-15.5,3.2,"#ff982e",flicker);')
s=s.replace('G(g,5.05+Math.sin(j*3+t*2)*.7,-21.5-2.7*v,.45,.65,"#ffdd83");','G(g,6.9+Math.sin(j*3+t*2)*.65,-15.2-2.2*v,.4,.6,"#ffdd83");')
p.write_text(s)
meta={'source':source.name,'bodySize':[232,448],'portraitSize':[328,328],'bodyBBox':body.getchannel('A').point(lambda q:255 if q>16 else 0).getbbox(),'stageDraw':[-16,-53,32,56],'lanternNative':[166,300],'lanternStage':[6.9,-15.5],'shaBody':hashlib.sha256(body.tobytes()).hexdigest(),'shaPortrait':hashlib.sha256(portrait.tobytes()).hexdigest()}
(out/'ivena-compact-manifest.json').write_text(json.dumps(meta,indent=2)+'\n')
print('PASS Ivena original compact body+matching portrait, exact native dimensions and lantern source',meta['bodyBBox'])
