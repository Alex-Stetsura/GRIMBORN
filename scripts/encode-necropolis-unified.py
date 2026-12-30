"""Regenerate only independently authored Necropolis species 33,36,51,52.
No other sprite IDs modified. Native 112px (33/36), native 128px (51/52).
Preserve exact legacy action-slot contract; lossless existing browser formats.
"""
import base64,hashlib,json,struct,sys,zlib
from pathlib import Path
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
root=Path(__file__).resolve().parents[1]
src=root/'art/source-raster'
targetH={33:87,36:86,51:112,52:109}
names={33:'sarcophagus-guard-art',36:'tomb-priest-art'}
def silhouettes(path,cols):
 raw=np.array(Image.open(path).convert('RGBA'));labels,n=ndi.label(raw[:,:,3]>64);sizes=np.bincount(labels.flatten());boxes=ndi.find_objects(labels)
 ids=sorted(range(1,n+1),key=lambda j:sizes[j],reverse=True)[:cols*4]
 assert len(ids)==cols*4 and min(sizes[i] for i in ids)>1000
 remain=[sizes[j] for j in range(1,n+1) if j not in ids];assert max(remain or [0])<min(sizes[i] for i in ids)*.2
 def center(i,axis):b=boxes[i-1][axis];return (b.start+b.stop)/2
 ids.sort(key=lambda i:center(i,0));order=[]
 for r in range(4):order+=sorted(ids[r*cols:(r+1)*cols],key=lambda i:center(i,1))
 out=[]
 for i in order:
  y,x=boxes[i-1];y0=max(0,y.start-4);y1=min(raw.shape[0],y.stop+4);x0=max(0,x.start-4);x1=min(raw.shape[1],x.stop+4)
  rgba=raw[y0:y1,x0:x1,:].copy();local=labels[y0:y1,x0:x1];mask=ndi.binary_dilation(local==i,iterations=3)
  rgba[:,:,3]=np.where(mask&(rgba[:,:,3]>=8),rgba[:,:,3],0);rgba[rgba[:,:,3]==0]=0
  im=Image.fromarray(rgba,'RGBA');b=im.getchannel('A').getbbox();out.append(im.crop(b))
 return out

def normalise(id):
 late=id>=50;cols=4 if late else 8;N=128 if late else 112
 ordered=silhouettes(src/f'nec{id}-unified-original.png',cols)
 # Native late art stores slot-major, all other modules face-major.
 if late:ordered=[ordered[d*4+f] for f in range(4) for d in range(4)]
 scale=min(targetH[id]/max(z.height for z in ordered),(N-8)/max(z.width for z in ordered))
 atlas=Image.new('RGBA',(N*cols,N*4));data=[];meta=[];rawdig=[]
 for i,z in enumerate(ordered):
  z=z.resize((round(z.width*scale),round(z.height*scale)),Image.Resampling.LANCZOS)
  tile=Image.new('RGBA',(N,N));y=(N-6 if late else 103)-z.height;x=(N-z.width)//2;tile.paste(z,(x,y))
  a=np.array(tile);a[a[:,:,3]==0]=0;tile=Image.fromarray(a);alpha=tile.getchannel('A').point(lambda k:255 if k>16 else 0);bbox=alpha.getbbox()
  assert bbox[0]>0 and bbox[2]<N and bbox[1]>0 and (N-8<=bbox[3]<=N-5 if late else 101<=bbox[3]<=104),(id,i,bbox)
  digest=hashlib.sha256(a.tobytes()).hexdigest();meta.append({'row':i//cols,'col':i%cols,'bbox':bbox,'sha256':digest})
  atlas.paste(tile,((i%cols)*N,(i//cols)*N))
  raw=bytearray();flat=a.reshape(-1,4);j=0
  if late:
   while j<len(flat):
    while j<len(flat) and flat[j,3]==0:j+=1
    k=j
    while j<len(flat) and flat[j,3]!=0:j+=1
    if j>k:raw+=struct.pack('<HH',k,j-k)+flat[k:j].tobytes()
   rawdig.append(hashlib.sha256(raw).hexdigest());data.append('~'+base64.b64encode(zlib.compress(raw,9)).decode())
  else:
   while j<len(flat):
    skip=flat[j,3]==0;k=j
    while j<len(flat) and j-k<32767 and (flat[j,3]==0)==skip:j+=1
    raw+=struct.pack('<H',(j-k)|(32768 if skip else 0))
    if not skip:raw+=flat[k:j].tobytes()
   data.append([digest,base64.b64encode(raw).decode()])
 assert len({q['sha256'] for q in meta})==cols*4
 if late:atlas.save(src/f'late{id}-atlas.png')
 else:
  atlas.save(src/f'nec{id}-unified-native112-atlas.png')
  (src/f'nec{id}-unified-native112-manifest.json').write_text(json.dumps(meta,indent=2)+'\n')
 return data,rawdig

if __name__=='__main__':
 ids=list(map(int,sys.argv[1:])) if len(sys.argv)>1 else list(targetH)
 for id in ids:
  data,dig=normalise(id)
  if id<40:
   f=root/'src'/f'{names[id]}.js';code=f.read_text();start=code.index('packed=')+7;end=code.index(',cache=',start);f.write_text(code[:start]+json.dumps(data,separators=(',',':'))+code[end:])
  else:
   f=root/'src'/'late-species-art-data.js';code=f.read_text();start=code.index('LateSpeciesArtData=')+len('LateSpeciesArtData=');end=code.rindex(';')
   packed=json.loads(code[start:end]);packed[str(id)]=data;f.write_text(code[:start]+json.dumps(packed,separators=(',',':'))+code[end:])
   f=root/'tests'/'late-species-span-sha256.json';old=json.loads(f.read_text());old[str(id)]=dig;f.write_text(json.dumps(old,indent=2)+'\n')
  print('PASS',id,len(data),'native authored unique poses')
