#!/usr/bin/env python3
"""Independent authored four-direction Malkar 18-pose assembly, no procedural reconstruction."""
from pathlib import Path
from PIL import Image
import numpy as np
from scipy.ndimage import label,binary_dilation,binary_erosion
from statistics import median
import sys,json,base64,struct,zlib,hashlib
root=Path(sys.argv[1]);files=[Path(s) for s in sys.argv[2:6]];sample=Path(sys.argv[6]);N=160;foot=149;target=135
assert len(files)==4
def segment(f,row_counts=(6,6,6)):
 arr=np.array(Image.open(f).convert('RGBA'));a=arr[:,:,3];l,ct=label(a>100);areas=np.bincount(l.ravel());areas[0]=0
 n=sum(row_counts);order=list(np.argsort(areas)[-n:]);assert len(order)==n and min(areas[order])>1200,(f,'body count')
 coords={}
 for i in order:
  yy,xx=np.where(l==i);coords[i]=(xx.min(),yy.min(),xx.max()+1,yy.max()+1)
 order.sort(key=lambda i:(coords[i][1]+coords[i][3])/2)
 ordered=[];offset=0
 for count in row_counts:
  ordered.extend(sorted(order[offset:offset+count],key=lambda i:(coords[i][0]+coords[i][2])/2));offset+=count
 # Attach original small crown fragments to their nearest native body bbox.
 groups={i:[i] for i in ordered}
 for j in range(1,len(areas)):
  if j in groups or areas[j]<max(70,min(areas[ordered])*.002):continue
  yy,xx=np.where(l==j);x0,y0,x1,y1=xx.min(),yy.min(),xx.max()+1,yy.max()+1
  def gap(i):
   a,b,c,d=coords[i];return np.hypot(max(a-x1,x0-c,0),max(b-y1,y0-d,0))
  best=min(ordered,key=gap)
  if gap(best)<=32:groups[best].append(j)
 # No mismatch from extra large art objects.
 assert max([areas[j] for j in range(1,len(areas)) if j not in {k for v in groups.values() for k in v}] or [0])<min(areas[ordered])*.30
 out=[]
 for i in ordered:
  mask=np.isin(l,groups[i]);yy,xx=np.where(mask);x0,y0,x1,y1=xx.min(),yy.min(),xx.max()+1,yy.max()+1
  assert min(x0,y0,arr.shape[1]-x1,arr.shape[0]-y1)>1,(f,'clipped',i)
  x0=max(0,x0-6);y0=max(0,y0-6);x1=min(arr.shape[1],x1+6);y1=min(arr.shape[0],y1+6)
  m=binary_dilation(mask[y0:y1,x0:x1],iterations=5);rgba=arr[y0:y1,x0:x1].copy();alpha=rgba[:,:,3]
  alpha=np.where(m&(alpha>32),alpha,0);alpha[binary_erosion(alpha>100,iterations=2)|(alpha>230)]=255;rgba[:,:,3]=alpha;rgba[alpha==0]=0
  z=Image.fromarray(rgba).crop(Image.fromarray(rgba).getbbox());out.append(z)
 return out
def normal(im,s):
 im=im.resize((round(im.width*s),round(im.height*s)),Image.Resampling.LANCZOS)
 c=Image.new('RGBA',(N,N));c.paste(im,((N-im.width)//2,foot-im.height));a=np.array(c);a[a[:,:,3]==0]=0
 return Image.fromarray(a)
def encode(c):
 a=np.array(c).reshape(-1,4);b=bytearray();i=0
 while i<len(a):
  if not a[i,3]:i+=1;continue
  j=i+1
  while j<len(a) and a[j,3]:j+=1
  b.extend(struct.pack('<HH',i,j-i));b.extend(a[i:j].tobytes());i=j
 return '!'+base64.b64encode(zlib.compress(b,9)).decode()
cells=[];meta=[];atlas=Image.new('RGBA',(18*N,4*N))
for d,f in enumerate(files):
 poses=segment(f,(6,7,6) if d==0 else (6,7,7) if d==1 else (6,6,6))
 if d==0:poses=[poses[i] for i in [0,1,2,3,4,5,6,7,8,10,11,12,13,14,15,16,17,18]]
 if d==1:poses=[poses[i] for i in [0,1,2,3,4,5,6,8,9,10,11,12,13,14,16,17,18,19]]
 # Original scale within a direction; action's wide reach may limit only
 # that single pose. No deformation or synthetic interpolation.
 s=min(target/median(z.height for z in poses[:6]),146/max(z.width for z in poses[:6]),145/max(z.height for z in poses[:6]))
 for j,z in enumerate(poses):
  cell=normal(z,min(s,150/z.width,145/z.height))
  if d==0 and j==0:cell=Image.open(sample).convert('RGBA')
  a=np.array(cell);a[a[:,:,3]==0]=0;cell=Image.fromarray(a)
  b=cell.getchannel('A').point(lambda v:255 if v>16 else 0).getbbox();ratio=float((a[:,:,3]>=240).sum()/max(1,(a[:,:,3]>16).sum()))
  assert b and b[0]>0 and b[2]<N and 147<=b[3]<=150 and ratio>.78,(d,j,b,ratio)
  atlas.paste(cell,(j*N,d*N));cells.append(cell);meta.append({'direction':d,'slot':j,'source':f.name,'bbox':b,'opaqueRatio':round(ratio,5),'sha256':hashlib.sha256(cell.tobytes()).hexdigest()})
assert len(set(m['sha256'] for m in meta))==72
out=root/'art/source-raster';atlas.save(out/'malkar-compact-motion-160.png',compress_level=9);(out/'malkar-compact-motion-manifest.json').write_text(json.dumps(meta,indent=2)+'\n')
data=[encode(c) for c in cells];p=root/'src/hero-motion-data-malkar.js';p.write_text('// GRIMBORN | 72 original compact Malkar game poses, 160px native alpha. Same motion slot contract.\nHeroMotion.register(7,'+json.dumps(data,separators=(',',':'))+');\n')
p=root/'src/hero-motion-thumbnails.js';s=p.read_text();i=s.index('registerThumbnails(')+len('registerThumbnails(');j=s.rfind(');');thumb=json.loads(s[i:j]);thumb['7']=data[0];p.write_text(s[:i]+json.dumps(thumb,separators=(',',':'))+s[j:])
# Dialogues use independently encoded, grounded neutral models in existing 320px
# source contract. Front is approved high-resolution sample; right is exact
# planted-foot idle from actual right-facing independently authored source.
def sample_body(f):
 arr=np.array(Image.open(f).convert('RGBA'));a=arr[:,:,3];l,n=label(a>100);areas=np.bincount(l.ravel());areas[0]=0
 mask=np.isin(l,np.flatnonzero(areas>=max(100,areas.max()*.003)));mask=binary_dilation(mask,iterations=5);a=np.where(mask&(a>12),a,0);a[a>230]=255;arr[:,:,3]=a;arr[a==0]=0
 im=Image.fromarray(arr);return im.crop(im.getbbox())
frontRaw=sample_body(Path(sys.argv[7]))
rightRaw=segment(files[1],(6,7,7))[0]
neutral=[]
for k,raw in enumerate([frontRaw,rightRaw]):
 scale=min(270/raw.height,298/raw.width);raw=raw.resize((round(raw.width*scale),round(raw.height*scale)),Image.Resampling.LANCZOS)
 c=Image.new('RGBA',(320,320));c.paste(raw,((320-raw.width)//2,299-raw.height));a=np.array(c);a[a[:,:,3]==0]=0;c=Image.fromarray(a);c.save(out/f'malkar-compact-neutral-{k}.png')
 a=a.reshape(-1,4);b=bytearray();i=0
 while i<len(a):
  if not a[i,3]:i+=1;continue
  j=i+1
  while j<len(a) and a[j,3] and j-i<65535:j+=1
  b.extend(struct.pack('<IH',i,j-i));b.extend(a[i:j].tobytes());i=j
 neutral.append(base64.b64encode(b).decode())
p=root/'src/story-hero-neutral.js';s=p.read_text();i=s.index('frames=')+7;j=s.index(',cache=',i);frames=json.loads(s[i:j]);assert len(frames)==20;frames[14:16]=neutral;p.write_text(s[:i]+json.dumps(frames,separators=(',',':'))+s[j:])
print('PASS 72 unique original Malkar native cells; opacity',min(m['opaqueRatio'] for m in meta),'exact same motion slot/thumbnail plus two grounded neutral dialogue poses')
