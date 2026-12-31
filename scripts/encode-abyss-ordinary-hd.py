"""Distinct GRIMBORN regular Knight and Eye, exact old world anchors, four independently authored facings."""
from pathlib import Path
from PIL import Image,ImageOps
import importlib.util,json,hashlib,base64,struct,zlib
import numpy as np
root=Path(__file__).resolve().parents[1];src=root/'art/source-raster';loader=importlib.util.spec_from_file_location('hd',root/'scripts/encode-recurring-hd-bosses.py');hd=importlib.util.module_from_spec(loader);loader.loader.exec_module(hd);N=hd.N
for id,api,name in [(37,'ObsidianKnightArt','obsidian-knight-art'),(38,'AbyssEyeArt','abyss-eye-art')]:
 source=src/f'aby{id}-grimborn-native192-original.png';old=Image.open(src/f'aby{id}-native112-v2-atlas.png').convert('RGBA')
 if id==38:
  # The old left eye reused a mirrored right pose. Retain its exact old bounds
  # but draw it with eight NEW independently authored left-facing frames.
  extended=Image.new('RGBA',(8*112,4*112));extended.paste(old,(0,0))
  for slot in range(8):extended.paste(ImageOps.mirror(old.crop((slot*112,112,(slot+1)*112,224))),(slot*112,336))
  old=extended
 frames=hd.author_frames(source,0,1,old,stable_body=id==37);atlas=Image.new('RGBA',(8*N,4*N));meta=[];packed=[]
 for i,(cv,v) in enumerate(frames):
  atlas.paste(cv,(i%8*N,i//8*N));a=np.array(cv);flat=a.reshape(-1,4);j=0;raw=bytearray()
  while j<len(flat):
   while j<len(flat) and flat[j,3]==0:j+=1
   k=j
   while j<len(flat) and flat[j,3]!=0:j+=1
   if j>k:raw+=struct.pack('<HH',k,j-k)+flat[k:j].tobytes()
  digest=hashlib.sha256(a.tobytes()).hexdigest();v['rawSpanSHA256']=hashlib.sha256(raw).hexdigest();v['sourceSHA256']=hashlib.sha256(source.read_bytes()).hexdigest();meta.append(v);packed.append([digest,base64.b64encode(zlib.compress(raw,9)).decode()])
 assert len(set(x[0] for x in packed))==32 and max(x['scale'] for x in meta)<=1
 atlas.save(src/f'aby{id}-native192-atlas.png');(src/f'aby{id}-native192-manifest.json').write_text(json.dumps(meta,indent=2)+'\n')
 js='''// GRIMBORN | Distinct original regular Abyss creature, 32 native192 poses.
const __API__=(()=>{
 const N=192,packed=__DATA__,cache=[];
 const walk=[0,1,2,3,4,0];
 function slot(dir,frame,action){dir=((dir%4)+4)%4;return dir*8+(action===1?5:action===2?(frame>=4?7:6):walk[frame]);}
 function sprite(dir=0,frame=0,action=0){
  const id=slot(dir,((frame%6)+6)%6,Math.max(0,Math.min(2,action|0)));if(cache[id])return cache[id];
  const bytes=window.fflate?.unzlibSync(Uint8Array.from(atob(packed[id][1]),ch=>ch.charCodeAt(0)));if(!bytes)throw Error('Abyss HD decoder unavailable');
  const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),im=g.createImageData(N,N);let k=0;
  while(k<bytes.length){const first=bytes[k]+(bytes[k+1]<<8),len=bytes[k+2]+(bytes[k+3]<<8);k+=4;const end=k+len*4;if(!len||end>bytes.length||first+len>N*N)throw Error('Abyss HD raster damaged');im.data.set(bytes.subarray(k,end),first*4);k=end;}
  g.putImageData(im,0,0);cache[id]=cv;return cv;
 }
 return Object.freeze({N,sprite,slot,cacheSize:()=>cache.filter(Boolean).length,sourceDigest:id=>packed[id]?.[0]});
})();
'''.replace('__API__',api).replace('__DATA__',json.dumps(packed,separators=(',',':')))
 (root/f'src/{name}.js').write_text(js)
 print('PASS',id,'32 distinct native192 regular body frames')
