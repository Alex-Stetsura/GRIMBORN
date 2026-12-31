from PIL import Image,ImageDraw
from scipy import ndimage as ndi
from pathlib import Path
import numpy as np, base64, json, struct, hashlib,zlib
root=Path(__file__).resolve().parents[1]
out=root/'art/source-raster'
sources={tag:out/f'cat57-{tag}-original.png' for tag in ('body','gateH','gateV')}
def matte(im):
 a=np.array(im.convert('RGBA'));r,g,b=[a[:,:,i].astype('int') for i in range(3)];m=(g>r+22)&(g>b+22);a[:,:,3]=np.where(m,0,255);a[m]=0;return a
def extract(src,cols,rows,onlyTop=False):
 raw=matte(Image.open(src));s=raw[:,:,3]>96;labels,n=ndi.label(s);boxes=ndi.find_objects(labels);sizes=np.bincount(labels.flatten());count=cols*rows
 ids=sorted(range(1,n+1),key=lambda j:sizes[j],reverse=True)[:count];assert len(ids)==count
 assert max([sizes[j] for j in range(1,n+1) if j not in ids] or [0])<min(sizes[j] for j in ids)*.06
 def center(j,k):b=boxes[j-1][k];return (b.start+b.stop)/2
 ids.sort(key=lambda j:center(j,0));order=[]
 for d in range(rows):order+=sorted(ids[d*cols:(d+1)*cols],key=lambda j:center(j,1))
 parts=[]
 for j in order[:cols] if onlyTop else order:
  ys,xs=boxes[j-1];core=labels[ys,xs]==j;a=raw[ys,xs,:].copy();# preserve holes in grille; background already transparent
  a[:,:,3]=np.where(core,255,0);a[a[:,:,3]==0]=0
  im=Image.fromarray(a,'RGBA');parts.append(im.crop(im.getchannel('A').getbbox()))
 return parts
sets={'body':extract(sources['body'],8,4),'gateH':extract(sources['gateH'],3,2,True),'gateV':extract(sources['gateV'],3,1)}
meta={};packed={}
for tag,parts in sets.items():
 N=192;cols=8 if tag=='body' else 3;rows=(len(parts)+cols-1)//cols;k=min(1.,175/max(p.width for p in parts),175/max(p.height for p in parts))
 atlas=Image.new('RGBA',(cols*N,rows*N));frames=[];data=[]
 for i,p in enumerate(parts):
  d,f=divmod(i,cols);w,h=round(p.width*k),round(p.height*k);p=p.resize((w,h),Image.Resampling.LANCZOS);cell=Image.new('RGBA',(N,N));cell.paste(p,((N-w)//2,N-9-h));a=np.array(cell);a[a[:,:,3]<4]=0;cell=Image.fromarray(a);atlas.paste(cell,(f*N,d*N));flat=a.reshape(-1,4);b=bytearray();j=0
  while j<len(flat):
   while j<len(flat) and flat[j,3]==0:j+=1
   z=j
   while j<len(flat) and flat[j,3]!=0:j+=1
   if j>z:b.extend(struct.pack('<HH',z,j-z));b.extend(flat[z:j].tobytes())
  bbox=cell.getchannel('A').getbbox();assert bbox[0]>0 and bbox[1]>0 and bbox[2]<N and bbox[3]<N
  frames.append(dict(direction=d,slot=f,bbox=bbox,scale=k,sha256=hashlib.sha256(a.tobytes()).hexdigest()));data.append(base64.b64encode(zlib.compress(b,9)).decode())
 assert len(set(m['sha256'] for m in frames))==len(parts)
 atlas.save(out/f'cat57-{tag}-native192-atlas.png')
 meta[tag]={'source':sources[tag].name,'sourceSHA256':hashlib.sha256(sources[tag].read_bytes()).hexdigest(),'size':N,'frames':frames};packed[tag]=data
(out/'cat57-native-manifest.json').write_text(json.dumps(meta,indent=2)+'\n')
js="// GRIMBORN | Genuine independent body and horizontal/vertical gate frames.\nconst ChoirGateArt=(()=>{\n const packs=__DATA__,cache=new Map();\n function decode(tag,d,s){const N=192,cols=tag==='body'?8:3;d=tag==='body'?((d%4)+4)%4:0;s=Math.max(0,Math.min(cols-1,s|0));const key=tag+':'+(d*cols+s);if(cache.has(key))return cache.get(key);\n const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),im=g.createImageData(N,N),raw=window.fflate.unzlibSync(Uint8Array.from(atob(packs[tag][d*cols+s]),c=>c.charCodeAt(0)));let p=0;while(p<raw.length){const k=raw[p]+256*raw[p+1],n=raw[p+2]+256*raw[p+3];p+=4;const end=p+n*4;if(!n||k+n>N*N||end>raw.length)throw Error('Choir gate atlas corrupt');im.data.set(raw.subarray(p,end),k*4);p=end;}g.putImageData(im,0,0);cache.set(key,cv);return cv;}\n return Object.freeze({sprite:(d,s)=>decode('body',d,s),gate:(horizontal,s)=>decode(horizontal?'gateH':'gateV',0,s),cacheSize:()=>cache.size});\n})();\n"
(root/'src/choir-gate-art.js').write_text(js.replace('__DATA__',json.dumps(packed,separators=(',',':'))))
print(json.dumps({tag:{'frames':len(v['frames']),'bbox':[x['bbox'] for x in v['frames'][-3:]],'scale':v['frames'][0]['scale']} for tag,v in meta.items()}))
