from PIL import Image
from scipy import ndimage as ndi
import numpy as np, json,base64,struct,zlib,hashlib
from pathlib import Path
root=Path(__file__).resolve().parents[1]
src=out=root/'art/source-raster'
names={tag:f'crypt58-{tag}-original.png' for tag in ('caged','freed','corrected','shell')}
def matte(im):
 a=np.array(im.convert('RGBA'));r,g,b=[a[:,:,i].astype('int') for i in range(3)];m=(g>r+22)&(g>b+22);a[:,:,3]=np.where(m,0,255);a[m]=0;return a
def cropgrid(name,cols,rows):
 im=Image.open(src/names[name]);w,h=im.size;parts=[]
 for d in range(rows):
  for i in range(cols):
   tile=Image.fromarray(matte(im.crop((round(i*w/cols),round(d*h/rows),round((i+1)*w/cols),round((d+1)*h/rows)))),'RGBA');bbox=tile.getchannel('A').getbbox();assert bbox
   parts.append(tile.crop(bbox))
 return parts
def components(name,cols,rows):
 a=matte(Image.open(src/names[name]));lab,n=ndi.label(a[:,:,3]>96);sz=np.bincount(lab.flatten());bs=ndi.find_objects(lab);ids=sorted(range(1,n+1),key=lambda j:sz[j],reverse=True)[:cols*rows]
 assert len(ids)==cols*rows and max([sz[j] for j in range(1,n+1) if j not in ids] or [0])<min(sz[j] for j in ids)*.06
 ids.sort(key=lambda j:(bs[j-1][0].start+bs[j-1][0].stop)/2);order=[]
 for d in range(rows):order+=sorted(ids[d*cols:(d+1)*cols],key=lambda j:(bs[j-1][1].start+bs[j-1][1].stop)/2)
 result=[]
 for j in order:
  y,x=bs[j-1];core=lab[y,x]==j;m=a[y,x].copy();m[:,:,3]=np.where(core,255,0);m[m[:,:,3]==0]=0;result.append(Image.fromarray(m,'RGBA'))
 return result
caged=cropgrid('caged',8,4);freed=components('freed',8,4);corrected=cropgrid('corrected',2,2)
# Match head/torso scale of independently corrected front/up action cells.
ratio=.34
corrected=[im.resize((round(im.width*ratio),round(im.height*ratio)),Image.Resampling.LANCZOS) for im in corrected]
# Preserve exact original primary poses; substitute only front/back action cells.
for ix,im in zip([6,7,22,23],corrected):freed[ix]=im
shell=Image.fromarray(matte(Image.open(src/names['shell'])),'RGBA');shell=shell.crop(shell.getchannel('A').getbbox())
sets={'caged':caged,'freed':freed,'shell':[shell]};manifest={};packed={}
for tag,parts in sets.items():
 N=128 if tag=='shell' else 192;limit=112 if tag=='shell' else 175;cols=1 if tag=='shell' else 8;rows=(len(parts)+cols-1)//cols;k=min(1.,limit/max(i.width for i in parts),limit/max(i.height for i in parts));atlas=Image.new('RGBA',(cols*N,rows*N));frames=[];data=[]
 for i,p in enumerate(parts):
  d,f=divmod(i,cols);w,h=round(p.width*k),round(p.height*k);p=p.resize((w,h),Image.Resampling.LANCZOS);cell=Image.new('RGBA',(N,N));y=N-(8 if tag=='shell' else 9)-h;cell.paste(p,((N-w)//2,y));a=np.array(cell);a[a[:,:,3]<4]=0;cell=Image.fromarray(a);atlas.paste(cell,(f*N,d*N));flat=a.reshape(-1,4);b=bytearray();j=0
  while j<len(flat):
   while j<len(flat) and flat[j,3]==0:j+=1
   z=j
   while j<len(flat) and flat[j,3]!=0:j+=1
   if j>z:b.extend(struct.pack('<HH',z,j-z));b.extend(flat[z:j].tobytes())
  bbox=cell.getchannel('A').getbbox();assert bbox[0]>0 and bbox[1]>0 and bbox[2]<N and bbox[3]<N
  frames.append(dict(direction=d,slot=f,bbox=bbox,scale=k*(ratio if tag=='freed' and i in [6,7,22,23] else 1),source='corrected' if tag=='freed' and i in [6,7,22,23] else tag,sha256=hashlib.sha256(a.tobytes()).hexdigest()));data.append(base64.b64encode(zlib.compress(b,9)).decode())
 assert len(set(m['sha256'] for m in frames))==len(parts)
 atlas.save(out/f'crypt58-{tag}-native{N}-atlas.png');manifest[tag]={'size':N,'frames':frames};packed[tag]=data
(out/'crypt58-native-manifest.json').write_text(json.dumps({'sources':{k:{'path':v,'sha256':hashlib.sha256((src/v).read_bytes()).hexdigest()} for k,v in names.items()},'atlases':manifest},indent=2)+'\n')
js="// GRIMBORN | genuine two forms and physical broken cage.\nconst BonePrisonerArt=(()=>{\n const packs=__DATA__,cache=new Map();\n function decode(tag,d,s){const N=tag==='shell'?128:192,cols=tag==='shell'?1:8;d=tag==='shell'?0:((d%4)+4)%4;s=Math.max(0,Math.min(cols-1,s|0));const key=tag+':'+(d*cols+s);if(cache.has(key))return cache.get(key);\n const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),im=g.createImageData(N,N),raw=window.fflate.unzlibSync(Uint8Array.from(atob(packs[tag][d*cols+s]),c=>c.charCodeAt(0)));let p=0;while(p<raw.length){const k=raw[p]+256*raw[p+1],n=raw[p+2]+256*raw[p+3];p+=4;const end=p+n*4;if(!n||k+n>N*N||end>raw.length)throw Error('Bone Prisoner atlas corrupt');im.data.set(raw.subarray(p,end),k*4);p=end;}g.putImageData(im,0,0);cache.set(key,cv);return cv;}\n return Object.freeze({sprite:(freed,d,s)=>decode(freed?'freed':'caged',d,s),shell:()=>decode('shell',0,0),cacheSize:()=>cache.size});\n})();\n"
(root/'src/bone-prisoner-art.js').write_text(js.replace('__DATA__',json.dumps(packed,separators=(',',':'))))
print(json.dumps({tag:{'frames':len(v['frames']),'bbox':[x['bbox'] for x in v['frames'][:8]],'scale':v['frames'][0]['scale']} for tag,v in manifest.items()}))
