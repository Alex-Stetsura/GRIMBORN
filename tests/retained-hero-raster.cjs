/* Native 390x844 index render: retained heroes and both bat paths. */
const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),{createCanvas}=require("@napi-rs/canvas"),root=path.resolve(__dirname,"..");
const code=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0]
 .replace("const root=path.resolve(__dirname,'..');","const root=path.resolve(__dirname,'..'); const {createCanvas}=require('@napi-rs/canvas');")
 .replace("ctx.window=ctx;","ctx.Image=function(){const im=new (require('@napi-rs/canvas').Image)(),d=Object.getOwnPropertyDescriptor(require('@napi-rs/canvas').Image.prototype,'src');Object.defineProperty(im,'src',{set(v){const f=path.join(dir,v);if(fs.existsSync(f))d.set.call(im,fs.readFileSync(f));}});return im;};ctx.window=ctx;")
 .replace(/ function el\(id\)\{[^\n]*\n/," function el(id){const classes=new Set(),handlers={},cv=createCanvas(1,1);Object.assign(cv,{id,style:{},handlers,innerHTML:'',textContent:'',classList:{add(x){classes.add(x)},remove(x){classes.delete(x)},toggle(x,b){if(b===undefined)b=!classes.has(x);b?classes.add(x):classes.delete(x)},contains(x){return classes.has(x)}},addEventListener(k,f){handlers[k]=f},setPointerCapture(){},appendChild(){},remove(){},setAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},getBoundingClientRect(){return {width:160,height:130,left:0,top:0}},focus(){}});return cv;}\n");
const load=new Function("require","__dirname",code+";return load;")(require,__dirname),app=load(root,[390,844]),r=app.run;
const hash=c=>crypto.createHash("sha256").update(c.toBuffer("image/png")).digest("hex");
function alpha(cv){
 const d=cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data;
 let solid=0,partial=0,clear=0;for(let i=3;i<d.length;i+=4){if(d[i]>230)solid++;else if(d[i])partial++;else clear++;}
 assert(solid>60&&partial>15&&clear>1000);
}
(async()=>{
 await new Promise(resolve=>setTimeout(resolve,300));
 const sheet=createCanvas(3*390,3*844+114),g=sheet.getContext("2d");
 g.fillStyle="#262c2b";g.fillRect(0,0,sheet.width,sheet.height);g.fillStyle="#e0cba2";g.font="bold 22px sans-serif";
 const dirs=["South","East","North","West"];
 for(const [row,id] of [1,3,9].entries()){
  const names={1:"Necromancer",3:"Morbius",9:"Herald"},top=row*(844+38);
  g.fillStyle="#e0cba2";g.fillText(names[id]+" / 390×844 native render",12,top+25);
  r(`main();hero=${id};save.morbiusHero=true;start();map=0;gameSettings.lighting=false;gameSettings.particles=false;time=100;anim=3;p.hp=p.max=500;p.x=p.y=400;p.dx=1;p.dy=0;spawnCD=99999;nextBoss=99999;enemies=[];gems=[];fx=[];render()`);
  const game=app.get("game");assert(game.width>100&&game.height>200,"native backend actual game resolution");
  // Idle portrait is exactly the same front atlas frame.
  const a=r(`GraphicsPacks.heroSprite(${id},0,0,-1)`);assert.equal(r(`MenuIcons.hero(${id})`).match(/<img src="([^"]+)"/)[1],a.toDataURL("image/png"));alpha(a);
  const seen=new Set(),attackSeen=new Set();
  for(let d=0;d<4;d++){
   const q=r(`GraphicsPacks.heroSprite(${id},${d},0,-1)`),at=r(`GraphicsPacks.heroSprite(${id},${d},1,1)`);
   assert(!seen.has(hash(q)));seen.add(hash(q));assert(!attackSeen.has(hash(at)));attackSeen.add(hash(at));alpha(q);alpha(at);
  }
  g.drawImage(game,0,top+38,390,844);
  // Real attack path, with manually committed shout on its longer release.
  if(id===9)r('HeraldShouts.request("rage");time+=.24;HeraldShouts.tick();time+=.1;anim+=.14;render()');
  else r('enemies=[{type:0,x:p.x+40,y:p.y,hp:500,max:500,dead:false}];shoot(enemies[0]);anim+=.16;time+=.16;updatePlayerShots(.08);render()');
  g.drawImage(game,390,top+38,390,844);
  r('p.dash=0;p.burst=0;p.dx=1;p.dy=0;dash();anim+=.06;render()');
  assert(r('p.burst>0&&!!AnimationState.dashVisual'));g.drawImage(game,780,top+38,390,844);
 }
 // Front-facing summon/transform and flight-facing projectile both use the same
 // generated anatomy and wing phases. Evolved sprites are truly different.
 const batSet=new Set();
 for(const evo of [false,true])for(const right of [false,true])for(let f=0;f<6;f++){
  const instance=r(`HeroArtV2.batSprite(${f},${evo},${right})`);alpha(instance);
  assert(!batSet.has(hash(instance)),"distinct real bat pose "+[evo,right,f]);batSet.add(hash(instance));
  if(right)assert.equal(instance,r(`WeaponArtV2.projectileAsset("bat",${evo},${f})`));
  else {const native=r(`(()=>{const original=window.HeroArtV2;let called=null;window.HeroArtV2={...original,batSprite(...args){called=original.batSprite(...args);return called;}};try{c.save();c.translate(30,40);window.drawMorbiusBat(${f},${evo});c.restore();return called;}finally{window.HeroArtV2=original;}})()`);assert.equal(instance,native);}
 }
 assert.equal(r("HeroArtV2.stats().batRaw"),6);assert.equal(r("HeroArtV2.stats().batFrames"),24);assert(r("HeroArtV2.stats().entries<=HeroArtV2.stats().limit"));
 if(process.env.RETAINED_HERO_GAME_PREVIEW)fs.writeFileSync(process.env.RETAINED_HERO_GAME_PREVIEW,sheet.toBuffer("image/png"));
 console.log("PASS actual 390x844 index with real art assets, 3 retained heroes, 12 unique front/direction/attack frames, exact menu icons, real shoot/shout/dash, 24 distinct bat frames in both real drawing paths");
})().catch(e=>{console.error(e);process.exit(1)});
