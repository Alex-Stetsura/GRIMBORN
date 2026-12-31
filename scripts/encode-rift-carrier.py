from pathlib import Path
from PIL import Image
from scipy import ndimage as ndi
import numpy as np, json,base64,struct,zlib,hashlib,statistics
root=Path(__file__).resolve().parents[1];src=out=root/'art/source-raster'
names={k:f'aby59-{k}-original.png' for k in ('body','action','props')}
def getparts(tag,cols,rows):
 a=np.array(Image.open(src/names[tag]).convert('RGBA'));r,g,b=[a[:,:,i].astype('int') for i in range(3)];a[(g>r+22)&(g>b+22)]=0
 lab,n=ndi.label(a[:,:,3]>64);count=np.bincount(lab.flatten());bs=ndi.find_objects(lab);ids=sorted(range(1,n+1),key=lambda j:count[j],reverse=True)[:cols*rows];assert len(ids)==cols*rows and max([count[j] for j in range(1,n+1) if j not in ids] or [0])<min(count[j] for j in ids)*.06
 ids.sort(key=lambda i:(bs[i-1][0].start+bs[i-1][0].stop)/2);ids=sum([sorted(ids[i*cols:(i+1)*cols],key=lambda j:(bs[j-1][1].start+bs[j-1][1].stop)/2) for i in range(rows)],[])
 parts=[]
 for i in ids:
  y,x=bs[i-1];y0=max(0,y.start-3);x0=max(0,x.start-3);y1=min(a.shape[0],y.stop+3);x1=min(a.shape[1],x.stop+3);d=a[y0:y1,x0:x1,:].copy();mask=ndi.binary_dilation(lab[y0:y1,x0:x1]==i,iterations=2);d[:,:,3]=np.where(mask&(d[:,:,3]>=8),d[:,:,3],0);core=ndi.binary_erosion(d[:,:,3]>=64,iterations=2)&(d[:,:,3]>=205);d[:,:,3][core]=255;d[d[:,:,3]==0]=0;im=Image.fromarray(d,'RGBA');parts.append(im.crop(im.getchannel('A').getbbox()))
 return parts
body=getparts('body',8,4);actions=getparts('action',2,3);props=getparts('props',3,1)
ratio=statistics.median(body[i].height for i in [0,8,16])/statistics.median(actions[i].height for i in [0,2,4]);print('ratio',ratio)
corrected=[6,7,22,23,14,15]
for i,j in enumerate(corrected):
 p=actions[i];body[j]=p.resize((round(p.width*ratio),round(p.height*ratio)),Image.Resampling.LANCZOS)
sets={'body':body,'props':props};meta={};packed={}
for tag,parts in sets.items():
 N=192 if tag=='body' else 128;cols=8 if tag=='body' else 3;rows=(len(parts)+cols-1)//cols;k=min(1.,175/max(p.height for p in parts),184/max(p.width for p in parts)) if tag=='body' else 1;atlas=Image.new('RGBA',(cols*N,rows*N));manifest=[];data=[]
 for i,p in enumerate(parts):
  scale=k if tag=='body' else min(1,112/max(p.size));w,h=round(p.width*scale),round(p.height*scale);p=p.resize((w,h),Image.Resampling.LANCZOS);cell=Image.new('RGBA',(N,N));y=N-9-h if tag=='body' else (N-h)//2;x=(N-w)//2;cell.paste(p,(x,y));a=np.array(cell);a[a[:,:,3]==0]=0;cell=Image.fromarray(a,'RGBA');atlas.paste(cell,(i%cols*N,i//cols*N));flat=a.reshape(-1,4);raw=bytearray();j=0
  while j<len(flat):
   while j<len(flat) and flat[j,3]==0:j+=1
   z=j
   while j<len(flat) and flat[j,3]!=0:j+=1
   if j>z:raw+=struct.pack('<HH',z,j-z)+flat[z:j].tobytes()
  sha=hashlib.sha256(a.tobytes()).hexdigest();manifest.append({'slot':i,'bbox':cell.getchannel('A').getbbox(),'scale':scale*(ratio if tag=='body' and i in corrected else 1),'source':'action' if tag=='body' and i in corrected else tag,'sha256':sha,'rawSpanSHA256':hashlib.sha256(raw).hexdigest()});data.append(base64.b64encode(zlib.compress(raw,9)).decode())
 assert len(set(m['sha256'] for m in manifest))==len(parts);atlas.save(out/f'aby59-{tag}-native{N}-atlas.png');meta[tag]={'size':N,'frames':manifest};packed[tag]=data
(out/'aby59-native-manifest.json').write_text(json.dumps({'sources':{k:{'path':f'aby59-{k}-original.png','sha256':hashlib.sha256((src/v).read_bytes()).hexdigest()} for k,v in names.items()},'atlases':meta},indent=2)+'\n')
js='''// GRIMBORN | independent native stone carrier, two ring props and shard.\nconst RiftCarrierArt=(()=>{const packs=__DATA__,cache=new Map();function decode(tag,i){const N=tag==='body'?192:128,key=tag+':'+i;if(cache.has(key))return cache.get(key);const data=window.fflate?.unzlibSync(Uint8Array.from(atob(packs[tag][i]),ch=>ch.charCodeAt(0)));if(!data)throw Error('Rift art decoder unavailable');const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),im=g.createImageData(N,N);let k=0;while(k<data.length){const a=data[k]+(data[k+1]<<8),n=data[k+2]+(data[k+3]<<8);k+=4;const end=k+n*4;if(!n||end>data.length||a+n>N*N)throw Error('Rift art corrupt');im.data.set(data.subarray(k,end),a*4);k=end;}g.putImageData(im,0,0);cache.set(key,cv);return cv;}return Object.freeze({sprite:(d=0,s=0)=>decode('body',((d%4+4)%4)*8+((s%8+8)%8)),prop:(i=0)=>decode('props',Math.max(0,Math.min(2,i|0))),cacheSize:()=>cache.size});})();\n'''
(root/'src'/'rift-carrier-art.js').write_text(js.replace('__DATA__',json.dumps(packed,separators=(',',':'))));print('PASS',[(k,len(v['frames']),v['frames'][0]['scale']) for k,v in meta.items()])
