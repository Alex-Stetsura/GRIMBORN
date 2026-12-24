/* Actual index + real Canvas 390x844 portrait before/after comparison. */
const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),{createCanvas}=require("@napi-rs/canvas"),root=path.resolve(__dirname,".."),baseline=process.argv[2]||path.resolve(root,"../grimborn-109-forest-regions-integration");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0]
.replace("return {run,get,storage,events,frames,","return {ctx,run,get,storage,events,frames,")
.replace("ctx.window=ctx;","ctx.Image=function(){const im=new (require('@napi-rs/canvas').Image)(),d=Object.getOwnPropertyDescriptor(require('@napi-rs/canvas').Image.prototype,'src');Object.defineProperty(im,'src',{set(v){const f=path.join(dir,v);if(fs.existsSync(f))d.set.call(im,fs.readFileSync(f));}});return im;};ctx.window=ctx;")
.replace('const root=path.resolve(__dirname,\'..\');','const root=path.resolve(__dirname,\'..\');const {createCanvas}=require("@napi-rs/canvas");')
.replace(/ function el\(id\)\{[^\n]*\n/," function el(id){const classes=new Set(),handlers={},cv=createCanvas(1,1);Object.assign(cv,{id,style:{},handlers,innerHTML:'',textContent:'',classList:{add(x){classes.add(x)},remove(x){classes.delete(x)},toggle(x,b){if(b===undefined)b=!classes.has(x);b?classes.add(x):classes.delete(x)},contains(x){return classes.has(x)}},addEventListener(k,f){handlers[k]=f},setPointerCapture(){},appendChild(){},remove(){},setAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},getBoundingClientRect(){return {width:160,height:130,left:0,top:0}},focus(){}});return cv;}\n");
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
(async()=>{
 const w=390,h=844,old=load(baseline,[w,h]),next=load(root,[w,h]),sheet=createCanvas(4*w,3*h),g=sheet.getContext("2d");
 await new Promise(resolve=>setTimeout(resolve,300));
 for(const app of [old,next]){
  app.run('main();hero=2;level=0;map=0;start();morbiusEncounterDone=false;p.x=morbiusPoint.x;p.y=morbiusPoint.y;time=10;anim=0;render()');
  assert(app.run('ForestLandmarks.ready()&&ForestLandmarks.stats().assets.scenes&&ForestLandmarks.stats().assets.arena'));
 }
 const loreOld=old.get("game").toBuffer("image/png"),loreNew=next.get("game").toBuffer("image/png");assert(loreOld.equals(loreNew),"lore scene and game world should be pixel-identical before duel");
 if(process.env.MORBIUS_LORE_PREVIEW)fs.writeFileSync(process.env.MORBIUS_LORE_PREVIEW,loreNew);
 for(const app of [old,next])app.run('startMorbiusEncounter()');
 await new Promise(resolve=>setTimeout(resolve,300));assert(next.run('[1,2,3].every(x=>BossArtV2.morbiusReady(x))'));
 for(let phase=1;phase<=3;phase++){
  const traces=[];
  for(const [app,col] of [[old,0],[next,2]]){
   const r=app.run;const capture=[];
   for(let index=0;index<2;index++){
    r('p.x=morbiusPoint.x;p.y=morbiusPoint.y;p.hp=p.max=1e6;p.inv=0;boss.phase='+phase+';boss.hp=boss.max*[1,.6,.25]['+(phase-1)+'];boss.x=p.x+55;boss.y=p.y-36;boss.mNextPattern='+index+';boss.mTransition=0;boss.mRecovery=0;morbiusBeginWarning(boss,Math.atan2(p.y-boss.y,p.x-boss.x));boss.mWarn=boss.mWarnMax*.55;');
    capture.push(r('JSON.stringify({phase:boss.phase,hp:boss.hp,max:boss.max,x:boss.x,y:boss.y,damage:boss.mDamage,pattern:boss.mPattern,zones:boss.mZones,duration:boss.mDuration,warn:boss.mWarn})'));
    r('render()');
    if(index===0)g.drawImage(app.get("game"),col*w,(phase-1)*h,w,h);
    r('morbiusFinishWarning(boss);advanceMorbiusAttack(boss,boss.mDuration*.42);anim+=.12;render()');
    capture.push(r('JSON.stringify({x:boss.x,y:boss.y,mActive:boss.mActive,mElapsed:boss.mElapsed,mHit:boss.mHit,pHP:p.hp,pX:p.x,pY:p.y})'));
    if(index===0)g.drawImage(app.get("game"),(col+1)*w,(phase-1)*h,w,h);
   }
   traces.push(capture);
  }
  assert.deepEqual(traces[0],traces[1],"attack timing, actual geometry, hit/movement state identical phase "+phase);
 }
 if(process.env.MORBIUS_WORLD_PREVIEW)fs.writeFileSync(process.env.MORBIUS_WORLD_PREVIEW,sheet.toBuffer("image/png"));
 console.log("PASS full native Canvas portrait index before/after, exact unchanged lore scene + real arena, all six live warnings/attacks deterministic identical geometry/timing/damage/positions.");
})().catch(e=>{console.error(e);process.exit(1)});
