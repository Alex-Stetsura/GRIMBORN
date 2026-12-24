/* Native real-alpha atlas + full game index/render path with real Canvas backend. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{createCanvas,Image:NativeImage}=require("@napi-rs/canvas"),root=path.resolve(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0]
.replace("return {run,get,storage,events,frames,","return {ctx,run,get,storage,events,frames,")
.replace("ctx.window=ctx;","ctx.Image=function(){const im=new (require('@napi-rs/canvas').Image)(),d=Object.getOwnPropertyDescriptor(require('@napi-rs/canvas').Image.prototype,'src');Object.defineProperty(im,'src',{set(v){const f=path.join(dir,v);if(fs.existsSync(f))d.set.call(im,fs.readFileSync(f));}});return im;};ctx.window=ctx;")
.replace('const root=path.resolve(__dirname,\'..\');','const root=path.resolve(__dirname,\'..\');const {createCanvas}=require("@napi-rs/canvas");')
.replace(/ function el\(id\)\{[^\n]*\n/," function el(id){const classes=new Set(),handlers={},cv=createCanvas(1,1);Object.assign(cv,{id,style:{},handlers,innerHTML:'',textContent:'',classList:{add(x){classes.add(x)},remove(x){classes.delete(x)},toggle(x,b){if(b===undefined)b=!classes.has(x);b?classes.add(x):classes.delete(x)},contains(x){return classes.has(x)}},addEventListener(k,f){handlers[k]=f},setPointerCapture(){},appendChild(){},remove(){},setAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},getBoundingClientRect(){return {width:160,height:130,left:0,top:0}},focus(){}});return cv;}\n");
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
(async()=>{
 const w=390,h=640,app=load(root,[w,h]),r=app.run,sheet=createCanvas(4*w,2*h),g=sheet.getContext("2d");
 await new Promise(resolve=>setTimeout(resolve,300));assert(r('HeraldShouts.bitmapReady()'));
 const kinds=["terror","rupture","rage","apocalypse"];
 for(let i=0;i<kinds.length;i++){
  const k=kinds[i];
  r('main();hero=9;start();map=0;time=10;anim=2.4;p.hp=p.max=1e6;p.inv=1e9;p.need=1e9;spawnCD=1e9;nextBoss=1e9;enemies.length=0;gems.length=0;fx.length=0;Object.assign(p,LocationGeometry.free(map,400,400,12));');
  if(i===3)r('save.morbius=true;p.ultimateReady=true;ultimate();time+=.35');else r('HeraldShouts.request("'+k+'");time+=.14');
  r('render()');g.drawImage(app.get("game"),i*w,0,w,h);
  if(i===3)r('time+=.32;updateHeroUltimate(.04)');else r('time+=.22;HeraldShouts.tick()');
  r('time+=.24;render()');g.drawImage(app.get("game"),i*w,h,w,h);
 }
 fs.writeFileSync(process.env.HERALD_PREVIEW||"/tmp/herald-preview.png",sheet.toBuffer("image/png"));
 console.log("PASS full native Canvas entry renderer, four actual telegraph and bitmap release poses.");
})().catch(e=>{console.error(e);process.exit(1)});
