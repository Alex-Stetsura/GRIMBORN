"""Original GRIMBORN Siege Marksman material and accurate facing corrections.
32 authored poses per phase, same fixed grounded body scale and gameplay bounds."""
from pathlib import Path
from PIL import Image
from scipy import ndimage as ndi
import numpy as np, json,base64,struct,zlib,hashlib,statistics
root=Path(__file__).resolve().parents[1];src=root/'art/source-raster';N=192;sha=lambda x:hashlib.sha256(x).hexdigest()
def extract(file,cols,rows):
 a=np.array(Image.open(file).convert('RGBA'));l,n=ndi.label(a[:,:,3]>64);co=np.bincount(l.flatten());bs=ndi.find_objects(l);ids=sorted(range(1,n+1),key=lambda j:co[j],reverse=True)[:cols*rows];assert len(ids)==cols*rows and max([co[j] for j in range(1,n+1) if j not in ids] or [0])<min(co[j] for j in ids)*.06
 ids.sort(key=lambda i:(bs[i-1][0].start+bs[i-1][0].stop)/2);ids=sum([sorted(ids[i*cols:(i+1)*cols],key=lambda j:(bs[j-1][1].start+bs[j-1][1].stop)/2) for i in range(rows)],[]);out=[]
 for j in ids:
  y,x=bs[j-1];y0=max(0,y.start-3);y1=min(a.shape[0],y.stop+3);x0=max(0,x.start-3);x1=min(a.shape[1],x.stop+3);rgba=a[y0:y1,x0:x1,:].copy();mask=ndi.binary_dilation(l[y0:y1,x0:x1]==j,iterations=2);rgba[:,:,3]=np.where(mask&(rgba[:,:,3]>=8),rgba[:,:,3],0);rgba[:,:,3][ndi.binary_erosion(rgba[:,:,3]>=64,iterations=2)&(rgba[:,:,3]>=245)]=255;rgba[rgba[:,:,3]==0]=0;im=Image.fromarray(rgba,'RGBA');out.append(im.crop(im.getchannel('A').getbbox()))
 return out
old_meta=json.loads((src/'recurring-hd-26-before-material-manifest.json').read_text());action_file=src/'recurring-hd-26-actions-material-v2.png';actions=extract(action_file,4,3);phase3_action=src/'recurring-hd-26-actions-phase3-material-v2.png';acts3=extract(phase3_action,4,1);items=[]
for p in range(1,4):
 f=src/f'recurring-hd-26-phase{p}-material-v2.png';base=extract(f,8,4);phase=[]
 for d in range(4):
  # The source placed aim/release in columns six/seven, then recovery.
  for i,s in enumerate([0,1,2,3,4,7,5,6]):phase.append([base[d*8+s],f,1.,d*8+s])
 # Authored true north/south aim/release, resized only DOWN to match base size.
 for j,slot in enumerate([6,7,22,23]):
  image=(acts3[j] if p==3 else actions[(p-1)*4+j]);normal=statistics.median(phase[slot//8*8+k][0].height for k in [0,1,2,3,4,5]);ratio=min(1.,normal/image.height);out=image.resize((round(image.width*ratio),round(image.height*ratio)),Image.Resampling.LANCZOS);phase[slot]=[out,phase3_action if p==3 else action_file,ratio,j if p==3 else (p-1)*4+j]
 items.extend(phase)
idle=[i for i in range(96) if i%8<6];target=statistics.median(old_meta[i]['bbox'][3]-old_meta[i]['bbox'][1] for i in idle);auth=statistics.median(items[i][0].height for i in idle);k=min(1.,target/auth,185/max(x[0].height for x in items),188/max(x[0].width for x in items));atlas=Image.new('RGBA',(8*N,12*N));meta=[];packed=[]
for i,(im,source,ratio,slot) in enumerate(items):
 w,h=round(im.width*k),round(im.height*k);im=im.resize((w,h),Image.Resampling.LANCZOS);lower=np.array(im.getchannel('A'))[round(h*.9):];xx=np.where(lower>16)[1];pivot=float(np.median(xx)) if len(xx) else w/2;b=old_meta[i]['bbox'][3];x=max(2,min(N-w-2,round(N/2-pivot)));y=max(0,min(N-h,b-h));cell=Image.new('RGBA',(N,N));cell.paste(im,(x,y));a=np.array(cell);a[a[:,:,3]==0]=0;cell=Image.fromarray(a,'RGBA');atlas.paste(cell,(i%8*N,i//8*N));raw=bytearray();flat=a.reshape(-1,4);j=0
 while j<len(flat):
  while j<len(flat) and flat[j,3]==0:j+=1
  z=j
  while j<len(flat) and flat[j,3]!=0:j+=1
  if j>z:raw+=struct.pack('<HH',z,j-z)+flat[z:j].tobytes()
 meta.append({'phase':i//32+1,'direction':i//8%4,'slot':i%8,'bbox':cell.getchannel('A').getbbox(),'sourceSlot':slot,'source':source.name,'scale':k*ratio,'sourceSHA256':sha(source.read_bytes()),'nativeRgbaSHA256':sha(a.tobytes()),'rawSpanSHA256':sha(raw)});packed.append(base64.b64encode(zlib.compress(raw,9)).decode())
assert len(set(x['nativeRgbaSHA256'] for x in meta))==96 and max(x['scale'] for x in meta)<=1;atlas.save(src/'recurring-hd-26-native192-atlas.png');(src/'recurring-hd-26-native192-manifest.json').write_text(json.dumps(meta,indent=2)+'\n')
for p in range(1,4):(root/'src'/f'recurring-hd-boss-26-p{p}.js').write_text('// GRIMBORN original HD recurring marksman: weathered material, true cardinal aim, 32 independently authored poses.\nRecurringMarksmanGargoyleHD.register(26,'+str(p)+','+json.dumps(packed[(p-1)*32:p*32],separators=(',',':'))+');\n')
print('PASS 96 native authored frames with 12 corrected directions, fixed scale',k)
