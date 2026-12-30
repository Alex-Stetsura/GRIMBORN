const A=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),crypto=require("node:crypto"),{createCanvas,loadImage}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),ctx=vm.createContext({document:{createElement:()=>createCanvas(64,64)},atob,Math,Number});
vm.runInContext(fs.readFileSync(path.join(root,"src/arena-stage-art.js"),"utf8")+";globalThis.art=ArenaStageArt",ctx);
(async()=>{
 const src=await loadImage(path.join(root,"art/source-raster/arena-stage-prop-atlas.png")),input=createCanvas(src.width,src.height),g=input.getContext("2d");g.drawImage(src,0,0);
 A.equal(ctx.art.cacheSize(),0);A.equal(src.width,1086);A.equal(src.height,1448);
 const signatures=new Set();
 for(let m=1;m<=7;m++){
  const i=m-1,sw=src.width/2,sh=src.height/4,raw=g.getImageData(i%2*sw,Math.floor(i/2)*sh,sw,sh).data;
  let sourceOpaque=0;for(let k=3;k<raw.length;k+=4)if(raw[k]>128)sourceOpaque++;
  A(sourceOpaque>60000,"authored opaque detail in original cell "+m);
  const c=ctx.art.sprite(m),data=c.getContext("2d").getImageData(0,0,c.width,c.height).data;
  A.equal(c.width,256);A(c.height>120&&c.height<190);A.equal(ctx.art.cacheSize(),m);
  let alpha=0,partial=0,colors=new Set();
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
   const k=(y*c.width+x)*4,v=data[k+3];if(x<4||x>=c.width-4||y<4||y>=c.height-4)A.equal(v,0,"fully transparent padding");
   if(v>128){alpha++;colors.add((data[k]<<16)|(data[k+1]<<8)|data[k+2]);}if(v>0&&v<255)partial++;
  }
  A(alpha>13000&&partial>200&&colors.size>1000,"rich alpha-textured native art "+m);
  signatures.add(crypto.createHash("sha256").update(data).digest("hex"));
  A.equal(ctx.art.sprite(m),c,"one decode per map");
 }
 A.equal(signatures.size,7);A.equal(ctx.art.cacheSize(),7);A.equal(ctx.art.sprite(0),null);
 console.log("PASS 7 distinct original alpha-native 256px volumetric rasters, true transparent borders, rich material colors, one lazy decode per map");
})().catch(e=>{console.error(e);process.exit(1)});
