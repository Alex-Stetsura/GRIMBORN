from PIL import Image
from pathlib import Path
import base64,struct,json
img=Image.open('art/source-raster/outdoor-world-props-master.png').convert('RGBA')
w,h=img.size
spec=[('plagueHouse',440,420),('villageFence',340,125),('bogMonolith',132,264)]
cells={}
def encode(p):
 raw=bytearray(p.tobytes())
 for k in range(0,len(raw),4):
  if raw[k+3]<=1:raw[k:k+4]=b'\0\0\0\0'
 enc=bytearray();n=len(raw)//4;j=0
 while j<n:
  z=raw[4*j+3]==0;start=j
  while j<n and (raw[4*j+3]==0)==z and j-start<32767:j+=1
  enc+=struct.pack('<H',(j-start)|(0x8000 if z else 0))
  if not z:enc+=raw[start*4:j*4]
 return [p.width,p.height,base64.b64encode(enc).decode()]
for i,(kind,tw,th) in enumerate(spec):
 # Exact manual gutters for generated atlas, no disconnected neighbor fragments.
 box=[(0,0,710,580),(720,0,w,580),(0,580,510,h)][i]
 cell=img.crop(box)
 bbox=cell.getchannel('A').point(lambda x:255 if x>16 else 0).getbbox(); assert bbox
 a,b,d,e=bbox; cell=cell.crop((max(0,a-3),max(0,b-3),min(cell.width,d+3),min(cell.height,e+3)))
 cell.thumbnail((tw,th),Image.Resampling.LANCZOS)
 p=Image.new('RGBA',(cell.width+4,cell.height+4));p.paste(cell,(2,2))
 cells[kind]=encode(p)
 print(kind,p.size,bbox)
# Full original natural water image is an opaque exact rectangular hazard.
# No alpha feather or crop into dry shore. Rendering stretches only to the
# existing projected collision rectangle at actual game scale.
p=Image.open('art/source-raster/swamp-pool-surface-master.png').convert('RGB')
p.thumbnail((400,184),Image.Resampling.LANCZOS);p=p.convert('RGBA')
assert p.getchannel('A').getextrema()==(255,255)
cells['bogPool']=encode(p); print('bogPool',p.size)
for area,keys in [(2,['plagueHouse','villageFence']),(3,['bogMonolith','bogPool'])]:
 Path(f'src/interior-world-props-{area}.js').write_text('// Original native GRIMBORN regional outdoor prop pixels.\nInteriorWorldPropsArt.register('+str(area)+','+json.dumps({k:cells[k] for k in keys},separators=(',',':'))+');\n')
