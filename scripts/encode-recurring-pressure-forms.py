"""Lossless native112 conversion of four actual authored phase-II directional
forms. Preserve alpha, coherent existing foot/hover anchor and physical size.
No synthetic directions, recoloring or editing original boss atlases."""
import base64, json, struct, sys
from pathlib import Path
from PIL import Image
import numpy as np
from scipy import ndimage
N=112
name,source,target,output=sys.argv[1:]
scale={'abbot':.18,'acid':.177,'executioner':.16}[name]
im=Image.open(source).convert('RGBA');raw=np.array(im)
lab,_=ndimage.label(raw[:,:,3]>18);boxes=[]
for i,sl in enumerate(ndimage.find_objects(lab),1):
    if sl is None:continue
    y,x=sl
    if np.count_nonzero(lab[sl]==i)>10000:boxes.append((x.start,y.start,x.stop,y.stop))
if len(boxes)!=4:raise ValueError(f'expected four independent original models, got {len(boxes)}')
boxes.sort(key=lambda b:(b[1]+b[3])/2);boxes=sorted(boxes[:2],key=lambda b:b[0])+sorted(boxes[2:],key=lambda b:b[0])
atlas=Image.new('RGBA',(N*4,N));frames=[]
for i,(x0,y0,x1,y1) in enumerate(boxes):
    x0=max(0,x0-2);y0=max(0,y0-2);x1=min(im.width,x1+2);y1=min(im.height,y1+2)
    cell_raw=raw[y0:y1,x0:x1,:].copy();a=cell_raw[:,:,3];yy,xx=np.where(a>18)
    bottom=yy.max()
    if name=='executioner':
        feet=xx[yy>=bottom-100];anchor=(feet.min()+feet.max())/2
    else:anchor=(xx.min()+xx.max())/2
    crop=Image.fromarray(cell_raw).resize((round(cell_raw.shape[1]*scale),round(cell_raw.shape[0]*scale)),Image.Resampling.LANCZOS)
    px=round(56-anchor*scale);py=round(105-(bottom+1)*scale);x=max(1,min(N-crop.width-1,px))
    if abs(x-px)>10 or py<1 or py+crop.height>N-1:raise ValueError(f'bad ground anchor {name} {i} {(px,py)} {crop.size}')
    cell=Image.new('RGBA',(N,N));cell.paste(crop,(x,py));arr=np.array(cell);arr[arr[:,:,3]==0]=0
    cell=Image.fromarray(arr);atlas.paste(cell,(i*N,0));flat=arr.reshape(-1,4);j=0;packed=bytearray()
    while j<len(flat):
        while j<len(flat) and flat[j,3]==0:j+=1
        start=j
        while j<len(flat) and flat[j,3]!=0:j+=1
        if j>start:packed+=struct.pack('<HH',start,j-start)+flat[start:j].tobytes()
    frames.append(base64.b64encode(packed).decode())
atlas.save(target);Path(output).write_text(json.dumps(frames,separators=(',',':')))
