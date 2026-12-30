"""Encode original native Abyss 224px cells losslessly using established sparse RGBA format."""
import sys,json,hashlib,base64,struct
from PIL import Image
from pathlib import Path
source=Path(sys.argv[1]);atlas=Image.open(source).convert('RGBA');m=json.loads(Path(sys.argv[2]).read_text());sha=lambda b:hashlib.sha256(b).hexdigest();assert atlas.size==(1792,2688) and m['acceptedUnique']==96 and sha(source.read_bytes())==m['atlasSHA256'];cells={c['index']:c for c in m['cells']};tag=base64.b64encode(b'GBABY224v1').decode();frames=[]
for i in range(96):
 x=i%8*224;y=i//8*224;px=atlas.crop((x,y,x+224,y+224)).tobytes();assert sha(px)==cells[i]['rgbaSHA256'] and cells[i]['bottomDrift']==0
 out=bytearray();j=0
 while j<50176:
  while j<50176 and px[4*j+3]==0:j+=1
  start=j
  while j<50176 and px[4*j+3]!=0:j+=1
  if j>start:out.extend(struct.pack('<HH',start,j-start));out.extend(px[4*start:4*j])
 frames.append([tag,base64.b64encode(out).decode()])
Path(sys.argv[3]).write_text('const ancientAbyssGuardianRaster='+json.dumps(frames,separators=(',',':'))+';\n')
print(len(frames),Path(sys.argv[3]).stat().st_size)
