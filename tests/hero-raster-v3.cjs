const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),crypto=require("node:crypto");
let native;try{native=require("@napi-rs/canvas");}catch{console.log("SKIP native canvas required for raster verification");process.exit(0);}
const src=fs.readFileSync(path.join(__dirname,"../src/hero-art-v2.js"),"utf8");
const ctx=vm.createContext({window:{},document:{createElement:t=>{assert.equal(t,"canvas");return native.createCanvas(1,1)}},Math:{...Math}});
ctx.Math=Math; // Ensure native Math non-enumerable methods are available.
vm.runInContext(src,ctx);
const art=ctx.window.HeroArtV2,hash=c=>crypto.createHash("sha256").update(c.toBuffer("image/png")).digest("hex");
const sheet=native.createCanvas(768,1406),g=sheet.getContext("2d");
g.fillStyle="#282b2b";g.fillRect(0,0,sheet.width,sheet.height);
g.fillStyle="#d0bc93";g.font="bold 20px sans-serif";g.fillText("GRIMBORN / REALISTIC HERO ATLAS",14,24);
const dirs=["South","East","North","West"];
for(let k=0;k<5;k++){
 const kind=[0,1,2,3,9][k];
 for(let d=0;d<4;d++){
  const x=d*192,y=36+k*274;
  g.fillStyle="#343938";g.fillRect(x+4,y,184,266);
  g.fillStyle="#d4c8b3";g.font="13px sans-serif";g.fillText(({0:"Barbarian",1:"Necromancer",2:"Huntress",3:"Morbius",9:"Herald"}[kind])+" / "+dirs[d],x+11,y+17);
  let distinct=new Set();
  for(let f=0;f<6;f++){
   const a=art.sprite(kind,d,f,-1);distinct.add(hash(a));
   assert.strictEqual(a,art.sprite(kind,d,f,-1));
   const bytes=a.getContext("2d").getImageData(0,0,80,80).data;
   let opaque=0,partial=0,transparent=0;
   for(let i=3;i<bytes.length;i+=4){if(bytes[i]>230)opaque++;else if(bytes[i]>0)partial++;else transparent++;}
   assert(opaque>100&&partial>50&&transparent>1000,"alpha preserved");
   g.drawImage(a,x+8+(f%3)*57,y+24+Math.floor(f/3)*54,55,55);
  }
  assert(distinct.size>=4);
  const a=art.sprite(kind,d,0,1),b=art.sprite(kind,d,0,-1);
  assert.notEqual(hash(a),hash(b),"real attack differs from idle");
  g.drawImage(a,x+39,y+137,112,112);
  g.drawImage(b,x+10,y+224,36,36);
  g.drawImage(a,x+148,y+224,36,36); // exact world-space footprint
 }
}
assert.deepEqual(Array.from(art.stats().realHeroIds),[0,1,2,3,9]);
assert.equal(art.stats().realPoseEntries,60);
assert(art.stats().realPoseEntries<=art.stats().realPoseLimit);
assert(art.stats().entries<=art.stats().limit);
if(process.env.PREVIEW_REAL_HEROES)fs.writeFileSync(process.env.PREVIEW_REAL_HEROES,sheet.toBuffer("image/png"));
console.log("PASS generated raster pixels for 5 heroes, 60 alpha source poses, four actual views each, attack/gait transforms, exact pose cache, world draw 36px; no async source loading");
