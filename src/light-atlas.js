// Fixed-resolution light masks, reused across frames. No gameplay or RNG.
// A radial gradient is independent of its position/radius: scale one texture.
const LightAtlas=(()=>{
 const SIZE=128,LIMIT=32;
 let hole=null;
 const colors=new Map(),pool=[];
 function texture(color,alpha){
  const canvas=document.createElement("canvas");canvas.width=canvas.height=SIZE;
  const ctx=canvas.getContext("2d");if(!ctx)return null;
  const g=ctx.createRadialGradient(SIZE/2,SIZE/2,0,SIZE/2,SIZE/2,SIZE/2);
  g.addColorStop(0,color+alpha);g.addColorStop(1,color+"00");
  ctx.fillStyle=g;ctx.fillRect(0,0,SIZE,SIZE);return canvas;
 }
 function getHole(){return hole||(hole=texture("#000000","ff"));}
 function getColor(color){
  if(typeof color!=="string"||!/^#[0-9a-f]{6}$/i.test(color))return null;
  color=color.toLowerCase();
  if(colors.has(color)){const hit=colors.get(color);colors.delete(color);colors.set(color,hit);return hit;}
  const sprite=texture(color,"32");if(!sprite)return null;
  if(colors.size>=LIMIT)colors.delete(colors.keys().next().value);
  colors.set(color,sprite);return sprite;
 }
 function collect(list,x,y,r,color,additiveScale=1){const i=list.length;const light=pool[i]||(pool[i]={x:0,y:0,r:0,color:""});light.x=x;light.y=y;light.r=r;light.color=color;light.additiveScale=additiveScale;list.push(light);}
 function draw(ctx,l,cutout){
  if(!(l.r>0))return;
  const sprite=cutout?getHole():getColor(l.color);
  if(sprite){ctx.drawImage(sprite,l.x-l.r,l.y-l.r,l.r*2,l.r*2);return;}
  // Keep the original result for a non-hex colour/custom context.
  const g=ctx.createRadialGradient(l.x,l.y,0,l.x,l.y,l.r);
  g.addColorStop(0,cutout?"#000":l.color+"32");g.addColorStop(1,cutout?"#0000":l.color+"00");ctx.fillStyle=g;ctx.fillRect(l.x-l.r,l.y-l.r,l.r*2,l.r*2);
 }
 return Object.freeze({collect,draw,stats:()=>({textures:colors.size+(hole?1:0),pool:pool.length,limit:LIMIT+1})});
})();
