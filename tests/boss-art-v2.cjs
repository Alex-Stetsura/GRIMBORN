const {readBossArtSource}=require('../scripts/boss-raster-source.cjs');
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),crypto=require("node:crypto");
const {createCanvas}=require("@napi-rs/canvas"),root=path.resolve(__dirname,"..");
const C=createCanvas(420,420),g=C.getContext("2d");
const ctx=vm.createContext({atob,Uint8ClampedArray,document:{createElement(){return createCanvas(112,112)}},c:g,anim:0,p:{x:100,y:100},Math:Object.assign(Object.create(Math),{random(){throw new Error("Graphics RNG")}})});
vm.runInContext(readBossArtSource(path.join(root,"src/boss-art-v2.js"))+";globalThis.B=BossArtV2",ctx);
const B=ctx.B,hash=x=>crypto.createHash("sha256").update(x.getContext("2d").getImageData(0,0,x.width,x.height).data).digest("hex");
const profiles=B.profiles;assert.equal(profiles.length,49);let items=0;
for(const {id} of profiles){
 let phaseS=new Set();for(let p=1;p<=3;p++){
  const views=new Set([0,1,2,3].map(d=>hash(B.sprite(id,p,d,0,0))));assert(views.size>=3,id+" views "+p);
  phaseS.add(hash(B.sprite(id,p,0,0,0)));
  for(let d=0;d<4;d++){
   const idle=B.sprite(id,p,d,0,0);assert.equal(idle.width,["forest","cave","swamp","fortress"].includes(id)?224:112);assert.equal(B.sprite(id,p,d,0,0),idle);
   const gait=new Set([0,1,2,3,4,5].map(f=>hash(B.sprite(id,p,d,f,0))));assert(gait.size>=2,id+" gait "+p+" "+d);
   // Non-humanoid special actions may use their attack geometry and state-independent limbs.
   const pose=B.sprite(id,p,d,4,2);assert.equal(pose.width,["forest","cave","swamp","fortress"].includes(id)?224:112);items+=8;
   if(!["12","15","35","forest","34"].includes(id))assert.notEqual(hash(idle),hash(pose),id+" attack");
  }
 }
 assert.equal(phaseS.size,3,id+" phases");
}
assert.notEqual(hash(B.sprite("village",3,0,1,1,false)),hash(B.sprite("village",3,0,1,1,true)));
assert(B.cacheSize()<=B.MAX_CACHE);assert.equal(B.pickKey({type:0,big:false}),null);assert.equal(B.pickKey({type:0,big:true,finalGuardian:true,guardianId:"forest"}),"forest");
const e={big:true,type:0,phase:2,x:0,y:0};const snap=JSON.stringify(e);B.draw(e,200,210);assert.equal(JSON.stringify(e),snap);e.x=10;ctx.anim=.2;assert.equal(B.pose(e,"0").dir,1);e.y=-20;ctx.anim=.4;assert.equal(B.pose(e,"0").dir,2);e.warn=.4;e.specialAngle=Math.PI;assert.equal(B.pose(e,"0").dir,3);
B.death({big:true,type:0,phase:1},.4,200,210);
console.log("PASS actual native 112/224px Canvas atlas",profiles.length,"models, directions, phases, gait, attacks, arm detachment, renderer-only state, bounded",B.cacheSize(),"cache; >",items,"pose samples");
if(process.env.BOSS_SHEET){
 const show=profiles.filter(x=>["0","1","2","3","4","5","6","7","8","9","10","11","12","21","22","25","26","29","30","33","34","37","38","judge","forest","cave","village","swamp","fortress","cathedral","necropolis","abyss"].includes(x.id));
 const out=createCanvas(8*250,Math.ceil(show.length/8)*300),c=out.getContext("2d");
 c.fillStyle="#15161c";c.fillRect(0,0,out.width,out.height);c.imageSmoothingEnabled=false;
 for(let i=0;i<show.length;i++){const x=i%8*250,y=Math.floor(i/8)*300,d=show[i];c.fillStyle="#20232b";c.fillRect(x+4,y+4,242,292);c.fillStyle="#d4c3a5";c.font="bold 14px sans-serif";c.textAlign="center";c.fillText(d.name,x+125,y+22);c.fillStyle="#15161b";for(let j=0;j<3;j++){c.fillRect(x+7+j*80,y+27,76,108);c.drawImage(B.sprite(d.id,j+1,0,2,0,j>0),x+6+j*80,y+30,80,80);}
 c.fillStyle="#baa98e";c.font="11px sans-serif";c.fillText("I                 II                 III",x+125,y+125);for(let j=0;j<3;j++)c.drawImage(B.sprite(d.id,3,j+1,3,1,true),x+5+j*80,y+142,80,80);c.fillText("право       спина        лево",x+125,y+234);c.drawImage(B.sprite(d.id,3,0,4,2,true),x+104,y+241,42,42);}
 fs.writeFileSync(process.env.BOSS_SHEET,out.toBuffer("image/png"));
}
