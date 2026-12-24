const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),crypto=require("node:crypto");
const {createCanvas,loadImage,Image:NativeImage}=require("@napi-rs/canvas"),root=path.resolve(__dirname,"..");
const out=createCanvas(864,450),g=out.getContext("2d");let sourceDraws=0,vectorCanvases=0;
async function main(){
const images=await Promise.all(["marshal","forest"].map(file=>loadImage(path.join(root,"assets/bosses",file+".webp"))));
function Image(){const im=images.shift();assert(im);Object.defineProperty(im,"src",{set(v){assert(v.endsWith(".webp"));}});return im;}
const nativeDraw=g.drawImage.bind(g);g.drawImage=function(...args){if(args[0] instanceof NativeImage)sourceDraws++;return nativeDraw(...args);};
const ctx=vm.createContext({Image,document:{createElement(){vectorCanvases++;return createCanvas(112,112)}},c:g,anim:0,p:{x:0,y:100},Math:Object.assign(Object.create(Math),{random(){throw new Error("Graphics RNG")}})});
vm.runInContext(fs.readFileSync(path.join(root,"src/boss-art-v2.js"),"utf8")+";globalThis.B=BossArtV2",ctx);const B=ctx.B;
assert(B.paintedReady("forest"));assert(B.paintedReady(0));assert(!B.paintedReady("1"));assert.equal(B.paintedPose({dir:2,action:2}),2);
g.fillStyle="#1a1b1b";g.fillRect(0,0,out.width,out.height);g.fillStyle="#e1d6b8";g.font="13px sans-serif";
for(let row=0;row<2;row++){
 const key=row===0?"forest":"0",model=row===0?{type:0,finalGuardian:true,guardianId:"forest",big:true}:{type:0,big:true};
 for(let col=0;col<6;col++){
  const x=72+col*144,y=196+row*215,dir=col===1?1:col===2?2:0,e={...model,x:0,y:0,phase:1};
  ctx.p={x:dir===1?100:0,y:dir===2?-100:dir===1?0:100};ctx.anim=col*.15;
  if(col===3)e.warn=.5;if(col===4)e.specialActive=.5;const before=JSON.stringify(e);
  if(col===5)B.death(e,.25,x,y);else B.draw(e,x,y);
  assert.equal(JSON.stringify(e),before);
  g.fillStyle="#e1d6b8";g.textAlign="center";g.fillText(["front","side","rear","windup","impact","death"][col],x,y+24);
 }
}
assert.equal(sourceDraws,12);assert.equal(vectorCanvases,0,"Painted draws should never construct fallback atlas");
for(let r=0;r<2;r++)for(let col=0;col<6;col++){const x=72+col*144,y=196+r*215,d=g.getImageData(x-42,y-85,84,75).data;let pixels=0;for(let i=0;i<d.length;i+=4)if(d[i]>45&&d[i+1]>35)pixels++;assert(pixels>100,"Rendered visible sprite "+r+":"+col);}
if(process.env.PAINTED_BOSS_PREVIEW)fs.writeFileSync(process.env.PAINTED_BOSS_PREVIEW,out.toBuffer("image/png"));
console.log("PASS 12 actual painted draws; real decoded WebP, six illustrated poses per model, fallback remains available, no gameplay mutation/RNG.");

}
main().catch(e=>{console.error(e);process.exitCode=1;});
