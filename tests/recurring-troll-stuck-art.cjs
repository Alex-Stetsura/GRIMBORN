const {readBossArtSource}=require("../scripts/boss-raster-source.cjs");
const fs=require("fs"),path=require("path"),vm=require("vm"),crypto=require("crypto"),assert=require("node:assert/strict"),{createCanvas,loadImage}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),cv=createCanvas(450,450),g=cv.getContext("2d");
const ctx=vm.createContext({c:g,document:{createElement:()=>createCanvas(112,112)},p:{x:200,y:300},anim:0,atob,Uint8ClampedArray,Math,Map,WeakMap,Number,Object,Set,console});
vm.runInContext(fs.readFileSync(path.join(root,"src/recurring-shift-art.js"),"utf8")+";globalThis.A=RecurringShiftArt;",ctx);
vm.runInContext(readBossArtSource(path.join(root,"src/boss-art-v2.js"))+";globalThis.B=BossArtV2;",ctx);
const bytes=v=>v.getContext("2d").getImageData(0,0,v.width,v.height).data,hash=v=>crypto.createHash("sha256").update(bytes(v)).digest("hex");
(async()=>{
 const atlas=await loadImage(path.join(root,"art/source-raster/recurring-troll-stuck-native112-atlas.png")),hashes=new Set();
 const sheet=createCanvas(4*220,490),sc=sheet.getContext("2d");sc.fillStyle="#15171c";sc.fillRect(0,0,sheet.width,sheet.height);sc.fillStyle="#e8dcc2";sc.font="bold 19px sans-serif";sc.fillText("КАМЕННЫЙ ТРОЛЛЬ · исходная модель и новое состояние",12,24);sc.font="14px sans-serif";sc.fillText("Фаза II · четыре отдельные позы без дубины",12,48);
 for(let d=0;d<4;d++){
  const alternate=ctx.A.troll(d),old=ctx.B.sprite("8",2,d,0,0,false),ref=createCanvas(112,112);ref.getContext("2d").drawImage(atlas,112*d,0,112,112,0,0,112,112);
  assert.equal(alternate.width,112);const a=bytes(alternate),b=bytes(ref);let delta=0,cover=0,solid=0,bottom=0;
  for(let i=0;i<a.length;i+=4){assert.equal(a[i+3],b[i+3]);if(a[i+3]>16){cover++;bottom=Math.max(bottom,Math.floor(i/4/112));}if(a[i+3]>230)solid++;for(let k=0;k<3;k++)delta=Math.max(delta,Math.abs(a[i+k]-b[i+k]));}
  assert(delta<=2&&cover>2400&&solid/cover>.82&&bottom>=102&&bottom<=106);
  const hh=hash(alternate);hashes.add(hh);assert.notEqual(hh,hash(old));
  const e={big:true,type:8,phase:2,bossKind:"mapRecurring",x:200,y:210,recurringShiftState:"stuck",attackAnim:.8,specialAngle:[Math.PI/2,0,-Math.PI/2,Math.PI][d]};const before=JSON.stringify(e);
  assert(ctx.B.draw(e,200,210));assert.equal(JSON.stringify(e),before);const snap=ctx.B.deathSnapshot(e);assert.equal(snap.stuckClub,true);assert.equal(snap.dir,d);assert.equal(hash(ctx.B.spriteForSnapshot(snap)),hh);ctx.B.death({...e,bossVisual:snap},.25,200,210);
  e.recurringShiftState=null;e.attackAnim=0;ctx.B.draw(e,200,210);assert(!ctx.B.deathSnapshot(e).stuckClub);
  sc.drawImage(old,d*220+15,61,190,190);sc.drawImage(alternate,d*220+15,267,190,190);
 }
 assert.equal(hashes.size,4);
 sc.fillStyle="#e8dcc2";sc.font="bold 14px sans-serif";sc.fillText("С дубиной",12,258);sc.fillText("Без дубины, упёрся в опору",12,477);
 if(process.argv[2])fs.writeFileSync(process.argv[2],sheet.toBuffer("image/png"));
 console.log("PASS 4 true matching new native 112 stuck poses, exact RGBA, feet anchored, actual rendered/death snapshot keeps alternate body, normal raster unchanged.");
})().catch(err=>{console.error(err);process.exit(1)});
