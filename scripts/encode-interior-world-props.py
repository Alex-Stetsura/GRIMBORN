from PIL import Image
from pathlib import Path
import base64,struct,json
img=Image.open('art/source-raster/interior-world-props-master.png').convert('RGBA')
w,h=img.size
spec=[('fortWall',384,166),('fortTower',180,238),('cathedralPillar',120,264),('brokenPew',288,140),('abyssColumn',170,162),('voidObelisk',136,236)]
cells={}
for i,(kind,tw,th) in enumerate(spec):
 r,c=divmod(i,2); split=620 if r==0 else w//2
 cell=img.crop((0 if c==0 else split,r*h//3,split if c==0 else w,(r+1)*h//3))
 bbox=cell.getchannel('A').point(lambda x:255 if x>16 else 0).getbbox(); assert bbox
 a,b,d,e=bbox; cell=cell.crop((max(0,a-3),max(0,b-3),min(cell.width,d+3),min(cell.height,e+3)))
 # Preserve generation aspect; target dimensions give a native resolution cap.
 cell.thumbnail((tw,th),Image.Resampling.LANCZOS)
 p=Image.new('RGBA',(cell.width+4,cell.height+4));p.paste(cell,(2,2))
 raw=bytearray(p.tobytes())
 for k in range(0,len(raw),4):
  if raw[k+3]<=1:raw[k:k+4]=b'\0\0\0\0'
 enc=bytearray();n=len(raw)//4;j=0
 while j<n:
  z=raw[4*j+3]==0;start=j
  while j<n and (raw[4*j+3]==0)==z and j-start<32767:j+=1
  enc+=struct.pack('<H',(j-start)|(0x8000 if z else 0))
  if not z:enc+=raw[start*4:j*4]
 cells[kind]=[p.width,p.height,base64.b64encode(enc).decode()]
 print(kind,p.size,len(enc),bbox)
template=Path('scripts/interior-world-props-template.js').read_text()
Path('src/interior-world-props-art.js').write_text(template)
for area,names in {4:['fortWall','fortTower'],5:['cathedralPillar','brokenPew'],7:['abyssColumn','voidObelisk']}.items():
 Path(f'src/interior-world-props-{area}.js').write_text('// Original native GRIMBORN regional prop pixels.\nInteriorWorldPropsArt.register('+str(area)+','+json.dumps({k:cells[k] for k in names},separators=(',',':'))+');\n')
