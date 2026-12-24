const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),{createCanvas,loadImage}=require("@napi-rs/canvas"),root=path.resolve(__dirname,"..");
(async()=>{
const ctx=vm.createContext({document:{createElement:()=>createCanvas(1,1)},window:{gameSettings:{worldStyle:"depth",graphics:"medium"}},console:{log(){}}});
vm.runInContext(fs.readFileSync(path.join(root,"terrain.js"),"utf8").replace("window.terrainLoaded=true;","window.__terrainTest={createChunk,forestBlendWeight};window.terrainLoaded=true;"),ctx);
for(const k of ["ground","ground-depth","ground-wild","ground-regions"])ctx.window.ForestBitmapArt[k]=await loadImage(path.join(root,"assets/realforest",k+".webp"));
const test=ctx.window.__terrainTest,regions=ctx.window.ForestRegions;
assert.deepEqual(Array.from(regions.centres,([x,y])=>regions.id(x,y)),[0,1,2,3]);
let mixed=null;
for(let x=650;x<1500&&!mixed;x+=16)for(let y=-1000;y<0;y+=16){const w=regions.weights(x,y);if(w[0]>.25&&w[1]>.25){mixed=[x,y];break;}}
assert(mixed,"soft transition between Ancient Wood and Ruins");
const cx=Math.floor(mixed[0]/128),cy=Math.floor(mixed[1]*.72/128),grid=createCanvas(512,512),g=grid.getContext("2d");
for(let j=-2;j<2;j++)for(let i=-2;i<2;i++)g.drawImage(test.createChunk(cx+i,cy+j,0,"medium"),(i+2)*128,(j+2)*128);
const data=g.getImageData(0,0,512,512).data,delta=(x1,y1,x2,y2)=>{let a=(y1*512+x1)*4,b=(y2*512+x2)*4;return [0,1,2].reduce((n,k)=>n+Math.abs(data[a+k]-data[b+k]),0)/3};
let seam=0,interior=0,n=0;
for(let a=128;a<512;a+=128)for(let k=1;k<511;k++){
 seam+=delta(a-1,k,a,k)+delta(k,a-1,k,a);
 interior+=delta(a-17,k,a-16,k)+delta(k,a-17,k,a-16);n+=2;
}
assert(seam/n<interior/n*2+3,"no abnormally sharp district/chunk seams");
for(let x=-6400;x<=6400;x+=128)for(let y=-6400;y<=6400;y+=128){
 const a=regions.weights(x,y),b=regions.weights(x-.001,y);
 assert(Math.abs(a.reduce((a,b)=>a+b,0)-1)<1e-10,"normalized field");
 assert(a.every((v,i)=>Math.abs(v-b[i])<.001),"continuous blend at shared world coordinate");
}
fs.writeFileSync("/tmp/grimborn-forest-region-seams.png",grid.toBuffer("image/png"));
console.log("PASS 16 adjacent real chunks at actual mixed district "+mixed+"; seam mean RGB", (seam/n).toFixed(2),"vs nearby interior",(interior/n).toFixed(2),"all regions continuous/normalized through negative coords");
})().catch(e=>{console.error(e);process.exit(1)});
