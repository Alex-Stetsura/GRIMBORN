const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),vm=require("node:vm"),{createCanvas,loadImage}=require("@napi-rs/canvas"),root=path.resolve(__dirname,".."),baseline=path.resolve(process.argv[2]||path.join(root,"../grimborn-105-cave-mobs-stage"));
(async()=>{
const art={};for(const k of ["ground","ground-depth","ground-wild"])art[k]=await loadImage(path.join(root,"assets/realforest",k+".webp"));
function app(dir,q,style){const c=vm.createContext({document:{createElement:()=>createCanvas(1,1)},window:{gameSettings:{worldStyle:style,graphics:q}},artDensity:q==="high"?2:1,console:{log(){}}});vm.runInContext(fs.readFileSync(path.join(dir,"terrain.js"),"utf8").replace("window.terrainLoaded=true;","window.__terrainTest={createChunk,forestBlendWeight};window.terrainLoaded=true;"),c);Object.assign(c.window.ForestBitmapArt,art);return c.window.__terrainTest;}
for(const q of ["low","medium","high"])for(const style of ["depth","painted"]){
const a=app(baseline,q,style),b=app(root,q,style);let max=0,total=0,n=0,changed=0;
for(const [x,y] of [[-2,-2],[-1,-1],[0,0],[1,1],[3,4],[-3,4],[12,-3],[18,35]]){
 const av=a.createChunk(x,y,0,q),bv=b.createChunk(x,y,0,q);assert.equal(av.width,bv.width);const aa=av.getContext("2d").getImageData(0,0,av.width,av.height).data,bb=bv.getContext("2d").getImageData(0,0,bv.width,bv.height).data;
 for(let i=0;i<aa.length;i++){const d=Math.abs(aa[i]-bb[i]);max=Math.max(max,d);total+=d;n++;if(d)changed++;}
}
console.log(q,style,'mean abs RGB/A',total/n,'max',max,'changed',changed/n);assert(max<=2&&total/n<.1,'visible terrain pixel parity');
}
})().catch(e=>{console.error(e);process.exit(1)});
