"""Normalize two original authored creature sheets to native 112px RGBA frames.
Five gait + wind-up, committed strike, recovery per true facing; left is
mirrored right for the existing symmetric ordinary enemy runtime contract.
Only technical alpha cleanup/crop including physical bottom anchor.
"""
from pathlib import Path
from PIL import Image
from statistics import median
import sys,base64,struct,hashlib,json
import numpy as np
from scipy.ndimage import label,find_objects,binary_dilation
root=Path(__file__).parent.parent
kind=sys.argv[1];assert kind in ['cat30','aby38','fort25','fort26','fort27','fort28','nec33','nec35','nec36','aby37','aby39','aby40','cat29','cat31']
full=kind.startswith('fort') or kind in ['nec33','nec36','aby37','aby40','cat31'];rows=4 if full else 3
N=112;atlas=Image.new('RGBA',(8*N,rows*N));result=[];meta=[]
src1=Image.open(root/f'art/source-raster/{kind}-native112-motion-original.png').convert('RGBA')
src2=Image.open(root/f'art/source-raster/{kind}-native112-actions-original.png').convert('RGBA')
def components(src,cols,rows):
 # Art sheets may contain broad wings beyond an equal-width cell boundary.
 # Segment the complete alpha-connected silhouettes, preserving real wing tips
 # rather than cropping a rigid grid. No content generation/repainting.
 pixels=np.array(src);alpha=pixels[:,:,3];labels,count=label(alpha>64);sizes=np.bincount(labels.ravel());boxes=find_objects(labels)
 ids=sorted(range(1,count+1),key=lambda j:sizes[j],reverse=True)[:cols*rows]
 assert len(ids)==cols*rows and min(sizes[i] for i in ids)>1000
 assert max([sizes[j] for j in range(1,count+1) if j not in ids] or [0]) < min(sizes[i] for i in ids)*.20,('unexpected connected silhouette',cols,rows)
 def center(i,axis):b=boxes[i-1][axis];return (b.start+b.stop)/2
 ids=sorted(ids,key=lambda i:center(i,0));ordered=[]
 for ri in range(rows):ordered.extend(sorted(ids[ri*cols:(ri+1)*cols],key=lambda i:center(i,1)))
 out=[]
 for i in ordered:
  ys,xs=boxes[i-1];y0=max(0,ys.start-5);y1=min(src.height,ys.stop+5);x0=max(0,xs.start-5);x1=min(src.width,xs.stop+5)
  assert xs.start>1 and ys.start>1 and xs.stop<src.width-1 and ys.stop<src.height-1,('clipped master sprite',i)
  local=labels[y0:y1,x0:x1];mask=local==i
  # Include genuinely separate small halo shards contained in the original
  # local silhouette, never a neighbor's disconnected wing.
  for j in np.unique(local):
   if j and j not in ids and sizes[j]>=max(40,sizes[i]*.008):mask|=(local==j)
  mask=binary_dilation(mask,iterations=4);rgba=pixels[y0:y1,x0:x1].copy();rgba[:,:,3]=np.where(mask&(rgba[:,:,3]>=17),rgba[:,:,3],0);rgba[rgba[:,:,3]==0]=0
  c=Image.fromarray(rgba,'RGBA');bbox=c.getchannel('A').getbbox();assert bbox
  out.append((c.crop(bbox),(x0+bbox[0],y0+bbox[1],x0+bbox[2],y0+bbox[3])))
 return out
motion=components(src1,5,3);actions=components(src2,3,3)
# The original rear gait repeated the same raised boot. The separately authored
# corrected rear strip alternates boots, preserving weapon handedness.
if kind=='aby37':
 motion[10:15]=components(Image.open(root/'art/source-raster/aby37-native112-rear-motion-original.png').convert('RGBA'),5,1)
# Original cantor's first rear strip switched staff hand. The independently
# authored rear correction holds it anatomically left and alternates boots;
# separate matched rear ritual strip maintains exact same back crystal layout.
if kind=='cat31':
 motion[10:15]=components(Image.open(root/'art/source-raster/cat31-native112-rear-motion-original.png').convert('RGBA'),5,1)
 corrected=components(Image.open(root/'art/source-raster/cat31-native112-rear-actions-original.png').convert('RGBA'),3,1)
 oldH=actions[6][0].height
 sourceH=corrected[0][0].height
 scale=oldH/sourceH
 actions[6:9]=[(im.resize((round(im.width*scale),round(im.height*scale)),Image.Resampling.LANCZOS),(0,0,im.width,im.height)) for im,_ in corrected]

# Independently authored alternate boot in each heading repairs repeated
# one-leg poses in the initial Crown Shadow sheet. Preserve master sources,
# normalize only bounding scale. No mirrored/synthetic front or rear step.
if kind=='aby39':
 for n,orientation in [(3,'front'),(13,'rear')]:
  opposite=components(Image.open(root/f'art/source-raster/aby39-native112-{orientation}-opposite-original.png').convert('RGBA'),1,1)[0][0]
  oldH=motion[n][0].height
  opposite=opposite.resize((round(opposite.width*oldH/opposite.height),oldH),Image.Resampling.LANCZOS)
  motion[n]=(opposite,(0,0,opposite.width,opposite.height))
# The first true rear cast incorrectly switched the priest's rod hand. Use
# the separately authored corrected rear-view pose, normalized only to the
# same visible body scale as the sheet. No synthetic mirror or pose mixing.
if kind=='nec36':
 rear=components(Image.open(root/'art/source-raster/nec36-native112-rear-cast-original.png').convert('RGBA'),1,1)[0][0]
 oldH=actions[7][0].height
 rear=rear.resize((round(rear.width*oldH/rear.height),oldH),Image.Resampling.LANCZOS)
 actions[7]=(rear,(0,0,rear.width,rear.height))
left=components(Image.open(root/f'art/source-raster/{kind}-native112-left-original.png').convert('RGBA'),4,2) if full else None
for row in range(rows):
 p=left[:5] if row==3 else motion[row*5:(row+1)*5];q=left[5:] if row==3 else actions[row*3:(row+1)*3]
 # Normalize both sheets using the same body silhouette bounds, not stretched
 # separately per frame. Actions may tuck/diving or close the iris naturally.
 if kind=='cat30':
  scale1=min(84/median(z[0].height for z in p),95/max(z[0].width for z in p),99/max(z[0].height for z in p));scale2=min(82/max(z[0].height for z in q),96/max(z[0].width for z in q))
 elif kind in ['aby38','nec35']:
  scale1=min(89/median(z[0].width for z in p),74/max(z[0].height for z in p));scale2=min(89/max(z[0].width for z in q),74/max(z[0].height for z in q))
 else:
  # Infantry use independently selected logical drawing scale with a believable
  # body-height/foot anchor, diverse width from authored anatomy/equipment.
  target=81 if kind in ['aby37','cat29']  else 82 if kind in ['aby39','aby40','cat31'] else 90 if kind=='fort28' else 87 if kind=='nec36' else 85 if kind in ['fort25','fort26','nec33'] else 83
  scale1=min(target/median(z[0].height for z in p),100/max(z[0].width for z in p),98/max(z[0].height for z in p));scale2=min(target/q[0][0].height,100/max(z[0].width for z in q),98/max(z[0].height for z in q))
  if row==3:scale1=scale2=min(scale1,scale2)
 group=[(*z,scale1) for z in p]+[(*z,scale2) for z in q]
 for col,(im,box,scale) in enumerate(group):
  w,h=round(im.width*scale),round(im.height*scale);assert w<=104 and h<=99 and w>20 and h>20,(row,col,w,h)
  im=im.resize((w,h),Image.Resampling.LANCZOS);x=(N-w)//2;y=103-h
  tile=Image.new('RGBA',(N,N));tile.paste(im,(x,y));rgba=bytearray(tile.tobytes())
  for i in range(0,len(rgba),4):
   if rgba[i+3]==0:rgba[i:i+4]=b'\0\0\0\0'
  tile=Image.frombytes('RGBA',(N,N),bytes(rgba));atlas.paste(tile,(col*N,row*N))
  b=tile.getchannel('A').point(lambda n:255 if n>16 else 0).getbbox();assert 101<=b[3]<=104,(row,col,b)
  raw=bytearray();i=0
  while i<N*N:
   skip=rgba[4*i+3]==0;j=i+1
   while j<N*N and j-i<32767 and (rgba[4*j+3]==0)==skip:j+=1
   raw.extend(struct.pack('<H',(j-i)|(32768 if skip else 0)))
   if not skip:raw.extend(rgba[4*i:4*j])
   i=j
  digest=hashlib.sha256(rgba).hexdigest();result.append([digest,base64.b64encode(raw).decode()]);meta.append({'row':row,'col':col,'bbox':b,'sha256':digest})
assert len(set(q[0] for q in result))==rows*8
atlas.save(root/f'art/source-raster/{kind}-native112-v2-atlas.png',compress_level=9)
(root/f'art/source-raster/{kind}-native112-v2-manifest.json').write_text(json.dumps(meta,indent=2)+'\n')
name={'cat30':'ChoirGargoyleArt','aby38':'AbyssEyeArt','fort25':'CharcoalLegionaryArt','fort26':'SiegeCrossbowArt','fort27':'AshSmithArt','fort28':'CinderBannerArt','nec33':'SarcophagusGuardArt','nec35':'BurialScarabArt','nec36':'TombPriestArt','aby37':'ObsidianKnightArt','aby39':'CrownShadowArt','aby40':'AbyssHeraldArt','cat29':'SilentMonkArt','cat31':'GlassCantorArt'}[kind];filename={'cat30':'choir-gargoyle-art','aby38':'abyss-eye-art','fort25':'charcoal-legionary-art','fort26':'siege-crossbow-art','fort27':'ash-smith-art','fort28':'cinder-banner-art','nec33':'sarcophagus-guard-art','nec35':'burial-scarab-art','nec36':'tomb-priest-art','aby37':'obsidian-knight-art','aby39':'crown-shadow-art','aby40':'abyss-herald-art','cat29':'silent-monk-art','cat31':'glass-cantor-art'}[kind];js='''// GRIMBORN | Original authored native-alpha creature poses, ordinary species only.
// Five motion poses + warning, actual strike and recovery. No gameplay changes.
const __NAME__=(()=>{
 const N=112,packed=__DATA__,cache=new Map(),walk=[0,1,2,3,4,0];
 function slot(dir,frame,action){const row=__FULL__?dir:dir===0?0:dir===2?2:1;return row*8+(action===1?5:action===2?(frame>=4?7:6):walk[frame]);}
 function sprite(dir=0,frame=0,action=0){
  dir=((dir%4)+4)%4;const id=slot(dir,((frame%6)+6)%6,Math.max(0,Math.min(2,action|0))),mirror=!__FULL__&&dir===3,key=id+":"+mirror;if(cache.has(key))return cache.get(key);
  const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),im=g.createImageData(N,N),raw=atob(packed[id][1]);let i=0,px=0;
  while(i<raw.length){const count=raw.charCodeAt(i++)|(raw.charCodeAt(i++)<<8),n=(count&32767)*4;if(count&32768){px+=n;continue;}for(let j=0;j<n;j++,px++){const dst=mirror?(Math.floor(px/4/N)*N+(N-1-Math.floor(px/4)%N))*4+px%4:px;im.data[dst]=raw.charCodeAt(i++);}}
  if(px!==N*N*4)throw Error('Native creature alpha damaged');g.putImageData(im,0,0);cache.set(key,cv);return cv;
 }
 return Object.freeze({N,sprite,slot,cacheSize:()=>cache.size,sourceDigest:id=>packed[id]?.[0]});
})();
'''.replace('__NAME__',name).replace('__FULL__','true' if full else 'false').replace('__DATA__',json.dumps(result,separators=(',',':')))
(root/f'src/{filename}.js').write_text(js)
print(f'PASS {kind}: {rows*8} unique 112px RGBA poses, {rows} true directions'+('' if full else ' + mirrored fourth'))
