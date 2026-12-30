"""Original authored chariot poses, technical alpha cleanup/crop & normalization.
No color repaint or generated interpolation. Match old 59 logical display and bottom anchor.
"""
from pathlib import Path
from PIL import Image
from statistics import median
import base64,struct,hashlib,json
root=Path(__file__).parent.parent
src1=Image.open(root/'art/source-raster/nec34-native112-motion-original.png').convert('RGBA')
src2=Image.open(root/'art/source-raster/nec34-native112-actions-original.png').convert('RGBA')
N=112;atlas=Image.new('RGBA',(8*N,4*N));result=[];meta=[]
def cell(src,cols,rows,ri,ci):
 c=src.crop((ci*src.width//cols,ri*src.height//rows,(ci+1)*src.width//cols,(ri+1)*src.height//rows))
 # Rendered alpha background may contain near-invisible noise, clear only <17.
 a=c.getchannel('A'); c.putalpha(a.point(lambda n:0 if n<17 else n));
 box=c.getchannel('A').getbbox(); assert box and box[0]>=3 and box[1]>=3 and box[2]<=c.width-3 and box[3]<=c.height-3,(ri,ci,box,c.size)
 low=c.getchannel('A').crop((0,box[1]+int((box[3]-box[1])*.60),c.width,box[3])).getbbox(); assert low
 pivot=(low[0]+low[2])/2
 return (c.crop(box),box,pivot-box[0])
for row in range(4):
 prior=[cell(src1,6,4,row,j) for j in range(4)]
 more=[cell(src2,4,4,row,j) for j in range(4)]
 # Source sheets have different object magnifications. Keep stable world
 # scale across authored phases using grounded idle silhouette heights.
 s1=83/median(z[0].height for z in prior);s2=83/more[0][0].height
 combined=[(*z,s1) for z in prior]+[(*z,s2) for z in more]
 # Apply same additional row-scale if an outstretched weapon would clip.
 maxspan=max(max(pivot,im.width-pivot)*scale for im,box,pivot,scale in combined)
 factor=min(1,51/maxspan,99/max(im.height*scale for im,box,pivot,scale in combined))
 for col,(im,box,pivot,scale) in enumerate(combined):
  scale*=factor;w,h=round(im.width*scale),round(im.height*scale)
  assert w>20 and h>35
  im=im.resize((w,h),Image.Resampling.LANCZOS);x=round(N/2-pivot*scale);y=103-h
  assert x>=3 and x+w<=109 and y>=3,(row,col,x,y,w,h)
  tile=Image.new('RGBA',(N,N));tile.paste(im,(x,y));rgba=bytearray(tile.tobytes())
  for i in range(0,len(rgba),4):
   if rgba[i+3]==0:rgba[i:i+4]=b'\0\0\0\0'
  tile=Image.frombytes('RGBA',(N,N),bytes(rgba));atlas.paste(tile,(col*N,row*N))
  visible=tile.getchannel('A').point(lambda n:255 if n>16 else 0).getbbox();assert 101<=visible[3]<=104,(row,col,visible)
  raw=bytearray();i=0;total=N*N
  while i<total:
   skip=rgba[4*i+3]==0;j=i+1
   while j<total and j-i<32767 and (rgba[4*j+3]==0)==skip:j+=1
   raw.extend(struct.pack('<H',(j-i)|(32768 if skip else 0)))
   if not skip:raw.extend(rgba[4*i:4*j])
   i=j
  digest=hashlib.sha256(rgba).hexdigest();result.append([digest,base64.b64encode(raw).decode()]);meta.append({'row':row,'col':col,'bbox':visible,'sha256':digest})
assert len(set(q[0] for q in result))==32
atlas.save(root/'art/source-raster/nec34-native112-v2-atlas.png',compress_level=9)
(root/'art/source-raster/nec34-native112-v2-manifest.json').write_text(json.dumps(meta,indent=2)+'\n')
js='''// GRIMBORN | Original 32 authored native-alpha bone chariot poses (ordinary type 34 only).
// Authored rolling poses + warning, committed strike and recovery. No gameplay changes.
const BoneChariotArt=(()=>{
 const N=112,packed=__DATA__,cache=[];
 const walk=[0,1,2,3,4,3];
 function slot(dir,frame,action){return dir*8+(action===1?5:action===2?(frame>=4?7:6):walk[frame]);}
 function sprite(dir=0,frame=0,action=0){
  const id=slot(((dir%4)+4)%4,((frame%6)+6)%6,Math.max(0,Math.min(2,action|0)));if(cache[id])return cache[id];
  const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),im=g.createImageData(N,N),raw=atob(packed[id][1]);let i=0,px=0;
  while(i<raw.length){const count=raw.charCodeAt(i++)|(raw.charCodeAt(i++)<<8),n=(count&32767)*4;if(count&32768){px+=n;continue;}for(let j=0;j<n;j++)im.data[px++]=raw.charCodeAt(i++);}
  if(px!==N*N*4)throw Error('Bone chariot native alpha damaged');g.putImageData(im,0,0);cache[id]=cv;return cv;
 }
 return Object.freeze({N,sprite,slot,cacheSize:()=>cache.filter(Boolean).length,sourceDigest:id=>packed[id]?.[0]});
})();
'''.replace('__DATA__',json.dumps(result,separators=(',',':')))
(root/'src/bone-chariot-art.js').write_text(js)
print('PASS 32 independently authored RGBA body cells, five roll positions + wind/strike/recovery')
