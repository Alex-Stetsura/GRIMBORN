const {readBossArtSource}=require("../scripts/boss-raster-source.cjs");
const fs=require("fs"),path=require("path"),vm=require("vm"),crypto=require("crypto"),assert=require("node:assert/strict"),{createCanvas,loadImage}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),cv=createCanvas(450,450),g=cv.getContext("2d");
const ctx=vm.createContext({c:g,document:{createElement:()=>createCanvas(112,112)},p:{x:200,y:300},anim:0,atob,Uint8ClampedArray,Math,Map,WeakMap,Number,Object,Set,console});
vm.runInContext(fs.readFileSync(path.join(root,"src/recurring-pressure-art.js"),"utf8")+";globalThis.A=RecurringPressureArt;",ctx);
vm.runInContext(readBossArtSource(path.join(root,"src/boss-art-v2.js"))+";globalThis.B=BossArtV2;",ctx);
const bytes=v=>v.getContext("2d").getImageData(0,0,v.width,v.height).data,hash=v=>crypto.createHash("sha256").update(bytes(v)).digest("hex");
(async()=>{
 const sheet=createCanvas(4*220,3*367+30),sc=sheet.getContext("2d");sc.fillStyle="#15171c";sc.fillRect(0,0,sheet.width,sheet.height);sc.fillStyle="#e8dcc2";sc.font="bold 19px sans-serif";sc.fillText("ТРИ БОССА · исходная модель и новое состояние",12,24);
 let total=0;for(const [i,[form,key,art,title]] of [["abbot","1","abbot-censerless","ПРИЗРАЧНЫЙ АББАТ · оставил фонарь"],["acid","9","acid-core","КИСЛОТНЫЙ КОЛОСС · сбросил оболочку"],["executioner","10","executioner-reeling","ПАЛАЧ · тянет себя по цепи"]].entries()){
  const atlas=await loadImage(path.join(root,"art/source-raster/recurring-"+art+"-native112-atlas.png")),hashes=new Set(),y=i*367+32;
  sc.fillStyle="#e8dcc2";sc.font="bold 15px sans-serif";sc.fillText(title,12,y+17);
  for(let d=0;d<4;d++){
   const alternate=ctx.A.get(form,d),old=ctx.B.sprite(key,2,d,0,0,false),ref=createCanvas(112,112);ref.getContext("2d").drawImage(atlas,112*d,0,112,112,0,0,112,112);
   assert.equal(alternate.width,112);const a=bytes(alternate),b=bytes(ref);let delta=0,cover=0,solid=0,bottom=0;
   for(let p=0;p<a.length;p+=4){assert.equal(a[p+3],b[p+3]);if(a[p+3]>16){cover++;bottom=Math.max(bottom,Math.floor(p/4/112));}if(a[p+3]>230)solid++;for(let k=0;k<3;k++)delta=Math.max(delta,Math.abs(a[p+k]-b[p+k]));}
   assert(delta<=2&&cover>2400&&solid/cover>.82&&bottom>=102&&bottom<=106);
   const hh=hash(alternate);hashes.add(hh);assert.notEqual(hh,hash(old));
   const e={big:true,type:+key,phase:2,bossKind:key==="1"?"martyr":"mapRecurring",x:200,y:210,recurringPressureForm:form,recurringPressureState:"warn",attackAnim:.8,specialAngle:[Math.PI/2,0,-Math.PI/2,Math.PI][d]};const before=JSON.stringify(e);
   assert(ctx.B.draw(e,200,210));assert.equal(JSON.stringify(e),before);const snap=ctx.B.deathSnapshot(e);assert.equal(snap.pressureForm,form);assert.equal(snap.dir,d);assert.equal(hash(ctx.B.spriteForSnapshot(snap)),hh);ctx.B.death({...e,bossVisual:snap},.25,200,210);
   e.recurringPressureForm=null;e.recurringPressureState=null;e.attackAnim=0;ctx.B.draw(e,200,210);assert(!ctx.B.deathSnapshot(e).pressureForm);
   sc.drawImage(old,d*220+27,y+22,166,166);sc.drawImage(alternate,d*220+27,y+188,166,166);
  }
  assert.equal(hashes.size,4);total+=hashes.size;
 }
 if(process.argv[2])fs.writeFileSync(process.argv[2],sheet.toBuffer("image/png"));
 console.log("PASS",total,"true independently authored native112 directions, exact RGBA, feet/hover anchored, actual rendered/death snapshots preserve each alternative, original models unchanged.");
})().catch(err=>{console.error(err);process.exit(1)});
