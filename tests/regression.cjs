/* Node VM regression: original and refactored classic scripts run against identical
   deterministic DOM/canvas/storage stubs. No browser/real-device FPS claim. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
function load(dir, viewport=[390,844]){
 const elements=new Map(),storage=new Map(),events={},frames=[],calls=[];
 let capture=false;
 const canvasContext=()=>new Proxy({},{
  get(o,k){if(k in o)return o[k];if(k==='createRadialGradient'||k==='createLinearGradient')return ()=>({addColorStop(){}});return (...args)=>{if(capture)calls.push([k,...args.map(a=>typeof a==='object'?'object':a)]);};},
  set(o,k,v){o[k]=v;if(capture)calls.push(['set',k,typeof v==='object'?'object':v]);return true;}
 });
 function el(id){const classes=new Set();const handlers={};return {id,width:0,height:0,style:{},handlers,innerHTML:'',textContent:'',classList:{add(x){classes.add(x)},remove(x){classes.delete(x)},toggle(x,b){if(b===undefined)b=!classes.has(x);b?classes.add(x):classes.delete(x)},contains(x){return classes.has(x)}},getContext:()=>canvasContext(),addEventListener(k,f){handlers[k]=f},setPointerCapture(){},appendChild(){},remove(){}}}
 function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}
 const doc={getElementById:get,createElement:()=>el('new'),body:el('body'),addEventListener(k,f){events[k]=f},hidden:false};
 storage.set('cb03',JSON.stringify({gold:777,kills:2,awards:[0],forest:true,mapChart:true,morbius:true,customField:123,ranger:{damage:2}}));
 storage.set('cb_settings',JSON.stringify({music:false,fps:true}));
 let seed=12345678,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 let math=Object.create(Math);math.random=rand;
 const ctx=vm.createContext({document:doc,console:{log(){},warn(){}},Math:math,innerWidth:viewport[0],innerHeight:viewport[1],performance:{now:()=>0},requestAnimationFrame:f=>frames.push(f),addEventListener:(k,f)=>events[k]=f,setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},alert:msg=>{throw Error(msg)}});
 ctx.window=ctx;ctx.globalThis=ctx;
 const run=code=>vm.runInContext(code,ctx);
 const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
 for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)){
  const src=match[1].match(/src="([^"]+)"/);
  run(src?fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8'):match[2]);
 }
 return {run,get,storage,events,frames,resetSeed(){seed=12345678},capture(fn){calls.length=0;capture=true;fn();capture=false;return JSON.stringify(calls)}};
}
function menuTest(app){
 let {run,get,events}=app;
 assert.match(get('panel').innerHTML,/GRIMBORN/);
 run('openSettings()');assert.match(get('panel').innerHTML,/НАСТРОЙКИ/);
 run('heroSelect()');assert.match(get('panel').innerHTML,/ГЕРОИ/);
 run('shop()');assert.match(get('panel').innerHTML,/МАГАЗИН/);
 run('book()');assert.match(get('panel').innerHTML,/ДОСТИЖЕНИЯ/);
 run('main();start()');assert.equal(run('state'),'play');
 const old=run('p.x');events.keydown({code:'KeyD',preventDefault(){}});run('update(.045)');events.keyup({code:'KeyD'});assert(run('p.x')>old);
 const handlers=get('game').handlers;
 handlers.pointerdown({clientX:100,clientY:100,pointerId:1});
 handlers.pointermove({clientX:160,clientY:100,pointerId:1});
 const prior=run('p.x');run('update(.045)');assert(run('p.x')>prior);handlers.pointerup({pointerId:1});assert.equal(run('mx'),0);
 get('dash').handlers.pointerdown({preventDefault(){}});assert(run('p.dash')>0);
 run('pause()');assert.equal(run('state'),'pause');run('resume()');assert.equal(run('state'),'play');
 run('openWorldMap()');assert.equal(run('state'),'pause');assert.match(get('panel').innerHTML,/СЛЕД КРОВИ/);run('resume()');
 run('gold=100;finish(true)');const save=JSON.parse(app.storage.get('cb03'));assert.equal(save.gold,877);assert.equal(save.customField,123);
}
const snapshot='JSON.stringify({p,enemies:enemies.map(({bossKind,immortalBy,shieldTarget,...e})=>({...e,immortalBy:immortalBy?enemies.indexOf(immortalBy):null,shieldTarget:shieldTarget?enemies.indexOf(shieldTarget):null})),shots:shots.map(({hitTargets,...b})=>({...b,hitTargets:hitTargets.map(e=>enemies.indexOf(e))})),enemyShots,gems,poisonPools,time,kills,gold,save,spawnCD,nextBoss,state})';
function trace(app,heroId){
 const {run}=app;app.resetSeed();
 run(`hero=${heroId};save.morbiusHero=true;start();p.hp=p.max=100000;p.damage=35;p.bolt=2;p.fire=2;p.spear=2;p.poison=2;p.ice=2;p.gust=2;p.dragon=2;p.blades=2;p.multi=2;p.need=1e9;time=175;nextBoss=180`);
 const out=[];
 for(let i=0;i<1800;i++){
  run(`keys={KeyD:${i%240<70},KeyW:${i%240>=70&&i%240<140}};update(.035);fx=fx.filter(f=>f.life>0);for(const f of fx)f.life-=.035;anim+=.035`);
  if(i%30===0)out.push(JSON.parse(run(snapshot)));
 }
 return out;
}
function special(app){
 const {run}=app;
 run('start();p.x=morbiusPoint.x;p.y=morbiusPoint.y;update(.01)');
 assert(run('morbiusFight&&boss.morbiusBoss'));run('boss.hp=boss.max*.25;update(.05)');assert.equal(run('boss.phase'),3);run('hit(boss,1e9,"ice")');assert(run('save.morbiusHero&&!morbiusFight&&!boss'));
 run('main();start();level=2;time=1500;update(.01)');assert(run('!!portal'));run('p.x=portal.x;p.y=portal.y;enterPortal()');assert(run('portalMode'));
}
const baseline=process.env.GRIMBORN_BASELINE;
for(const viewport of [[1024,768],[390,844]]){
 const current=load(root,viewport);menuTest(current);special(load(root,viewport));
 if(baseline){menuTest(load(baseline,viewport));special(load(baseline,viewport));}
 console.log('Menu, keyboard, touch, dash, pause, map, storage, Morbius and portal:',viewport.join('x'),'PASS');
}
assert.equal(load(root).frames.length,1,'only one frame loop scheduled at boot');
for(const h of [0,1,2,3]){
 const current=trace(load(root),h);
 if(baseline)assert.deepEqual(current,trace(load(baseline),h),'deterministic combat trace hero '+h);
 console.log('63s deterministic all-weapons trace hero',h,'PASS');
}
const a=load(root);a.run('start();p.crit=0;let soundKinds=[];soundtrack.playSfx=(kind)=>soundKinds.push(kind);let observedDeaths=0;GameEvents.on("enemy:death",()=>observedDeaths++);let e={x:10,y:0,hp:10,max:10,type:0,dead:false};hit(e,1,"ice");hit(e,1,"poison");hit(e,100,"lightning");hit(e,100,"normal")');
assert.equal(a.run('soundKinds.join(",")'),'ice,poison,lightning');assert.equal(a.run('observedDeaths'),1);
a.run('addShot({x:1,y:2,life:0,kind:"fire",hitTargets:[e]});let oldShot=shots[0];recycleExpired(shots,shotPool);addShot({x:5,y:2,life:1,hitTargets:[]});');
assert(a.run('shots[0]===oldShot&&shots[0].kind===undefined&&shots[0].hitTargets.length===0'));
a.run('EnemyTypes.register(8,{stats:t=>[33,20,7],spawnChance:1,init:e=>e.custom=true});start();spawn()');assert(a.run('enemies[0].type===8&&enemies[0].custom'));
a.run('BossTypes.register("custom",e=>e.customBoss=true);let customBoss={bossKind:"custom"};BossTypes.update(customBoss,.01,1)');assert(a.run('customBoss.customBoss'));
a.run('registerWeapon("testWeapon",{initialLevel:1,targetRequired:false,fire:()=>p.testWeaponCD=9});start();updateWeapons(.01)');assert.equal(a.run('p.testWeaponCD'),9);
console.log('Single-loop, event routing, projectile reuse, enemy/boss/weapon extension PASS');
if(baseline){
 for(const h of [0,1,2,3]){
  function drawing(app){
   app.run(`hero=${h};start();time=23;anim=23;p.dragon=2;p.blades=2;p.fire=1;spawn();spawn(true);render()`);
   return app.capture(()=>app.run('render()'));
  }
  assert.equal(drawing(load(root)),drawing(load(baseline)),'Canvas draw commands match hero '+h);
 }
 console.log('Canvas drawing command parity: 4 heroes PASS (not pixel screenshot testing)');
}
const stress=load(root);
stress.run('hero=2;start();p.hp=p.max=1e6;p.need=1e9;p.bolt=2;p.fire=3;p.spear=3;p.ice=2;p.poison=3;p.dragon=2;p.gust=2;p.blades=2;p.multi=4;time=172;nextBoss=180');
for(let i=1;i<=1800;i++){
 assert.equal(stress.frames.length,1);
 stress.frames.shift()(i*1000/60);
}
assert(stress.run('state==="play"&&fx.length<=250&&enemies.length<=131'));
assert(stress.run('effectPool.available<=300&&shotPool.available<=200'));
assert.match(stress.run('fpsCounter.textContent'),/60 FPS|59 FPS|61 FPS/);
console.log('1800 real loop callbacks with drawing stubs, bounded pools, FPS counter PASS');
