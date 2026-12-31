from pathlib import Path
import json, hashlib,base64,struct,zlib
from statistics import median
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
root=Path(__file__).resolve().parents[1];src=root/'art/source-raster'; N=192
def author_frames(path,m,p,old,stable_body=False,uniform_scale=None):
 raw=np.array(Image.open(path).convert('RGBA')); labels,n=ndi.label(raw[:,:,3]>64);boxes=ndi.find_objects(labels);sizes=np.bincount(labels.flatten());ids=sorted(range(1,n+1),key=lambda j:sizes[j],reverse=True)[:32];assert len(ids)==32 and min(sizes[i] for i in ids)>2000
 assert max([sizes[j] for j in range(1,n+1) if j not in ids] or [0])<min(sizes[i] for i in ids)*.2
 def center(i,axis):b=boxes[i-1][axis];return (b.start+b.stop)/2
 ids.sort(key=lambda i:center(i,0));order=[]
 for r in range(4):order+=sorted(ids[r*8:(r+1)*8],key=lambda i:center(i,1))
 ret=[]; prepared=[]
 for i,j in enumerate(order):
  y,x=boxes[j-1];y0=max(0,y.start-3);y1=min(raw.shape[0],y.stop+3);x0=max(0,x.start-3);x1=min(raw.shape[1],x.stop+3)
  rgba=raw[y0:y1,x0:x1,:].copy();local=labels[y0:y1,x0:x1];mask=ndi.binary_dilation(local==j,iterations=2)
  rgba[:,:,3]=np.where(mask&(rgba[:,:,3]>=8),rgba[:,:,3],0);rgba[rgba[:,:,3]==0]=0
  # Only lift nearly-solid generated interior opacity; preserve anti-aliased boundary and all original silhouette holes.
  opaque=(rgba[:,:,3]>=245)&ndi.binary_erosion(rgba[:,:,3]>=64,iterations=2);rgba[:,:,3][opaque]=255
  im=Image.fromarray(rgba,'RGBA');b=im.getchannel('A').point(lambda k:255 if k>16 else 0).getbbox();im=im.crop(b)
  d,f=divmod(i,8);oldcell=old.crop((f*112,((m*3+p-1)*4+d)*112,(f+1)*112,((m*3+p-1)*4+d+1)*112));ob=oldcell.getchannel('A').point(lambda k:255 if k>16 else 0).getbbox(); l,t,r,b=[round(k*N/112) for k in ob];tw,th=r-l,b-t
  # The sword-bearing knight uses a stable feet pivot and one body scale
  # per facing. A horizontal attack can extend past its OLD thin vertical
  # sword bounds; shrinking the whole knight during the swing is worse.
  lower=np.array(im.getchannel('A'))[round(im.height*.90):,:];xx=np.where(lower>16)[1];pivot=float(np.median(xx)) if len(xx) else im.width/2
  prepared.append((im,l,t,r,b,tw,th,pivot))
 scales={}
 if stable_body:
  for d in range(4):
   row=prepared[d*8:(d+1)*8];idle=row[:6];target=median(q[6] for q in idle);authored=median(q[0].height for q in idle);maxw=max(q[0].width for q in row);maxh=max(q[0].height for q in row)
   scales[d]=min(target/authored,188/maxw,min(q[4] for q in row)/maxh-.015,1.0)
 for i,(im,l,t,r,b,tw,th,pivot) in enumerate(prepared):
  d,f=divmod(i,8)
  # Never enlarge authored pixels; keep the same grounded visual size.
  k=uniform_scale if uniform_scale is not None else scales[d] if stable_body else min(tw/im.width,th/im.height,1.0);sz=(round(im.width*k),round(im.height*k));im=im.resize(sz,Image.Resampling.LANCZOS);x=max(2,min(N-sz[0]-2,round(N/2-pivot*k))) if stable_body or uniform_scale is not None else round((l+r-sz[0])/2);y=b-sz[1];assert x>=0 and y>=0 and x+sz[0]<=N and y+sz[1]<=N,(d,f,x,y,sz);cv=Image.new('RGBA',(N,N));cv.paste(im,(x,y));a=np.array(cv);a[a[:,:,3]==0]=0;cv=Image.fromarray(a,'RGBA'); bb=cv.getchannel('A').point(lambda k:255 if k>16 else 0).getbbox();
  ret.append((cv,{'phase':p,'direction':d,'slot':f,'bbox':bb,'sourceBBox':[tw,th],'authorOriginalSize':[int(z) for z in raw.shape[:2][::-1]],'scale':k,'nativeRgbaSHA256':hashlib.sha256(a.tobytes()).hexdigest()}))
 return ret
if __name__=='__main__':
 import sys
 for id in ([int(x) for x in sys.argv[1:]] or [26,30]):
  m={26:0,30:1,33:1,34:0,37:1,38:0,340:0,370:1}[id]; phases=(2,3) if id in (340,370) else (1,2,3); old=Image.open(src/('recurring-3437-atlas.png' if id in (34,37,340,370) else 'recurring-2933-atlas.png' if id==33 else 'recurring-38-judge-atlas.png' if id==38 else 'recurring-2630-atlas.png')).convert('RGBA'); atlas=Image.new('RGBA',(8*N,4*N*len(phases)));meta=[];packed=[]
  for pn,p in enumerate(phases):
   source=src/f"recurring-{'toon' if id==30 else 'hd'}-{id}-phase{p}-original.png";frames=author_frames(source,m,p,old,stable_body=id in (33,37,370),uniform_scale=.84 if id==30 else None)
   for i,(cv,v) in enumerate(frames):
    atlas.paste(cv,(i%8*N,(pn*4+i//8)*N));raw=bytearray();a=np.array(cv);flat=a.reshape(-1,4);j=0
    while j<len(flat):
     while j<len(flat) and flat[j,3]==0:j+=1
     k=j
     while j<len(flat) and flat[j,3]!=0:j+=1
     if j>k:raw+=struct.pack('<HH',k,j-k)+flat[k:j].tobytes()
    v['rawSpanSHA256']=hashlib.sha256(raw).hexdigest();v['sourceSHA256']=hashlib.sha256(source.read_bytes()).hexdigest();meta.append(v);packed.append(base64.b64encode(zlib.compress(raw,9)).decode())
  assert len(set(x['nativeRgbaSHA256'] for x in meta))==32*len(phases) and max(x['scale'] for x in meta)<=1
  atlas.save(src/f'recurring-hd-{id}-native192-atlas.png');(src/f'recurring-hd-{id}-native192-manifest.json').write_text(json.dumps(meta,indent=2)+'\n')
  for pn,p in enumerate(phases):
   path=root/'src'/f'recurring-hd-boss-{id}-p{p}.js';path.write_text('// GRIMBORN original HD recurring boss; 32 individually authored 192×192 lossless RGBA frames.\nRecurringMarksmanGargoyleHD.register('+str(id)+','+str(p)+','+json.dumps(packed[pn*32:(pn+1)*32],separators=(',',':'))+');\n');print(id,'phase',p,'32 frames, unscaled authored source',path.stat().st_size)
