from PIL import Image
import numpy as np, pathlib, hashlib, zlib, base64, json, sys
root=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '.').resolve()
out=pathlib.Path(sys.argv[2] if len(sys.argv)>2 else '.').resolve()
out.mkdir(parents=True,exist_ok=True)
def mirror(t):
    t=np.mod(t,1536)
    return np.where(t<768,t,1535-t)
def sample(img,u,v):
    ui=np.floor(u).astype(np.int32);vi=np.floor(v).astype(np.int32)
    fu=u-ui;fv=v-vi
    i0=mirror(ui).astype(np.int32);i1=mirror(ui+1).astype(np.int32)
    j0=mirror(vi).astype(np.int32);j1=mirror(vi+1).astype(np.int32)
    return (img[j0,i0]*(1-fu)[...,None]+img[j0,i1]*fu[...,None])*(1-fv)[...,None]+(img[j1,i0]*(1-fu)[...,None]+img[j1,i1]*fu[...,None])*fv[...,None]
def project(name,mapid,w=600,h=506):
    p=root/'art/source-raster'/(name+'-floor-material-native768.png')
    pic=Image.open(p).convert('RGB');assert pic.size==(768,768)
    tex=np.asarray(pic).astype(np.float32)
    # Stable one-point plane in existing chapter-world floor space.
    # Footing at stage coordinate 44; the y=-44 far plane recedes.
    x,y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32))
    result=np.zeros((h,w,3),dtype=np.float32)
    offsets=[.125,.375,.625,.875]
    # The same projection law on every distinct native material, with
    # nonidentical material origin offsets (not arbitrary new colors).
    ox=[211,391,503,384][mapid-4];oy=[127,619,263,449][mapid-4]
    for dy in offsets:
      py=(y+dy)*760/h
      s=.38+.0045*py
      v=oy+1100*(1/.38-1/s)+1.2*py
      for dx in offsets:
        px=(x+dx)*900/w
        u=ox+2*(px-450)/s
        result+=sample(tex,u,v)/16
    result=np.clip(np.round(result),0,255).astype(np.uint8)
    # Preserve the exact authored material palette. No new painterly color,
    # no generated texture; deterministic native projection / antialias.
    origpal=sorted(set(map(tuple,np.asarray(pic).reshape(-1,3))))
    assert len(origpal)==160
    palImage=Image.new('P',(1,1));palImage.putpalette([x for row in origpal for x in row]+[0]*(768-len(origpal)*3))
    projected=Image.fromarray(result).quantize(palette=palImage,dither=Image.Dither.NONE)
    projected.save(out/(name+'-projected.png'))
    pal=bytes(x for row in origpal for x in row)
    idx=projected.tobytes();assert max(idx)<160
    rgb=projected.convert('RGB').tobytes()
    compressed=zlib.compress(pal+idx,9)
    return dict(map=mapid,sourceSHA256=hashlib.sha256(p.read_bytes()).hexdigest(),projectedSHA256=hashlib.sha256(rgb).hexdigest(),width=w,height=h,colors=len(origpal),compressed=len(compressed),payload=base64.b64encode(compressed).decode())
maps=[project(n,m) for n,m in zip(['fortress','cathedral','necropolis','abyss'],range(4,8))]
(out/'manifest.json').write_text(json.dumps([{k:v for k,v in x.items() if k!='payload'} for x in maps],indent=2))
(out/'payload.json').write_text(json.dumps({x['map']:x['payload'] for x in maps},separators=(',',':')))
print([(x['map'],x['compressed']) for x in maps])
