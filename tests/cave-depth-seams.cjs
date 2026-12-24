const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),{createCanvas,loadImage}=require("@napi-rs/canvas"),root=path.resolve(__dirname,"..");
(async()=>{
const ctx=vm.createContext({document:{createElement:()=>createCanvas(1,1)},window:{gameSettings:{worldStyle:"depth",graphics:"medium"}},console:{log(){}}});
vm.runInContext(fs.readFileSync(path.join(root,"terrain.js"),"utf8").replace("window.terrainLoaded=true;","window.__terrainTest={createChunk,caveBlendWeight};window.terrainLoaded=true;"),ctx);
ctx.window.CaveBitmapArt.ground=await loadImage(path.join(root,"assets/realcave/ground.webp"));
const test=ctx.window.__terrainTest,grid=createCanvas(512,512),g=grid.getContext("2d");
for(let j=-2;j<2;j++)for(let i=-2;i<2;i++)g.drawImage(test.createChunk(i,j,1,"medium"),(i+2)*128,(j+2)*128);
const data=g.getImageData(0,0,512,512).data,delta=(x1,y1,x2,y2)=>{let a=(y1*512+x1)*4,b=(y2*512+x2)*4;return [0,1,2].reduce((n,k)=>n+Math.abs(data[a+k]-data[b+k]),0)/3};
let seam=0,interior=0,n=0;
for(let a=128;a<512;a+=128)for(let k=1;k<511;k++){
 seam+=delta(a-1,k,a,k)+delta(k,a-1,k,a);
 interior+=delta(a-17,k,a-16,k)+delta(k,a-17,k,a-16);n+=2;
}
assert(seam/n<interior/n*2+3,"no abnormally sharp chunk seams");
for(const id of [1,2,3])for(let x=-256;x<=256;x+=128)for(let y=-256;y<=256;y+=8){
 const a=test.caveBlendWeight(id,x,y),b=test.caveBlendWeight(id,x-.001,y);
 assert(Math.abs(a-b)<.001,"continuous blend at shared world coordinate");
}
for(const y of [-576,0,576,1152])for(const x of [-800,-400,0,400,800])assert(Math.abs(test.caveBlendWeight(1,x,y-.001)-test.caveBlendWeight(1,x,y+.001))<.001,"continuous passage bend across projected cell wrap");
fs.writeFileSync("/tmp/grimborn-cave-depth-seams.png",grid.toBuffer("image/png"));
console.log("PASS 16 adjacent raster chunks; seam mean RGB", (seam/n).toFixed(2),"vs nearby interior",(interior/n).toFixed(2),"cave masks continuous across origin and negative coords");
})().catch(e=>{console.error(e);process.exit(1)});
