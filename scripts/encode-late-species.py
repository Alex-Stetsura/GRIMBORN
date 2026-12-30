#!/usr/bin/env python3
"""Normalize 4-direction independent source poses to anchored RGBA cells; synchronous span encoding."""
from PIL import Image
from scipy import ndimage as ndi
from pathlib import Path
import numpy as np, base64, json, struct, sys, zlib
N=128

def poses(path,rows=2):
 a=np.array(Image.open(path).convert('RGBA'));labels,n=ndi.label(a[:,:,3]>128); parts=[]
 for i,rec in enumerate(ndi.find_objects(labels),1):
  if rec is None:continue
  q=labels[rec]==i
  if q.sum()<3500:continue
  # Keep the actual generated alpha in a narrow antialias band; prevent the
  # source generator's near-transparent matte from leaking between sprites.
  mask=ndi.binary_dilation(labels==i,iterations=3);im=a.copy();im[:,:,3]*=mask;im[im[:,:,3]==0]=0
  ys,xs=np.where(im[:,:,3]>8);box=(xs.min(),ys.min(),xs.max()+1,ys.max()+1)
  parts.append(((box[1]+box[3])/2,(box[0]+box[2])/2,Image.fromarray(im).crop(box)))
 assert len(parts)==rows*4, f'{path}: expected {rows*4} isolated silhouettes, got {len(parts)}'
 parts.sort(key=lambda t:t[0]);return [z[2] for i in range(rows) for z in sorted(parts[i*4:i*4+4],key=lambda t:t[1])]

def prop(path):
 a=np.array(Image.open(path).convert('RGBA'));labels,n=ndi.label(a[:,:,3]>128);size=np.bincount(labels.flatten());size[0]=0;mask=ndi.binary_dilation(labels==int(size.argmax()),iterations=3);a[:,:,3]*=mask;a[a[:,:,3]==0]=0;ys,xs=np.where(a[:,:,3]>8);z=Image.fromarray(a).crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1));scale=116/max(z.size);z=z.resize((round(z.width*scale),round(z.height*scale)),Image.Resampling.LANCZOS);cell=Image.new('RGBA',(N,N));cell.alpha_composite(z,((N-z.width)//2,N-6-z.height));return cell

def encode(im):
 a=np.asarray(im).reshape(-1,4);b=bytearray();i=0
 while i<len(a):
  if a[i,3]==0:i+=1;continue
  j=i+1
  while j<len(a) and a[j,3]:j+=1
  b.extend(struct.pack('<HH',i,j-i));b.extend(a[i:j].tobytes());i=j
 return "~"+base64.b64encode(zlib.compress(b,9)).decode()

root=Path(__file__).resolve().parents[1];r={}
for t in sys.argv[1:]:
 id=int(t);master=root/'art/source-raster'/f'late{id}-master.png'
 if id==510:
  cell=prop(master);cell.save(root/'art/source-raster'/f'late{id}-atlas.png');r[id]=[encode(cell)];continue
 if master.exists():
  ordered=poses(master,4)
  if id==47:ordered=[ordered[d*4+f] for f in range(4) for d in range(4)]  # source has orientation rows
 else:
  orig=poses(root/'art/source-raster'/f'late{id}-attack-master.png');gait=poses(root/'art/source-raster'/f'late{id}-gait-master.png');ordered=[gait[d] for d in range(4)]+[orig[d] for d in range(4)]+[gait[4+d] for d in range(4)]+[orig[4+d] for d in range(4)]
 scale=116/max(max(z.size) for z in ordered);atlas=Image.new('RGBA',(4*N,4*N));cells=[]
 for i,z in enumerate(ordered):
  # One scale for all directions/actions; no per-frame resizing/stretch.
  z=z.resize((round(z.width*scale),round(z.height*scale)),Image.Resampling.LANCZOS);cell=Image.new('RGBA',(N,N));cell.alpha_composite(z,((N-z.width)//2,N-6-z.height));atlas.alpha_composite(cell,((i%4)*N,(i//4)*N));cells.append(encode(cell))
 atlas.save(root/'art/source-raster'/f'late{id}-atlas.png');r[id]=cells
(root/'src'/'late-species-art-data.js').write_text('// Original generated master poses: synchronous lossless zlib RGBA spans, 128px, four true orientations.\nconst LateSpeciesArtData='+json.dumps(r,separators=(',',':'))+';\n')
