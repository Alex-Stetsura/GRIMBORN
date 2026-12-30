#!/usr/bin/env python3
"""Technical alpha extraction/anchor normalization of independently authored
8-pose 4x2 sheets. Never synthesize, interpolate or duplicate pose content."""
import argparse, json, hashlib
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt,label,find_objects
ROOT=Path(__file__).resolve().parents[1]
N=224
def sha(img):
 return hashlib.sha256(np.asarray(img).tobytes()).hexdigest()
def clean_rgba(im):
 arr=np.asarray(im.convert('RGBA')).copy();a=arr[:,:,3]
 if not (a==0).any():raise ValueError('Missing actual alpha background')
 a[a<18]=0
 solid=a>=224
 if solid.sum()<500:raise ValueError('No opaque body')
 distance,nearest=distance_transform_edt(~solid,return_distances=True,return_indices=True)
 # A generated alpha matte can contain broad faint chromatic spill. Keep
 # anti-aliased edge pixels only near the actual high-opacity silhouette.
 a[(a<150)&(distance>3.5)]=0
 fringe=(a>0)&(~solid)
 arr[fringe,:3]=arr[nearest[0][fringe],nearest[1][fringe],:3]
 arr[solid,3]=255;arr[a==0,:3]=0
 return Image.fromarray(arr,'RGBA')
def components_sheet(im):
 ar=np.asarray(im.convert('RGBA'));a=ar[:,:,3];h,w=a.shape
 labels,n=label(a>=150)
 # Largest 8 connected bodies. This avoids cropping spear tips at a simple
 # grid boundary. Detached weapon pieces are assigned to nearest body only.
 counts=np.bincount(labels.ravel());ids=np.argsort(counts[1:])[-8:]+1
 ids=ids[counts[ids]>=max(800, w*h*.002)]
 if len(ids)!=8:raise ValueError(f'Need eight distinct opaque components, got {len(ids)}')
 regs=[]
 for idx in ids:
  yy,xx=np.where(labels==idx);regs.append({'id':int(idx),'cx':float(xx.mean()),'cy':float(yy.mean()),'box':[int(xx.min()),int(yy.min()),int(xx.max()+1),int(yy.max()+1)]})
 regs=sorted(regs,key=lambda r:r['cy'])
 regs=sorted(regs[:4],key=lambda r:r['cx'])+sorted(regs[4:],key=lambda r:r['cx'])
 if max(r['cy'] for r in regs[:4])+h*.05>=min(r['cy'] for r in regs[4:]):raise ValueError('Rows overlap or not 4x2')
 if any(regs[i+1]['cx']-regs[i]['cx']<w*.10 for i in [0,1,2,4,5,6]):raise ValueError('Columns overlap')
 # Assign alpha components to nearest large body by bounding-box distance.
 smooth,n=label(a>=18);smooth_counts=np.bincount(smooth.ravel());smooth_boxes=find_objects(smooth);rows=[];out=[]
 for r in regs:
  bx=r['box'];rr=np.zeros_like(a,dtype=bool);sy,sx=np.where(labels==r['id']);whole_ids=np.unique(smooth[sy,sx]);whole_ids=whole_ids[whole_ids>0];rr=np.isin(smooth,whole_ids)
  # If an actual detached shaft/head is separate, prefer its nearest
  # connected body and only admit meaningful nearby components.
  for sid in np.flatnonzero(smooth_counts>=15):
   if sid==0 or sid in whole_ids:continue
   syx=smooth_boxes[sid-1]
   if not syx:continue
   ys,xs=syx
   def metric(q):
    l,t,rt,b=q['box'];return max(l-xs.stop,xs.start-rt,0)**2+max(t-ys.stop,ys.start-b,0)**2
   closest=min(regs,key=metric)
   if closest is r and metric(r)<(min(w/4,h/2)*.10)**2:rr[syx]|=(smooth[syx]==sid)
  px=ar.copy();px[~rr]=0;part=Image.fromarray(px,'RGBA');bbox=part.getchannel('A').getbbox()
  if not bbox:raise ValueError('Empty extracted component')
  part=part.crop(bbox);out.append(part);rows.append({'slot':len(out)-1,'sourceBBox':bbox,'sourcePixels':int(rr.sum())})
 return out,rows
def normalize(part,old):
 part=clean_rgba(part);box=part.getchannel('A').getbbox();part=part.crop(box)
 ob=old.getchannel('A').getbbox();ow=(ob[2]-ob[0])*2;oh=(ob[3]-ob[1])*2
 ht=oh;wt=round(part.width*ht/part.height)
 # Anchor-only normalization; preserve aspect whenever possible. A tiny
 # (<=8%) width adjustment permits native side-view bounding-box variance.
 if wt/ow<.80 and wt*1.08>=ow*.80:wt=round(ow*.80)
 if wt/ow>1.24 and wt*.92<=ow*1.24:wt=round(ow*1.24)
 if wt>222:wt=222;ht=round(part.height*wt/part.width)
 if ht>222:ht=222;wt=round(part.width*ht/part.height)
 part=part.resize((wt,ht),Image.Resampling.LANCZOS)
 ar=np.asarray(part).copy();a=ar[:,:,3];a[a<8]=0;a[a>=224]=255;ar[a==0,:3]=0;part=Image.fromarray(ar,'RGBA')
 # Anchor the actual weight-bearing boots rather than the weapon's wide
 # attack silhouette. Transparent spear handles carry much less area than boots.
 olda=np.asarray(old.convert('RGBA'))[:,:,3];oa=olda[max(ob[1],ob[3]-int((ob[3]-ob[1])*.16)):ob[3],:]
 na=np.asarray(part)[:,:,3];na=na[max(0,ht-int(ht*.16)):ht,:]
 oldFootX=float(np.median(np.where(oa>150)[1]))*2
 newFootX=float(np.median(np.where(na>150)[1]))
 x0=round(oldFootX-newFootX);x0=max(1,min(223-wt,x0));y0=ob[3]*2-ht
 cv=Image.new('RGBA',(N,N));cv.alpha_composite(part,(x0,y0))
 a=np.asarray(cv)[:,:,3];bb=cv.getchannel('A').getbbox();vis=(a>16).sum();solid=(a==255).sum()
 rec={'hash':sha(cv),'oldBBox':ob,'nativeBBox':bb,'widthRatio':(bb[2]-bb[0])/ow,'heightRatio':(bb[3]-bb[1])/oh,'foot':bb[3]/2,'oldFoot':ob[3],'oldFootX':oldFootX,'newFootX':newFootX+x0,'solidRatio':float(solid/vis),'visible':int(vis),'inputWH':(part.width,part.height)}
 return cv,rec
def main():
 ap=argparse.ArgumentParser();ap.add_argument('sheet');ap.add_argument('phase',type=int);ap.add_argument('direction',type=int);ap.add_argument('output');a=ap.parse_args()
 im=Image.open(a.sheet).convert('RGBA');pieces,rows=components_sheet(im)
 old=Image.open(ROOT/'art/source-raster/necropolis-guardian-atlas.png').convert('RGBA')
 out=Path(a.output);out.mkdir(parents=True,exist_ok=True)
 board=Image.new('RGBA',(8*N,2*N+36),(24,27,30,255));d=ImageDraw.Draw(board)
 for i,(piece,rec) in enumerate(zip(pieces,rows)):
  oy=((a.phase-1)*4+a.direction)*112;legacy=old.crop((i*112,oy,(i+1)*112,oy+112))
  cv,metrics=normalize(piece,legacy);rec|=metrics
  cv.save(out/f'{i}.png')
  board.alpha_composite(legacy.resize((N,N),Image.Resampling.NEAREST),(i*N,18));board.alpha_composite(cv,(i*N,N+36))
  d.text((i*N+5,3),f'OLD {i}',fill='white');d.text((i*N+5,N+21),f'HD {i} ({metrics["widthRatio"]:.2f}×)',fill='white')
 board.convert('RGB').save(out/'comparison.png')
 (out/'report.json').write_text(json.dumps(rows,indent=2))
 print(f'Phase {a.phase} dir {a.direction}:',[(r['slot'],round(r['widthRatio'],2),round(r['solidRatio'],2),r['visible']) for r in rows])
if __name__=='__main__':main()
