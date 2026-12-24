/* Full actual index + renderer, native Canvas 390x844 portrait. */
const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),{createCanvas}=require("@napi-rs/canvas"),root=path.resolve(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0]
.replace("return {run,get,storage,events,frames,","return {ctx,run,get,storage,events,frames,")
.replace("ctx.window=ctx;","ctx.Image=function(){const im=new (require('@napi-rs/canvas').Image)(),d=Object.getOwnPropertyDescriptor(require('@napi-rs/canvas').Image.prototype,'src');Object.defineProperty(im,'src',{set(v){const f=path.join(dir,v);if(fs.existsSync(f))d.set.call(im,fs.readFileSync(f));}});return im;};ctx.window=ctx;")
.replace('const root=path.resolve(__dirname,\'..\');','const root=path.resolve(__dirname,\'..\');const {createCanvas}=require("@napi-rs/canvas");')
.replace(/ function el\(id\)\{[^\n]*\n/," function el(id){const classes=new Set(),handlers={},cv=createCanvas(1,1);Object.assign(cv,{id,style:{},handlers,innerHTML:'',textContent:'',classList:{add(x){classes.add(x)},remove(x){classes.delete(x)},toggle(x,b){if(b===undefined)b=!classes.has(x);b?classes.add(x):classes.delete(x)},contains(x){return classes.has(x)}},addEventListener(k,f){handlers[k]=f},setPointerCapture(){},appendChild(){},remove(){},setAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},getBoundingClientRect(){return {width:160,height:130,left:0,top:0}},focus(){}});return cv;}\n");
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
(async()=>{
 const w=390,h=844,app=load(root,[w,h]),r=app.run,sheet=createCanvas(3*w,2*h),g=sheet.getContext("2d");
 assert.equal(r("JSON.stringify(EnemyTypes.bossPool())"),"[0,1,2,3,5,6]");
 r('hero=2;start();map=0;time=180;anim=0;spawnCD=99999;nextBoss=99999;enemies.length=0;gems.length=0;fx.length=0;Object.assign(p,LocationGeometry.free(map,670,670,12));var roster=[];for(let i=0;i<6;i++){spawn(true);roster.push(boss);}');
 assert(r('roster.every((e,i)=>e.type===EnemyTypes.bossPool()[i])'));
 await new Promise(resolve=>setTimeout(resolve,350));assert(r('EnemyTypes.bossPool().every(id=>BossArtV2.paintedReady(id))'));
 for(let i=0;i<6;i++){
  // Use actual spawned model and real recurring attack telegraph generation.
  r('enemies=[roster['+i+']];boss=enemies[0];Object.assign(boss,LocationGeometry.free(map,p.x+55,p.y-48,24));boss.hp=boss.max*.45;boss.phase=2;boss.warn=0;boss.specialActive=0;boss.attackAnim=0;boss.attack=0;updateMartyrBoss(boss,.05,89);render();');
  assert(r('boss.warn>0&&boss.specialZones.length>0&&BossArtV2.paintedReady(boss.type)'));
  g.drawImage(app.get("game"),i%3*w,Math.floor(i/3)*h,w,h);
 }
 fs.writeFileSync(process.env.FOREST_BOSS_WORLD||"/tmp/grimborn-106-forest-boss-world.png",sheet.toBuffer("image/png"));
 console.log("PASS full native Canvas portrait index path, actual six scheduled Forest bosses and live phase-2 attack telegraphs.");
})().catch(e=>{console.error(e);process.exit(1)});
