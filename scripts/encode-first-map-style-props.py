"""Original map 1–2 art-direction architecture. Preserve authored chunky shape and alpha.
Keep previous source artwork in the archive; this changes only selected prop display."""
from pathlib import Path
from PIL import Image
from scipy import ndimage as ndi
import numpy as np,base64,struct,json,hashlib,zlib
root=Path(__file__).resolve().parents[1];src=root/'art/source-raster';cells={};meta={}
sets=[('A',3,[('plagueHouse',440,420),('villageFence',340,125),('villageWell',160,150),('bogMonolith',132,264),('fortWall',384,166),('fortTower',180,238)]),('B',3,[('cathedralWall',384,166),('cathedralPillar',120,264),('brokenPew',288,140),('cryptWall',384,166),('sarcophagus',220,140),('burialObelisk',136,236)]),('C',2,[('abyssColumn',170,162),('voidObelisk',136,236)])]
for label,cols,models in sets:
 source=src/f'grimborn-first-map-props-{label}-material-v2.png';a=np.array(Image.open(source).convert('RGBA'));labels,n=ndi.label(a[:,:,3]>64);boxes=ndi.find_objects(labels);sizes=np.bincount(labels.flatten());ids=sorted(range(1,n+1),key=lambda j:sizes[j],reverse=True)[:len(models)];assert len(ids)==len(models) and min(sizes[i] for i in ids)>2000
 assert max([sizes[j] for j in range(1,n+1) if j not in ids] or [0])<min(sizes[i] for i in ids)*.2
 def center(i,axis):b=boxes[i-1][axis];return (b.start+b.stop)/2
 ids.sort(key=lambda i:center(i,0));order=[]
 for row in range(len(models)//cols):order+=sorted(ids[row*cols:(row+1)*cols],key=lambda i:center(i,1))
 for (name,tw,th),j in zip(models,order):
  y,x=boxes[j-1];y0=max(0,y.start-3);y1=min(a.shape[0],y.stop+3);x0=max(0,x.start-3);x1=min(a.shape[1],x.stop+3);rgba=a[y0:y1,x0:x1,:].copy();local=labels[y0:y1,x0:x1];mask=ndi.binary_dilation(local==j,iterations=2)
  rgba[:,:,3]=np.where(mask&(rgba[:,:,3]>=8),rgba[:,:,3],0);rgba[rgba[:,:,3]==0]=0
  interior=(rgba[:,:,3]>=245)&ndi.binary_erosion(rgba[:,:,3]>=64,iterations=2);rgba[:,:,3][interior]=255
  im=Image.fromarray(rgba,'RGBA');bbox=im.getchannel('A').point(lambda k:255 if k>16 else 0).getbbox();im=im.crop(bbox);before=im.size;im.thumbnail((tw,th),Image.Resampling.LANCZOS);cv=Image.new('RGBA',(im.width+4,im.height+4));cv.paste(im,(2,2));data=np.array(cv);data[data[:,:,3]==0]=0;flat=data.reshape(-1,4);j=0;raw=bytearray()
  while j<len(flat):
   while j<len(flat) and flat[j,3]==0:j+=1
   k=j
   while j<len(flat) and flat[j,3]!=0:j+=1
   if j>k:raw+=struct.pack('<II',k,j-k)+flat[k:j].tobytes()
  cells[name]=[cv.width,cv.height,base64.b64encode(zlib.compress(raw,9)).decode()];meta[name]={'source':source.name,'sourceSHA256':hashlib.sha256(source.read_bytes()).hexdigest(),'size':list(cv.size),'originalSize':list(before),'rawSHA256':hashlib.sha256(raw).hexdigest(),'rgbaSHA256':hashlib.sha256(data.tobytes()).hexdigest(),'interiorOpaque':float((data[:,:,3]>230).sum()/max(1,(data[:,:,3]>16).sum()))};assert meta[name]['interiorOpaque']>.82
  print(name,cv.size,meta[name]['interiorOpaque'])
areas={2:['plagueHouse','villageFence','villageWell'],3:['bogMonolith'],4:['fortWall','fortTower'],5:['cathedralWall','cathedralPillar','brokenPew'],6:['cryptWall','sarcophagus','burialObelisk'],7:['abyssColumn','voidObelisk']}
for area,names in areas.items():(root/f'src/interior-world-props-{area}.js').write_text('// Refined GRIMBORN architecture based only on maps 1–2. Native RGBA span pack; exact former footprint.\nInteriorWorldPropsArt.register('+str(area)+','+json.dumps({k:cells[k] for k in names},separators=(',',':'))+');\n')
(src/'grimborn-first-map-props-manifest.json').write_text(json.dumps(meta,indent=2)+'\n')
