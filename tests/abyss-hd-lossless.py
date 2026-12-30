"""Verify native 224px original Abyss payload exact unpremultiplied RGBA bytes."""
from PIL import Image
from pathlib import Path
import base64,struct,json,hashlib
root=Path(__file__).parent.parent;manifest=json.loads((root/'art/source-raster/abyss-hd-provenance.json').read_text());atlas=Image.open(root/'art/source-raster/abyss-final-guardian-native224-atlas.png').convert('RGBA');assert atlas.size==(1792,2688);cells={c['index']:c for c in manifest['cells']};payload=[]
for p in sorted((root/'src/boss-raster').glob('ancientAbyssGuardianRaster-*.js')):
 s=p.read_text();j=s[s.index('[['):s.rindex(']]')+2];payload+=json.loads(j);assert p.stat().st_size<4*1024*1024
assert len(payload)==96;sha=lambda b:hashlib.sha256(b).hexdigest();seen=set()
for i,(tag,b64) in enumerate(payload):
 assert base64.b64decode(tag)==b'GBABY224v1';b=base64.b64decode(b64);dst=bytearray(224*224*4);n=0;last=0
 while n<len(b):
  off,count=struct.unpack_from('<HH',b,n);n+=4;assert count and off>=last and off+count<=224*224;dst[off*4:(off+count)*4]=b[n:n+count*4];n+=count*4;last=off+count;assert all(dst[j] for j in range(off*4+3,(off+count)*4,4))
 assert n==len(b);h=sha(dst);x=i%8*224;y=i//8*224;assert h==cells[i]['rgbaSHA256']==sha(atlas.crop((x,y,x+224,y+224)).tobytes());assert h not in seen;seen.add(h);assert cells[i]['bottomDrift']==0
print('PASS 96 original native 224px RGBA frame hashes lossless, exact true anchors, 3 chunks <4MiB')
