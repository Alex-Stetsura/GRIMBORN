const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),vm=require("vm"),crypto=require("crypto"),{createCanvas,loadImage,Image:NativeImage}=require("@napi-rs/canvas"),root=path.resolve(__dirname,"..");
const files=["marshal","forest","morbius-p1","morbius-p2","morbius-p3"],sheet=createCanvas(12*120,3*145),g=sheet.getContext("2d");
async function main(){
 const images=new Map(await Promise.all(files.map(async k=>[k,await loadImage(path.join(root,"assets/bosses",k+".webp"))])));
 const queue=files.slice();function Image(){const file=queue.shift(),im=images.get(file);assert(im);Object.defineProperty(im,"src",{set(v){assert(v.endsWith(file+".webp"));}});return im;}
 let draws=[],fallback=0;const probe=createCanvas(400,400).getContext("2d"),native=probe.drawImage.bind(probe);
 probe.drawImage=function(...args){if(args[0] instanceof NativeImage)draws.push(args);return native(...args);};
 const ctx=vm.createContext({Image,document:{createElement(){fallback++;return createCanvas(112,112)}},c:probe,anim:0,p:{x:0,y:100},Math:Object.assign(Object.create(Math),{random(){throw Error("render used gameplay RNG")}})});
 vm.runInContext(fs.readFileSync(path.join(root,"src/boss-art-v2.js"),"utf8")+";globalThis.B=BossArtV2",ctx);const B=ctx.B;
 assert.equal(B.morbiusCount(),0);assert.equal(B.paintedCount(),2);
 g.fillStyle="#151919";g.fillRect(0,0,sheet.width,sheet.height);g.fillStyle="#d8c4a4";g.font="11px sans-serif";g.textAlign="center";
 const labels=["front","right","rear","left","stride F","stride R","stride rear","stride L","windup","impact","recovery","death"];
 const hashes=new Set();for(let phase=1;phase<=3;phase++){
  const im=images.get("morbius-p"+phase);assert(B.morbiusReady(phase));assert.equal(im.width,768);assert.equal(im.height,576);
  for(let i=0;i<12;i++){
   const cv=createCanvas(192,192),cg=cv.getContext("2d");cg.drawImage(im,(i%4)*192,Math.floor(i/4)*192,192,192,0,0,192,192);
   const data=cg.getImageData(0,0,192,192).data;let foreground=0,clear=0;for(let j=3;j<data.length;j+=4){if(data[j]>170)foreground++;if(data[j]<10)clear++;}
   assert(foreground>2000&&clear>3000,phase+" tile "+i+": alpha "+foreground+"/"+clear);hashes.add(crypto.createHash("sha256").update(data).digest("hex"));
   const x=i*120+60,y=(phase-1)*145+116;g.drawImage(cv,x-58,y-109,116,116);g.fillText(labels[i],x,y+18);
  }
  for(let d=0;d<4;d++){
   const e={type:7,morbiusBoss:true,big:true,phase,x:0,y:0};
   ctx.p={x:d===1?100:d===3?-100:0,y:d===0?100:d===2?-100:0};ctx.anim=0;
   const before=JSON.stringify(e);draws=[];B.draw(e,200,200);assert.equal(JSON.stringify(e),before);assert.equal(draws.length,1);assert.equal(draws[0][0],im);assert.deepEqual(draws[0].slice(1,5),[d*192,0,192,192]);
   assert.equal(B.morbiusPose({dir:d,frame:2,action:0},e),4+d);
   e.mMove=.3;e.mPattern=0;e.mDashAngle=Math.atan2(ctx.p.y,ctx.p.x);draws=[];B.draw(e,200,200);assert.deepEqual(draws[0].slice(1,5),[d*192,192,192,192]);
  }
  const e={type:7,morbiusBoss:true,big:true,phase,x:0,y:0,mWarn:.5,mWarnMax:1.2,mDashAngle:0};draws=[];B.draw(e,200,200);assert.deepEqual(draws[0].slice(1,5),[0,384,192,192]);
  e.mWarn=0;e.mAnim=.5;draws=[];B.draw(e,200,200);assert.deepEqual(draws[0].slice(1,5),[192,384,192,192]);
  e.mAnim=0;e.mRecovery=.5;draws=[];B.draw(e,200,200);assert.deepEqual(draws[0].slice(1,5),[384,384,192,192]);
  draws=[];B.death(e,.25,200,200);assert.deepEqual(draws[0].slice(1,5),[576,384,192,192]);assert.equal(draws[0][0],im);
 }
 assert.equal(hashes.size,36);assert.equal(B.morbiusCount(),3);assert.equal(B.paintedCount(),2);assert.equal(fallback,0);
 if(process.env.MORBIUS_ART_SHEET)fs.writeFileSync(process.env.MORBIUS_ART_SHEET,sheet.toBuffer("image/png"));
 console.log("PASS 36 true-alpha unique Morbius poses, all phases/directions and actual dash/attack/recovery/death single native image draws, 3 atlas bound, no RNG/state mutation.");
}
main().catch(e=>{console.error(e);process.exit(1)});
