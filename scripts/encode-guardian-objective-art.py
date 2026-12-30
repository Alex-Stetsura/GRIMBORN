"""Technical alpha crops of original four-cell guardian objective artwork.
Lossless, lazy-cached RGBA; no runtime external images or procedural substitutes.
"""
from pathlib import Path
from PIL import Image
import base64,struct,hashlib,json
root=Path(__file__).parent.parent
im=Image.open(root/'art/source-raster/guardian-objective-authored.png').convert('RGBA')
W,H=im.size
records=[]
# Source is a loose sheet, not a strict equal-height grid: choose the central
# fully transparent gutters, avoiding the tips of the lower arch props.
xs=[0,635,W];ys=[0,558,H]
assert im.getchannel("A").crop((635,0,636,H)).point(lambda n:255 if n>16 else 0).getbbox() is None
assert im.getchannel("A").crop((0,558,W,559)).point(lambda n:255 if n>16 else 0).getbbox() is None
canvas=Image.new('RGBA',(448,448))
for i in range(4):
    x,y=i%2,i//2
    cell=im.crop((xs[x],ys[y],xs[x+1],ys[y+1]))
    a=cell.getchannel('A'); box=a.point(lambda n:255 if n>16 else 0).getbbox()
    assert box and box[0]>8 and box[1]>8 and box[2]<cell.width-8 and box[3]<cell.height-8,(i,box,cell.size)
    box=(max(0,box[0]-8),max(0,box[1]-8),min(cell.width,box[2]+8),min(cell.height,box[3]+8))
    crop=cell.crop(box)
    # All four cells fit the exact same canvas cell. Retain centered physical
    # base at y=218 and use shared scaling per paired state, below.
    records.append(crop)
result=[]
for i in range(4):
    crop=records[i];pair=records[i//2*2:i//2*2+2]
    scale=min(208/max(p.width for p in pair),208/max(p.height for p in pair))
    c=crop.resize((round(crop.width*scale),round(crop.height*scale)),Image.Resampling.LANCZOS)
    cell=Image.new('RGBA',(224,224));cell.paste(c,((224-c.width)//2,220-c.height))
    rgba=bytearray(cell.tobytes())
    for j in range(0,len(rgba),4):
        if rgba[j+3]==0:rgba[j:j+4]=b'\0\0\0\0'
    cell=Image.frombytes('RGBA',(224,224),bytes(rgba));canvas.paste(cell,((i%2)*224,(i//2)*224))
    raw=bytearray();j=0;N=len(rgba)//4
    while j<N:
        skip=rgba[j*4+3]==0;k=j+1
        while k<N and k-j<32767 and (rgba[k*4+3]==0)==skip:k+=1
        raw.extend(struct.pack('<H',(k-j)|(32768 if skip else 0)))
        if not skip:raw.extend(rgba[j*4:k*4])
        j=k
    result.append([hashlib.sha256(rgba).hexdigest(),base64.b64encode(raw).decode()])
canvas.save(root/'art/source-raster/guardian-objective-native.png',compress_level=9)
js='''// GRIMBORN | Original authored Forest root-heart and Cathedral choir objectives.
// Four alpha-preserving 224px cells, lazy bounded canvas cache; render only.
const GuardianObjectiveArt=(()=>{
 const size=224,cells=__DATA__,cache=[];
 function sprite(id){
  if(cache[id])return cache[id];if(!cells[id])return null;
  const cv=document.createElement("canvas");cv.width=size;cv.height=size;
  const g=cv.getContext("2d"),im=g.createImageData(size,size),raw=atob(cells[id][1]);let i=0,px=0;
  while(i<raw.length){const count=raw.charCodeAt(i++)|(raw.charCodeAt(i++)<<8),n=(count&32767)*4;if(count&32768){px+=n;continue;}for(let j=0;j<n;j++)im.data[px++]=raw.charCodeAt(i++);}
  if(px!==im.data.length)throw Error("Invalid guardian objective alpha raster");
  g.putImageData(im,0,0);cache[id]=cv;return cv;
 }
 function draw(ctx,id,x,y,mirror=false){
  const cv=sprite(id);if(!cv)return false;
  const n=id<2?57:62;
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle="#14101581";ctx.beginPath();ctx.ellipse(0,-1,id<2?21:23,6,0,0,Math.PI*2);ctx.fill();
  if(mirror)ctx.scale(-1,1);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
  ctx.drawImage(cv,-n/2,-n+1,n,n);ctx.restore();return true;
 }
 return Object.freeze({draw,sprite,cacheSize:()=>cache.filter(Boolean).length,sourceDigest:id=>cells[id]?.[0],sourceSize:()=>[size,size]});
})();
'''.replace('__DATA__',json.dumps(result,separators=(',',':')))
(root/'src/guardian-objective-art.js').write_text(js)
print('RGBA objective source digests:',[v[0] for v in result])
