#!/usr/bin/env python3
"""Extract independently authored GRIMBORN compact Fortress sprites.
Usage: fortress-extract-native.py WORKTREE ID front-right.png rear-left.png
       fortress-extract-native.py WORKTREE ID four-directions.png  (47,48)
No recolor, synthetic pose copying, or warping. Rigid uniform scale per sheet, same floor anchors.
"""
from pathlib import Path
import sys, json,base64,struct,hashlib,zlib
from PIL import Image
from scipy.ndimage import label, binary_dilation
import numpy as np
from statistics import median
root=Path(sys.argv[1]);id=int(sys.argv[2]);files=[Path(s) for s in sys.argv[3:]]
types=[25,26,27,28,47,48]
assert id in types and (len(files)==2 if id<47 else len(files) in ([1,2] if id==47 else [1]))
N=112 if id<47 else 128
foot=103 if id<47 else 122
target={25:88,26:85,27:88,28:86,47:109,48:108}[id]
names={25:'charcoal-legionary-art',26:'siege-crossbow-art',27:'ash-smith-art',28:'cinder-banner-art'}
def segment(f,rows=4,cols=4):
 raw=Image.open(f).convert('RGBA');arr=np.array(raw);alpha=arr[:,:,3];l,ct=label(alpha>100);areas=np.bincount(l.ravel());areas[0]=0
 ids=list(np.argsort(areas)[-rows*cols:]);assert len(ids)==rows*cols and min(areas[ids])>1000,(f,areas[ids])
 assert max([areas[i] for i in range(1,len(areas)) if i not in ids] or [0]) < min(areas[ids])*.35,(f,'unexpected large extra component')
 def bbox(i):
  ys,xs=np.where(l==i);return xs.min(),ys.min(),xs.max()+1,ys.max()+1
 boxes={i:bbox(i) for i in ids}
 # exact center sorting, not fixed-grid crop; keep projecting weapons
 ids.sort(key=lambda i:(boxes[i][1]+boxes[i][3])/2);out=[]
 for r in range(rows):
  row=sorted(ids[r*cols:r*cols+cols],key=lambda i:(boxes[i][0]+boxes[i][2])/2)
  for i in row:
   x0,y0,x1,y1=boxes[i];assert min(x0,y0,raw.width-x1,raw.height-y1)>1,(f,'clipped',i)
   # keep antialias and genuine disconnected details immediately around the silhouette
   x0=max(0,x0-7);y0=max(0,y0-7);x1=min(raw.width,x1+7);y1=min(raw.height,y1+7)
   sub=l[y0:y1,x0:x1];mask=sub==i
   for j in np.unique(sub):
    if j and j not in ids and areas[j]>=max(32,areas[i]*.008):mask|=sub==j
   mask=binary_dilation(mask,iterations=5);rgba=arr[y0:y1,x0:x1].copy();a=rgba[:,:,3]
   a=np.where(mask&(a>12),a,0);a[a>230]=255;rgba[:,:,3]=a;rgba[a==0]=0
   c=Image.fromarray(rgba).crop(Image.fromarray(rgba).getbbox());out.append(c)
 return out
poses=[segment(f,2,2) if id==47 and i==1 else segment(f) for i,f in enumerate(files)]
if id==47 and len(poses)==2:
 # Independently re-authored compact chain attack keeps body scale stable.
 for d in range(4):
  q=poses[1][d];height=median(im.height for im in poses[0][d*4:d*4+3]);sc=height/q.height
  poses[0][d*4+3]=q.resize((round(q.width*sc),round(q.height*sc)),Image.Resampling.LANCZOS)
if id<47:ordered=poses[0]+poses[1] # dir rows of eight: front, right, back, left
else:ordered=[poses[0][d*4+f] for f in range(4) for d in range(4)] # native LateSpecies slot-major
# A single scale preserves anatomy/body proportions between each pose. Per-source
# sheet scale normalized by median idle body height; widest action may bound it.
def group_scale(group):
 # Idle silhouettes, excluding large flag and swung weapons, define readable size.
 return min(target/median([im.height for im in group]),(N-8)/max(im.width for im in group),(foot-5)/max(im.height for im in group))
if id>=47:scales=[group_scale(poses[0])]*len(ordered)
else:
 # Match body height across independently authored angles. Broad swung
 # weapons only constrain their own action poses, not the entire rear
 # walking sequence. Uniform aspect ratio per image, no stretching.
 scales=[]
 for d in range(4):
  group=ordered[d*8:(d+1)*8];gait=group[:5]
  s=group_scale(gait);scales.extend([s]*5)
  for im in group[5:]:scales.append(min(s,(N-8)/im.width,(foot-5)/im.height))
def cell(im,s):
 im=im.resize((round(im.width*s),round(im.height*s)),Image.Resampling.LANCZOS);N0=N
 assert im.width<N-3 and im.height<foot
 c=Image.new('RGBA',(N0,N0));c.paste(im,((N-im.width)//2,foot-im.height))
 a=np.array(c);a[a[:,:,3]==0]=0
 return Image.fromarray(a)
cells=[cell(im,scales[i]) for i,im in enumerate(ordered)]
hashes=[hashlib.sha256(im.tobytes()).hexdigest() for im in cells];assert len(set(hashes))==len(hashes)
rows=4;cols=8 if id<47 else 4
atlas=Image.new('RGBA',(cols*N,rows*N));meta=[]
for i,im in enumerate(cells):
 atlas.paste(im,((i%cols)*N,(i//cols)*N));b=im.getchannel('A').point(lambda v:255 if v>16 else 0).getbbox();assert b and foot-2<=b[3]<=foot and b[0]>0 and b[2]<N
 a=np.array(im)[:,:,3];solid=(a>=245).sum()/max(1,(a>16).sum());assert solid>.75,(id,i,solid)
 meta.append({'row':i//cols,'col':i%cols,'bbox':b,'sha256':hashes[i],'opaqueRatio':round(float(solid),5)})
prefix=f'fort{id}-compact-native112' if id<47 else f'late{id}-compact-native128'
out=root/'art/source-raster';atlas.save(out/f'{prefix}-atlas.png',compress_level=9);(out/f'{prefix}-manifest.json').write_text(json.dumps(meta,indent=2)+'\n')
def encode(c):
 a=np.array(c).reshape(-1,4);raw=bytearray();i=0
 if id<47:
  while i<len(a):
   skip=a[i,3]==0;j=i+1
   while j<len(a) and bool(a[j,3]==0)==skip:j+=1
   raw.extend(struct.pack('<H',(j-i)|(32768 if skip else 0)))
   if not skip:raw.extend(a[i:j].tobytes())
   i=j
  return [hashlib.sha256(a.tobytes()).hexdigest(),base64.b64encode(raw).decode()]
 while i<len(a):
  if not a[i,3]:i+=1;continue
  j=i+1
  while j<len(a) and a[j,3]:j+=1
  raw.extend(struct.pack('<HH',i,j-i));raw.extend(a[i:j].tobytes());i=j
 return '~'+base64.b64encode(zlib.compress(raw,9)).decode()
data=[encode(im) for im in cells]
if id<47:
 p=root/'src'/f'{names[id]}.js';s=p.read_text();begin=s.index('packed=')+7;end=s.index(',cache=',begin);p.write_text(s[:begin]+json.dumps(data,separators=(',',':'))+s[end:])
else:
 p=root/'src'/'late-species-art-data.js';s=p.read_text();begin=s.index('Data=')+5;end=s.rfind(';');existing=json.loads(s[begin:end]);existing[str(id)]=data;p.write_text(s[:begin]+json.dumps(existing,separators=(',',':'))+s[end:])
print(f'PASS {id}, {len(cells)} original unique poses, min opacity {min(m["opaqueRatio"] for m in meta):.3f}, actual scale {scales[0]:.3f}, exact floor anchor {foot}')
