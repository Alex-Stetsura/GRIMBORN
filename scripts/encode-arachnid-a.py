#!/usr/bin/env python3
"""Encode independently authored A sprites into existing lazy HeroMotion packs.

Input is the verified, unmodified 160px authored atlas per form. No geometric
changes, interpolation, mirroring or recoloring. Technical alpha matte only:
solid interior (alpha>=224) becomes 255; detached low-alpha background outside
one-pixel edge feather is removed, edge opacity and all visible RGB otherwise
remain unchanged. Sparse span encoding exactly preserves canonical RGBA bytes.
"""
import base64, hashlib, json, struct, sys, zipfile, io, zlib
from pathlib import Path
from PIL import Image
import numpy as np
from scipy.ndimage import binary_dilation

root=Path(__file__).resolve().parents[1]
source=Path(sys.argv[1])
sha=lambda b:hashlib.sha256(b).hexdigest()

def encode(pixels):
    chunks=[]; i=0
    while i<160*160:
        if not pixels[i*4+3]:i+=1;continue
        start=i
        while i<160*160 and pixels[i*4+3]:i+=1
        chunks.extend((struct.pack('<HH',start,i-start),pixels[start*4:i*4]))
    return '!'+base64.b64encode(zlib.compress(b''.join(chunks),9)).decode('ascii')

def solid_frame(image):
    rgba=bytearray(image.tobytes()); count=0; background=0
    a=np.asarray(image)[:,:,3]; keep=binary_dilation(a>16,iterations=1).ravel()
    for k in range(0,len(rgba),4):
        if rgba[k+3]>=224:
            count+=rgba[k+3]!=255;rgba[k+3]=255
        elif not keep[k//4]:
            background+=rgba[k+3]>0;rgba[k:k+4]=b'\0\0\0\0'
        elif rgba[k+3]==0:
            rgba[k:k+3]=b'\0\0\0'
    return bytes(rgba),count,background

with zipfile.ZipFile(source) as z:
    info=json.loads(z.read('manifest.json'));assert info['accepted']==336 and info['uniqueRGBAHashes']==336
    outputs=[];thumb=None;seen=set()
    for form in range(1,5):
        rec=info['combinedAtlases'][form-1]; original=z.read(rec['file']);assert sha(original)==rec['sha256']
        art=Image.open(io.BytesIO(original)).convert('RGBA');n=rec['slotsPerDirection'];assert art.size==(n*160,640)
        atlas=Image.new('RGBA',art.size);spans=[];records=[]
        for d in range(4):
            reports=json.loads(z.read(f'form-{form}-dir-{d}-normalization.json'))
            assert reports['accepted']==n and not reports['review']
            for i in range(n):
                frame=art.crop((i*160,d*160,(i+1)*160,(d+1)*160)); report=reports['cells'][i];assert sha(frame.tobytes())==report['digest']
                canon,solid,background=solid_frame(frame); h=sha(canon);assert h not in seen;seen.add(h)
                atlas.paste(Image.frombytes('RGBA',(160,160),canon),(i*160,d*160));spans.append(encode(canon));records.append({'dir':d,'slot':i,'name':report['name'],'sourceRGBA':report['digest'],'canonicalRGBA':h,'opaqueCorePixelsAdjusted':solid,'backgroundFringePixelsRemoved':background,'anchor':report['native_bbox'][3]})
        out=root/'art/source-raster'/f'arachnid-{form-1}-motion-160.png';atlas.save(out,optimize=True)
        js=root/'src'/f'hero-motion-data-arachnid-{form-1}.js';js.write_text('// GRIMBORN | A: original independent mutation poses, exact canonical RGBA.\nHeroMotion.register('+str(79+form)+','+json.dumps(spans,separators=(',',':'))+');\n')
        if form==1:thumb=spans[0]
        outputs.append({'form':form,'count':4*n,'sourceAtlasSHA256':rec['sha256'],'canonicalAtlasSHA256':sha(out.read_bytes()),'packSHA256':sha(js.read_bytes()),'packBytes':js.stat().st_size,'frames':records})
    assert len(seen)==336 and thumb
    # Preserve all unrelated thumbnail values, replace only Archanid idle.
    f=root/'src/hero-motion-thumbnails.js';s=f.read_text();start=s.index('HeroMotion.registerThumbnails(')+len('HeroMotion.registerThumbnails(');end=s.rindex(');');thumbs=json.loads(s[start:end]);thumbs['80']=thumb;f.write_text(s[:start]+json.dumps(thumbs,separators=(',',':'))+s[end:])
    manifest={'sourcePackageSHA256':sha(source.read_bytes()),'sourceAcceptedFrames':336,'coreMatte':'>=224 ->255; alpha<=16 outside one-pixel edge feather ->0; otherwise visible RGB and alpha unchanged','encoding':'! + base64(zlib(sparse RGBA spans))', 'canonicalFrames':len(seen),'forms':outputs}
    (root/'art/source-raster/arachnid-a-provenance.json').write_text(json.dumps(manifest,indent=2)+'\n')
    print('336 unique canonical RGBA; pack bytes',[(q['form'],q['packBytes']) for q in outputs])
