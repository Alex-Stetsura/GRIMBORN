"""Generate native RGBA cell assets and synchronous lossless Village renderer data from independently authored reference sheets.
The original sheet is retained. Only isolated alpha silhouettes are cropped/normalized, no repaint, mirroring or synthetic poses.
"""
from pathlib import Path
import json,struct,base64,sys
from PIL import Image
import numpy as np
from scipy import ndimage
N=112
TARGET_H={10:88,11:84,41:89,42:94,43:91,44:91}
def compile_atlas(src,id,dst):
 im=Image.open(src).convert('RGBA')
 raw=np.array(im)
 labels,_=ndimage.label(raw[:,:,3]>18)
 objects=[]
 for i,sl in enumerate(ndimage.find_objects(labels),1):
  if sl is None:continue
  if np.count_nonzero(labels[sl]==i)>500:
   y,x=sl;objects.append((x.start,y.start,x.stop,y.stop))
 cols=8 if id<40 else 4
 assert len(objects)==4*cols,(id,len(objects),objects)
 objects.sort(key=lambda b:(b[1]+b[3])/2)
 order=[]
 for row in range(4):order+=sorted(objects[row*cols:(row+1)*cols],key=lambda b:(b[0]+b[2])/2)
 scale=min(TARGET_H[id]/max(y1-y0 for x0,y0,x1,y1 in order),104/max(x1-x0 for x0,y0,x1,y1 in order))
 atlas=Image.new('RGBA',(N*cols,N*4))
 frames=[]
 for i,(x0,y0,x1,y1) in enumerate(order):
  x0=max(0,x0-2);y0=max(0,y0-2);x1=min(im.width,x1+2);y1=min(im.height,y1+2)
  pix=raw[y0:y1,x0:x1,:].copy();a=pix[:,:,3]
  yy,xx=np.where(a>18)
  foot_y=yy.max()
  foot=xx[yy>=foot_y-20]
  foot_x=(foot.min()+foot.max())/2
  crop=Image.fromarray(pix).resize((round(pix.shape[1]*scale),round(pix.shape[0]*scale)),Image.Resampling.LANCZOS)
  ax=round(56-foot_x*scale)
  ax=max(1,min(N-crop.width-1,ax))
  at=(ax,round(105-(foot_y+1)*scale))
  if min(at)<0 or at[0]+crop.width>N or at[1]+crop.height>N:
   raise ValueError(f'clipped {id}/{i} {at} size {crop.size}')
  cell=Image.new('RGBA',(N,N));cell.paste(crop,at)
  a=np.array(cell);a[a[:,:,3]==0]=0
  atlas.paste(Image.fromarray(a),((i%cols)*N,(i//cols)*N))
  flat=a.reshape(-1,4);j=0;packed=bytearray()
  while j<len(flat):
   while j<len(flat) and flat[j,3]==0:j+=1
   start=j
   while j<len(flat) and flat[j,3]!=0:j+=1
   if j>start:packed+=struct.pack('<HH',start,j-start)+flat[start:j].tobytes()
  frames.append(base64.b64encode(packed).decode())
 atlas.save(dst)
 return frames
if __name__=='__main__':
 root=Path(__file__).resolve().parents[1]
 out=root/'art/source-raster'
 # Incremental compilation reruns only desired authored sheets; legacy new-village art remains in file until replaced.
 f=root/'src/village-special-art.js'
 code=f.read_text();start=code.index('packed=')+7;end=code.index(',decoded=',start)
 packed=json.loads(code[start:end].replace('{41:', '{"41":').replace(',42:',',"42":').replace(',43:',',"43":').replace(',44:',',"44":'))
 for id in (map(int,sys.argv[1:]) if len(sys.argv)>1 else TARGET_H):
  packed[str(id)]=compile_atlas(out/f'village{id}-unified-original.png',id,out/f'village{id}-unified-native112-atlas.png')
 code=code[:start]+json.dumps(packed,separators=(',',':'))+code[end:]
 f.write_text(code)
