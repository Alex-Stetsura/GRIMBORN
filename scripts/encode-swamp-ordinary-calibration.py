"""Lossless native-alpha normalization of ORIGINAL approved swamp art.
Only extract isolated poses, remove low-alpha background from source,
normalize opaque body coverage, resize uniformly, and anchor feet.
No pose mirror or synthetic pose interpolation."""
from pathlib import Path
from PIL import Image
from scipy.ndimage import label,find_objects,binary_dilation,binary_erosion,binary_fill_holes
from statistics import median
import numpy as np,sys,json,base64,struct,hashlib
root=Path(__file__).parent.parent
kind=sys.argv[1];assert kind in ['swamp22','swamp24'];N=112
module={'swamp22':'SwampTrapperArt','swamp24':'SwampWitchArt'}[kind]
filename={'swamp22':'swamp-trapper-art','swamp24':'swamp-witch-art'}[kind]
def components(src,cols,rows):
 pixels=np.array(src);alpha=pixels[:,:,3];labels,count=label(alpha>96);sizes=np.bincount(labels.ravel());boxes=find_objects(labels)
 ids=sorted(range(1,count+1),key=lambda j:sizes[j],reverse=True)[:cols*rows]
 assert len(ids)==cols*rows and min(sizes[i] for i in ids)>1000
 def center(i,axis):b=boxes[i-1][axis];return (b.start+b.stop)/2
 ids=sorted(ids,key=lambda i:center(i,0));ordered=[]
 for ri in range(rows):ordered.extend(sorted(ids[ri*cols:(ri+1)*cols],key=lambda i:center(i,1)))
 out=[]
 for i in ordered:
  ys,xs=boxes[i-1];y0=max(0,ys.start-4);y1=min(src.height,ys.stop+4);x0=max(0,xs.start-4);x1=min(src.width,xs.stop+4)
  assert xs.start>1 and ys.start>1 and xs.stop<src.width-1 and ys.stop<src.height-1,('clipped sprite',i)
  local=labels[y0:y1,x0:x1];core=local==i;mask=binary_dilation(core,iterations=3)
  rgba=pixels[y0:y1,x0:x1].copy()
  # Low-alpha noise outside the actual connected solid body is discarded.
  # Interior body alpha is material opacity, not a ghost; preserve source RGB.
  solid=binary_erosion(binary_fill_holes(core),iterations=2)
  rgba[:,:,3]=np.where(mask&(rgba[:,:,3]>=17),rgba[:,:,3],0)
  rgba[:,:,3]=np.where(solid,255,rgba[:,:,3]);rgba[rgba[:,:,3]==0]=0
  im=Image.fromarray(rgba,'RGBA');bbox=im.getchannel('A').getbbox();out.append((im.crop(bbox),(x0+bbox[0],y0+bbox[1],x0+bbox[2],y0+bbox[3])))
 return out
M=components(Image.open(root/f'art/source-raster/{kind}-native112-motion-original.png').convert('RGBA'),5,4)
actionCols=4 if kind=='swamp22' else 3
Q=components(Image.open(root/f'art/source-raster/{kind}-native112-actions-original.png').convert('RGBA'),actionCols,4)
atlas=Image.new('RGBA',(8*N,4*N));result=[];meta=[]
# Every slot is a distinct original pose. If front/back gait source
# does not truly alternate, reject and regenerate rather than mirror.
for row in range(4):
 m=M[row*5:row*5+5];q=Q[row*actionCols:row*actionCols+actionCols]
 refs=[('motion',i) for i in range(5)]+[('action',i) for i in range(3)]
 if kind=='swamp22' and row==0:refs=[('motion',0),('motion',1),('motion',2),('action',3),('action',2),('action',0),('action',1),('motion',3)]
 if kind=='swamp22' and row==2:refs=[('motion',0),('motion',1),('motion',2),('motion',4),('action',3),('action',0),('action',1),('action',2)]
 # Shared row scaling across authored standing frames, separate source sheet
 # physical scale inferred from its standing recovery. The lunge retains its
 # original foreshortening and wider, lower profile.
 sm=87/median(z[0].height for z in m);sq=87/q[2][0].height
 for col,(source,k) in enumerate(refs):
  im,bbox=(m if source=='motion' else q)[k];scale=sm if source=='motion' else sq
  scale=min(scale,102/im.width,99/im.height);w,h=round(im.width*scale),round(im.height*scale)
  assert 26<=w<=102 and 50<=h<=99,(row,col,w,h)
  im=im.resize((w,h),Image.Resampling.LANCZOS);tile=Image.new('RGBA',(N,N));tile.paste(im,((N-w)//2,103-h))
  arr=np.array(tile);arr[arr[:,:,3]<=3]=0;tile=Image.fromarray(arr,'RGBA');rgba=tile.tobytes();atlas.paste(tile,(col*N,row*N))
  b=tile.getchannel('A').point(lambda n:255 if n>16 else 0).getbbox();assert 101<=b[3]<=104
  raw=bytearray();i=0
  while i<N*N:
   skip=rgba[4*i+3]==0;j=i+1
   while j<N*N and j-i<32767 and (rgba[4*j+3]==0)==skip:j+=1
   raw.extend(struct.pack('<H',(j-i)|(32768 if skip else 0)))
   if not skip:raw.extend(rgba[i*4:j*4])
   i=j
  digest=hashlib.sha256(rgba).hexdigest();result.append([digest,base64.b64encode(raw).decode()]);meta.append({'row':row,'col':col,'source':source,'sourceCell':k,'sourceBounds':bbox,'bbox':b,'sha256':digest})
assert len(set(q[0] for q in result))==32
atlas.save(root/f'art/source-raster/{kind}-native112-v2-atlas.png',compress_level=9)
(root/f'art/source-raster/{kind}-native112-v2-manifest.json').write_text(json.dumps(meta,indent=2)+'\n')
js='''// GRIMBORN | Original calibrated swamp species: 32 native alpha poses.
// Four independent directions, five gait + anticipation, lunge and recovery.
const __MODULE__=(()=>{
 const N=112,packed=__DATA__,cache=new Map(),walk=[0,1,2,3,4,0];
 function slot(dir,frame,action){return dir*8+(action===1?5:action===2?(frame>=4?7:6):walk[frame]);}
 function sprite(dir=0,frame=0,action=0){
  dir=((dir%4)+4)%4;const id=slot(dir,((frame%6)+6)%6,Math.max(0,Math.min(2,action|0)));if(cache.has(id))return cache.get(id);
  const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),im=g.createImageData(N,N),raw=atob(packed[id][1]);let i=0,px=0;
  while(i<raw.length){const count=raw.charCodeAt(i++)|(raw.charCodeAt(i++)<<8),n=(count&32767)*4;if(count&32768){px+=n;continue;}for(let j=0;j<n;j++,px++)im.data[px]=raw.charCodeAt(i++);}
  if(px!==N*N*4)throw Error('Native swamp alpha damaged');g.putImageData(im,0,0);cache.set(id,cv);return cv;
 }
 return Object.freeze({N,sprite,slot,cacheSize:()=>cache.size,sourceDigest:id=>packed[id]?.[0]});
})();
'''.replace('__DATA__',json.dumps(result,separators=(',',':'))).replace('__MODULE__',module)
(root/f'src/{filename}.js').write_text(js)
print(f'PASS {kind}: 32 unique independent native 112px RGBA poses')
