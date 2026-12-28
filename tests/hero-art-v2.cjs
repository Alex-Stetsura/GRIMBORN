const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),crypto=require("node:crypto");
let native=null;try{native=require("@napi-rs/canvas");}catch{}
const root=path.join(__dirname,"..");
function makeCanvas(){
 if(native)return native.createCanvas(1,1);
 let hash=2166136261,count=0;
 const mix=(k,v)=>{for(const n of JSON.stringify([k,v]))hash=Math.imul(hash^n.charCodeAt(0),16777619)>>>0;count++;};
 const c={fillRect(...args){mix("R",args);},set fillStyle(v){mix("F",v);},set imageSmoothingEnabled(v){mix("S",v);}};
 return {width:0,height:0,getContext:()=>c,toBuffer:()=>Buffer.from(hash.toString(16)+":"+count)};
}
const doc={createElement(type){assert.equal(type,"canvas");return makeCanvas();}},ctx=vm.createContext({document:doc,window:{},Math,atob,Uint8ClampedArray});
vm.runInContext(fs.readFileSync(path.join(root,"src/hero-art-v2.js"),"utf8"),ctx);
const art=ctx.window.HeroArtV2,png=s=>crypto.createHash("sha256").update(s.toBuffer("image/png")).digest("hex");
const names=["Barbarian","Necromancer","Huntress","Morbius","Berserker","Cursed knight","Witch","Spellcaster","Arachnid","Herald"];
const preview=native?.createCanvas(4*158+154,10*120+62),g=preview?.getContext("2d")||{fillRect(){},fillText(){},drawImage(){}};g.fillStyle="#151a20";g.fillRect(0,0,preview.width,preview.height);g.imageSmoothingEnabled=false;g.fillStyle="#dfcfac";g.font="bold 20px sans-serif";g.fillText("GRIMBORN / NOCTURNE CHARACTER ATLAS",14,27);
g.font="12px sans-serif";[0,1,2,3].forEach((d)=>g.fillText(["Front","Right","Back","Left"][d],164+d*158,51));
let count=0;const globalIdle=new Set();
for(let h=0;h<10;h++){
 g.fillStyle="#49463c";g.fillRect(10,58+h*120,preview.width-20,1);g.fillStyle="#c7b48f";g.font="14px sans-serif";g.fillText(names[h],12,98+h*120);
 for(let d=0;d<4;d++){
  const walk=new Set(),attacks=new Set();
  for(let f=0;f<6;f++){const s=art.sprite(h,d,f,-1);assert.equal(s.width,80);assert.equal(s.height,80);walk.add(png(s));count++;}
  for(let a=0;a<4;a++){attacks.add(png(art.sprite(h,d,0,a)));count++;}
  assert(walk.size>=4,"walk "+h+" "+d);assert(attacks.size>=4,"attacks "+h+" "+d);
  const sprite=art.sprite(h,d,0,-1), sig=png(sprite);assert(!globalIdle.has(sig),"duplicate idle "+h+" "+d);globalIdle.add(sig);
  assert.strictEqual(sprite,art.sprite(h,d,0,-1));
  g.drawImage(sprite,157+d*158,68+h*120,106,106);
  // A true 36px world-size sample next to the magnified inspectable model.
  g.drawImage(art.sprite(h,d,2,1),266+d*158,134+h*120,36,36);
  if(h===8){assert.notEqual(png(art.sprite(h,d,0,4)),sig);}
 }
}
assert(art.stats().entries<=art.stats().limit);
if(preview&&process.env.PREVIEW_HERO_V2)fs.writeFileSync(process.env.PREVIEW_HERO_V2,preview.toBuffer("image/png"));
console.log("PASS all 10 heroes × four directions × six walk and four attack states, native 80px atlas, unique PNGs, spider spinnerets, bounded cache and exact key identity. States rendered: "+count+" ("+(native?"native PNG":"drawing signatures")+")");
