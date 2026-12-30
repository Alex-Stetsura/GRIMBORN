const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),{createCanvas,loadImage}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0].replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname),a=load(root);
(async()=>{for(const id of [41,42,43,44]){
 const src=await loadImage(path.join(root,"art/source-raster/village"+id+"-unified-native112-atlas.png")),hashes=new Set();
 for(let d=0;d<4;d++)for(let s=0;s<4;s++){
  const cv=a.run(`MobArtV2.sprite(${id},${d},${s===1?4:0},${s<2?0:s===2?1:2})`);
  assert.equal(cv.width,112);const bytes=cv.getContext("2d").getImageData(0,0,112,112).data,ref=createCanvas(112,112),ctx=ref.getContext("2d");ctx.drawImage(src,s*112,d*112,112,112,0,0,112,112);const expected=ctx.getImageData(0,0,112,112).data;
  let coverage=0,solid=0,delta=0;for(let i=0;i<bytes.length;i+=4){assert.equal(bytes[i+3],expected[i+3]);if(bytes[i+3]>16)coverage++;if(bytes[i+3]>230)solid++;for(let k=0;k<3;k++)delta=Math.max(delta,Math.abs(bytes[i+k]-expected[i+k]));}
  assert(delta<=2&&coverage>1800&&solid/coverage>(id===44?.76:.8));hashes.add(crypto.createHash("sha256").update(bytes).digest("hex"));
 }
 assert.equal(hashes.size,16);
 console.log("PASS native 112px independently painted, unique, opaque directional gait/windup/release poses for",id);
}})();
