const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),vm=require("vm"),crypto=require("crypto"),{createCanvas,loadImage,Image:NativeImage}=require("@napi-rs/canvas"),root=path.resolve(__dirname,"..");
const names={"0":"marshal","forest":"forest","1":"abbot","2":"executioner","3":"fallen-marshal","5":"crimson-archer","6":"seal-mage"};
const ids=["1","2","3","5","6"],sheet=createCanvas(12*120,5*135),g=sheet.getContext("2d");
async function main(){
 const images=new Map(await Promise.all(Object.values(names).map(async k=>[k,await loadImage(path.join(root,"assets/bosses",k+".webp"))])));
 const queue=["marshal","forest",...ids.map(k=>names[k])];
 function Image(){const file=queue.shift(),im=images.get(file);assert(im);Object.defineProperty(im,"src",{set(v){assert(v.endsWith(file+".webp"));}});return im;}
 let draws=[],fallback=0;
 const probe=createCanvas(400,400).getContext("2d");const native=probe.drawImage.bind(probe);probe.drawImage=function(...args){if(args[0] instanceof NativeImage)draws.push(args.slice(1,5));return native(...args);};
 const ctx=vm.createContext({Image,document:{createElement(){fallback++;return createCanvas(112,112)}},c:probe,anim:0,p:{x:0,y:100},Math:Object.assign(Object.create(Math),{random(){throw Error("render used gameplay RNG")}})});
 vm.runInContext(fs.readFileSync(path.join(root,"src/boss-art-v2.js"),"utf8")+";globalThis.B=BossArtV2",ctx);const B=ctx.B;
 assert.equal(B.paintedCount(),2);assert(!B.paintedReady(4));assert(B.paintedReady(0)&&B.paintedReady("forest"));
 g.fillStyle="#151919";g.fillRect(0,0,sheet.width,sheet.height);g.fillStyle="#d8c4a4";g.font="11px sans-serif";g.textAlign="center";
 const labels=["front","right","rear","left","stride F","stride R","stride rear","stride L","windup","impact","phase III","death"];
 for(let r=0;r<ids.length;r++){
  const id=ids[r],im=images.get(names[id]);assert(B.paintedReady(id));assert.equal(im.width,768);assert.equal(im.height,576);
  const hashes=new Set();for(let i=0;i<12;i++){
   const cv=createCanvas(192,192),cg=cv.getContext("2d");cg.drawImage(im,(i%4)*192,Math.floor(i/4)*192,192,192,0,0,192,192);
   const data=cg.getImageData(0,0,192,192).data;let foreground=0,clear=0;for(let j=3;j<data.length;j+=4){if(data[j]>170)foreground++;if(data[j]<10)clear++;}
   assert(foreground>2000&&clear>3000,id+" tile "+i+": alpha "+foreground+"/"+clear);hashes.add(crypto.createHash("sha256").update(data).digest("hex"));
   const x=i*120+60,y=r*135+109;g.drawImage(cv,x-54,y-101,108,108);g.fillText(labels[i],x,y+15);
  }assert.equal(hashes.size,12);
  for(let d=0;d<4;d++){
   assert.equal(B.forestPose({dir:d,frame:0,action:0}),d);
   assert.equal(B.forestPose({dir:d,frame:2,action:0}),d+4);
   const e={type:Number(id),big:true,phase:1,x:0,y:0};
   ctx.p={x:d===1?100:d===3?-100:0,y:d===0?100:d===2?-100:0};ctx.anim=0;
   const before=JSON.stringify(e);draws=[];B.draw(e,200,200);assert.equal(JSON.stringify(e),before);assert.equal(draws.length,1);assert.deepEqual(draws[0],[d*192,0,192,192]);
  }
  assert.equal(B.forestPose({dir:0,frame:0,action:0},3),10);
  assert.equal(B.forestPose({dir:0,action:1},2),8);assert.equal(B.forestPose({dir:1,action:2},3),9);
  const e={type:Number(id),big:true,phase:2,x:0,y:0,warn:.5,specialAngle:0};draws=[];B.draw(e,200,200);assert.deepEqual(draws[0],[0,384,192,192]);
  e.warn=0;e.specialActive=.5;draws=[];B.draw(e,200,200);assert.deepEqual(draws[0],[192,384,192,192]);
  draws=[];B.death(e,.25,200,200);assert.deepEqual(draws[0],[576,384,192,192]);
 }
 assert.equal(B.paintedCount(),7);assert.equal(fallback,0);
 if(process.env.FOREST_BOSS_SHEET)fs.writeFileSync(process.env.FOREST_BOSS_SHEET,sheet.toBuffer("image/png"));
 console.log("PASS genuine 5×12 unique RGBA raster poses, independent 4 directions & alternate frames, real Canvas one draw per live/attack/death pose, no RNG/state mutation, 7 total atlas cap");
}
main().catch(e=>{console.error(e);process.exit(1)});
