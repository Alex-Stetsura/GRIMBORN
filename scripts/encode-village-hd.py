"""Lossless native authored RGBA, no resampling; validate all expected hashes and anchors."""
import sys,json,hashlib,base64,struct
from PIL import Image
from pathlib import Path
source=Path(sys.argv[1])
if source.is_dir():
 atlas=Image.new('RGBA',(1792,8064))
 for i in range(9):
  part=Image.open(source/f'part-{i:02}.png').convert('RGBA')
  assert part.size==(1792,896)
  atlas.paste(part,(0,i*896))
else: atlas=Image.open(source).convert('RGBA')
m=json.loads(Path(sys.argv[2]).read_text())
assert atlas.size==(1792,8064) and m['acceptedUnique']==288
sha=lambda b:hashlib.sha256(b).hexdigest()
cells={c['slot']:c for a in m['archives'] for c in a['cells']}
tag=base64.b64encode(b'GBVILL224v1').decode()
frames=[]
for i in range(288):
 x=i%8*224;y=i//8*224; px=atlas.crop((x,y,x+224,y+224)).tobytes()
 assert sha(px)==cells[i]['rgbaSHA256'] and cells[i]['footDrift']==0
 out=bytearray(); j=0
 while j<50176:
  while j<50176 and px[4*j+3]==0:j+=1
  start=j
  while j<50176 and px[4*j+3]!=0:j+=1
  if j>start:out.extend(struct.pack('<HH',start,j-start));out.extend(px[4*start:4*j])
 frames.append([tag,base64.b64encode(out).decode()])
Path(sys.argv[3]).write_text('const ancientVillageGuardianRaster='+json.dumps(frames,separators=(',',':'))+';\n')
print(len(frames),Path(sys.argv[3]).stat().st_size)
