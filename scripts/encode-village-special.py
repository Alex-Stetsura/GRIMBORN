"""Normalize original generated 4×4 alpha sprite sheet into native 112 cells.
No repaints or synthetic pose interpolation. Crop isolated authored components,
same physical scale, use real foot contact alignment, preserve alpha and emit
lossless RGBA nonempty spans for synchronous local script loading."""
from pathlib import Path
import sys, json, struct, base64
from PIL import Image
import numpy as np
from scipy import ndimage
N=112
def compile_atlas(path, target):
    im=Image.open(path).convert('RGBA')
    raw=np.array(im)
    labs,_=ndimage.label(raw[:,:,3]>18)
    objects=[]
    for i,sl in enumerate(ndimage.find_objects(labs),1):
        if sl is None:continue
        y,x=sl
        if np.count_nonzero(labs[sl]==i)>1000: objects.append((x.start,y.start,x.stop,y.stop))
    if len(objects)!=16: raise ValueError(f'expected 16 independent silhouettes, got {len(objects)}')
    objects.sort(key=lambda b:(b[1]+b[3])/2)
    order=[]
    for row in range(4):order.extend(sorted(objects[row*4:row*4+4],key=lambda b:(b[0]+b[2])/2))
    atlas=Image.new('RGBA',(N*4,N*4))
    # Keep one physical scale for every pose, allowing raised bell or arm to be
    # taller than idle. Anchor the body to actual foot pixels, not bbox center.
    scale=min(.32,99/max(y1-y0 for x0,y0,x1,y1 in order))
    frames=[]
    for i,(x0,y0,x1,y1) in enumerate(order):
        x0=max(0,x0-2);y0=max(0,y0-2);x1=min(im.width,x1+2);y1=min(im.height,y1+2)
        pix=raw[y0:y1,x0:x1,:].copy()
        a=pix[:,:,3]
        yy,xx=np.where(a>18)
        foot_y=yy.max()
        foot=xx[yy>=foot_y-(40 if "village44" in str(path) and i%4==3 else 20)]
        foot_x=(foot.min()+foot.max())/2
        crop=Image.fromarray(pix).resize((round(pix.shape[1]*scale),round(pix.shape[0]*scale)),Image.Resampling.LANCZOS)
        at=(round(56-foot_x*scale),round(105-(foot_y+1)*scale))
        ax=max(1,min(N-crop.width-1,at[0]))
        if abs(ax-at[0])>5: raise ValueError(f'foot anchor drift {i}: {ax-at[0]}')
        at=(ax,at[1])
        if min(at)<0 or at[0]+crop.width>N or at[1]+crop.height>N:
          raise ValueError(f'clipped {i} {at} size {crop.size}')
        cell=Image.new('RGBA',(N,N));cell.paste(crop,at)
        a=np.array(cell);a[a[:,:,3]==0]=0
        cell=Image.fromarray(a);atlas.paste(cell,((i%4)*N,(i//4)*N))
        flat=a.reshape(-1,4);j=0;packed=bytearray()
        while j<len(flat):
            while j<len(flat) and flat[j,3]==0:j+=1
            start=j
            while j<len(flat) and flat[j,3]!=0:j+=1
            if j>start:packed+=struct.pack('<HH',start,j-start)+flat[start:j].tobytes()
        frames.append(base64.b64encode(packed).decode())
    atlas.save(target)
    return frames
if __name__=='__main__':
    source,out,js=sys.argv[1:]
    frames=compile_atlas(source,out)
    Path(js).write_text(json.dumps(frames,separators=(',',':')))
