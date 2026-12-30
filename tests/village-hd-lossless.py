"""Decode the actual lexical payload and verify unpremultiplied native authored cells."""
from PIL import Image
from pathlib import Path
import base64,struct,json,hashlib,sys
root=Path(__file__).parent.parent
manifest=json.loads(Path(sys.argv[1]).read_text())
cells={c['slot']:c for a in manifest['archives'] for c in a['cells']}
payload=[]
for p in sorted((root/'src/boss-raster').glob('ancientVillageGuardianRaster-*.js')):
 s=p.read_text()
 j=s[s.index('[['):s.rindex(']]')+2]
 payload+=json.loads(j)
assert len(payload)==288
sha=lambda b:hashlib.sha256(b).hexdigest()
seen=set()
for i,(tag,b64) in enumerate(payload):
 assert base64.b64decode(tag)==b'GBVILL224v1'
 b=base64.b64decode(b64); dst=bytearray(224*224*4); n=0; last=0
 while n<len(b):
  off,count=struct.unpack_from('<HH',b,n);n+=4
  assert count and off>=last and off+count<=224*224
  dst[off*4:(off+count)*4]=b[n:n+count*4];n+=count*4;last=off+count
  assert all(dst[j] for j in range(off*4+3,(off+count)*4,4))
 assert n==len(b)
 # RGB data with alpha zero is irrelevant, but original accepted cells have it cleared.
 h=sha(dst);assert h==cells[i]['rgbaSHA256'],(i,h,cells[i]['rgbaSHA256'])
 assert h not in seen;seen.add(h)
 assert cells[i]['footDrift']==0
print('PASS 288 losslessly decoded authored RGBA hashes; all exact source foot anchors, all unique')
