from PIL import Image
from pathlib import Path
import base64,struct,json
atlas=Image.open('art/source-raster/arena-stage-prop-atlas.png').convert('RGBA')
w,h=atlas.size
cells=[]
for i in range(7):
 c=i%2;r=i//2;cell=atlas.crop((c*w//2,r*h//4,(c+1)*w//2,(r+1)*h//4))
 alpha=cell.getchannel('A'); bbox=alpha.point(lambda x:255 if x>16 else 0).getbbox(); assert bbox
 x0,y0,x1,y1=bbox
 cropped=cell.crop((max(0,x0-4),max(0,y0-4),min(cell.width,x1+4),min(cell.height,y1+4)))
 sw=248; sh=round(cropped.height*sw/cropped.width)
 cropped=cropped.resize((sw,sh),Image.Resampling.LANCZOS)
 # Technical crop only, preserve source alpha. Clear almost-transparent
 # background noise and provide four exact zero-alpha pixels of padding.
 p=Image.new('RGBA',(sw+8,sh+8));p.paste(cropped,(4,4))
 raw=bytearray(p.tobytes())
 for k in range(0,len(raw),4):
  if raw[k+3]<=1:raw[k:k+4]=b'\0\0\0\0'
 enc=bytearray();n=len(raw)//4;j=0
 while j<n:
  z=raw[4*j+3]==0;start=j
  while j<n and (raw[4*j+3]==0)==z and j-start<32767:j+=1
  enc+=struct.pack('<H',(j-start)|(0x8000 if z else 0))
  if not z:enc+=raw[start*4:j*4]
 cells.append([p.width,p.height,base64.b64encode(enc).decode()])
 print(i+1,p.size,len(raw),len(enc),bbox)
js='''// GRIMBORN | Seven original transparent, volumetric arena perimeter props.
// Source: art/source-raster/arena-stage-prop-atlas.png. Technical extraction:
// 2x4 atlas, 7 used cells, cropped by alpha, 248px content width, 4px alpha
// padding. Lossless zero-alpha RLE, synchronous lazy decode; no load race.
const ArenaStageArt=(()=>{
 const cells='''+json.dumps(cells,separators=(',',':'))+''';
 const cache=[];
 function sprite(m){
  if(cache[m])return cache[m];const q=cells[m-1];if(!q)return null;
  const [w,h,encoded]=q,cv=document.createElement("canvas");cv.width=w;cv.height=h;
  const g=cv.getContext("2d"),im=g.createImageData(w,h),raw=atob(encoded);let i=0,px=0;
  while(i<raw.length){const count=raw.charCodeAt(i++)|(raw.charCodeAt(i++)<<8),n=(count&32767)*4;if(count&32768){px+=n;continue;}for(let j=0;j<n;j++)im.data[px++]=raw.charCodeAt(i++);}
  if(px!==im.data.length)throw Error("Invalid arena prop alpha raster");
  g.putImageData(im,0,0);cache[m]=cv;return cv;
 }
 function draw(ctx,m,x,y,width,flip=false){
  const cv=sprite(m);if(!cv)return false;const h=width*cv.height/cv.width;
  ctx.save();ctx.translate(x,y);ctx.scale(flip?-1:1,1);
  ctx.fillStyle="#15151b77";ctx.beginPath();ctx.ellipse(0,0,width*.37,Math.min(11,width*.105),0,0,Math.PI*2);ctx.fill();
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
  ctx.drawImage(cv,-width*.5,-h+4,width,h);ctx.restore();return true;
 }
 return Object.freeze({draw,sourceSize:m=>cells[m-1]?.slice(0,2)||null,cacheSize:()=>cache.filter(Boolean).length,sprite});
})();
'''
Path('src/arena-stage-art.js').write_text(js)
