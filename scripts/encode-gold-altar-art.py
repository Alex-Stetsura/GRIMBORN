"""Lossless runtime encoding of an original authored shrine raster.
Technical crop and premultiplied-safe resize only; no color key/repaint.
"""
from pathlib import Path
from PIL import Image
import base64,struct,hashlib
root=Path(__file__).parent.parent
source=root/'art/source-raster/golden-altar-authored.png'
im=Image.open(source).convert('RGBA')
bounds=im.getchannel('A').point(lambda a:255 if a>16 else 0).getbbox()
assert bounds and bounds[0]>24 and bounds[1]>24 and bounds[2]<im.width-24 and bounds[3]<im.height-24
crop=im.crop((bounds[0]-18,bounds[1]-18,bounds[2]+18,bounds[3]+18))
width=round(crop.width*248/crop.height)
crop=crop.resize((width,248),Image.Resampling.LANCZOS)
out=Image.new('RGBA',(width+8,256));out.paste(crop,(4,4))
# Invisible RGB is irrelevant to compositing and omitted from lossless encoding.
rgba=bytearray(out.tobytes())
for p in range(0,len(rgba),4):
 if rgba[p+3]==0:rgba[p:p+3]=b'\0\0\0'
out=Image.frombytes('RGBA',out.size,bytes(rgba))
out.save(root/'art/source-raster/golden-altar-native.png',compress_level=9)
raw=bytearray();i=0;n=len(rgba)//4
while i<n:
 skip=rgba[i*4+3]==0;j=i+1
 while j<n and j-i<32767 and (rgba[j*4+3]==0)==skip:j+=1
 count=j-i;raw.extend(struct.pack('<H',count|(32768 if skip else 0)))
 if not skip:raw.extend(rgba[i*4:j*4])
 i=j
encoded=base64.b64encode(raw).decode()
js='''// GRIMBORN | Original authored alpha-native golden shrine, no HUD art.
// Source: art/source-raster/golden-altar-native.png, exact lossless runtime pixels.
const GoldAltarArt=(()=>{
 const width=WIDTH,height=HEIGHT,rgbaSHA256="HASH",data="PAYLOAD";
 let cache=null;
 function sprite(){
  if(cache)return cache;
  const cv=document.createElement("canvas");cv.width=width;cv.height=height;
  const g=cv.getContext("2d"),im=g.createImageData(width,height),raw=atob(data);let i=0,px=0;
  while(i<raw.length){const count=raw.charCodeAt(i++)|(raw.charCodeAt(i++)<<8),n=(count&32767)*4;if(count&32768){px+=n;continue;}for(let j=0;j<n;j++)im.data[px++]=raw.charCodeAt(i++);}
  if(px!==im.data.length)throw Error("Invalid golden altar alpha raster");
  g.putImageData(im,0,0);cache=cv;return cache;
 }
 function draw(ctx,x,y){
  const cv=sprite(),w=43,h=w*height/width;
  ctx.save();
  ctx.fillStyle="#15111985";ctx.beginPath();ctx.ellipse(x,y-1,19,6,0,0,Math.PI*2);ctx.fill();
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
  ctx.drawImage(cv,x-w/2,y-h+1,w,h);
  ctx.restore();return true;
 }
 return Object.freeze({draw,sprite,sourceSize:()=>[width,height],sourceDigest:()=>rgbaSHA256,cacheSize:()=>cache?1:0});
})();
'''
js=js.replace('WIDTH',str(out.width)).replace('HEIGHT',str(out.height)).replace('HASH',hashlib.sha256(rgba).hexdigest()).replace('PAYLOAD',encoded)
(root/'src/gold-altar-art.js').write_text(js)
print('Gold altar crop',bounds,'native',out.size,'runtime bytes',len(js),'RGBA SHA256',hashlib.sha256(rgba).hexdigest())
