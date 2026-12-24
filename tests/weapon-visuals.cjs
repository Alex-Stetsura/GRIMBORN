/* Targeted renderer regression: actual source files, recording canvas stub. */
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
 function el(id){const classes=new Set();const handlers={};return {id,width:0,height:0,style:{},handlers,innerHTML:'',textContent:'',classList:{add(x){classes.add(x)},remove(x){classes.delete(x)},toggle(x,b){if(b===undefined)b=!classes.has(x);b?classes.add(x):classes.delete(x)},contains(x){return classes.has(x)}},getContext:()=>canvasContext(),addEventListener(k,f){handlers[k]=f},setPointerCapture(){},appendChild(){},remove(){},setAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},getBoundingClientRect(){return {width:160,height:130,left:0,top:0}},focus(){}}}
 function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}
 const doc={getElementById:get,createElement:()=>el('new'),querySelector:()=>null,querySelectorAll:()=>[],body:el('body'),addEventListener(k,f){events[k]=f},hidden:false};
 storage.set('cb03',JSON.stringify({gold:777,kills:2,awards:[0],forest:true,mapChart:true,morbius:true,customField:123,ranger:{damage:2}}));
 storage.set('cb_settings',JSON.stringify({music:false,fps:true}));
 let seed=12345678,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 let math=Object.create(Math);math.random=rand;
 const ctx=vm.createContext({crypto:{getRandomValues(a){a[0]=0xffffffff;return a;}},document:doc,console:{log(){},warn(){}},Math:math,innerWidth:viewport[0],innerHeight:viewport[1],performance:{now:()=>0},requestAnimationFrame:f=>frames.push(f),addEventListener:(k,f)=>events[k]=f,setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},alert:msg=>{throw Error(msg)}});
 ctx.window=ctx;ctx.globalThis=ctx;
 const run=code=>vm.runInContext(code,ctx);
 const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
 for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)){
  const src=match[1].match(/src="([^"]+)"/);
  run(src?fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8'):match[2]);
 }
 return {run,get,storage,events,frames,resetSeed(){seed=12345678},capture(fn){calls.length=0;capture=true;fn();capture=false;return JSON.stringify(calls)}};
}
const app=load(root);
app.run('start();p.dragon=2;time=3;anim=3;lights=[];');
const base={x:22,y:0,vx:150,vy:40,life:1,damage:14,pierce:1,hitTargets:[]};
const kinds=["spear","poison","ice","dragon","fire","arrow","bat","magic"];
const drawings=kinds.map(kind=>app.capture(()=>app.run('drawWeaponProjectile('+JSON.stringify({...base,kind})+')')));
assert.equal(new Set(drawings).size,kinds.length,'every projectile has its own drawable path');
for(const kind of ["fire","arrow","bat","magic"]){
 const normal=app.capture(()=>app.run('drawWeaponProjectile('+JSON.stringify({...base,kind,evolution:false})+')'));
 const evolved=app.capture(()=>app.run('drawWeaponProjectile('+JSON.stringify({...base,kind,evolution:true})+')'));
 assert.notEqual(normal,evolved,'evolved projectile must be visually distinct: '+kind);
}
const multi=app.capture(()=>app.run('drawWeaponProjectile('+JSON.stringify({...base,kind:'arrow',castKind:'multishot',evolution:false})+')'));
const single=app.capture(()=>app.run('drawWeaponProjectile('+JSON.stringify({...base,kind:'arrow',evolution:false})+')'));
assert.notEqual(multi,single,'multishot trail is distinct');

const drakeSizes=[12,15,19,24,29,44];
const models=[];
for(let rank=1;rank<=6;rank++){
 const args=rank===6?"5,true":rank+",false";
 const idle=app.capture(()=>app.run('dragonFrames.clear();dragonFrame(0,false,'+args+')'));
 const attack=app.capture(()=>app.run('dragonFrames.clear();dragonFrame(0,true,'+args+')'));
 assert.notEqual(idle,attack,'dragon jaw attack pose is distinct at rank '+rank);
 const wingsDown=app.capture(()=>app.run('dragonFrames.clear();dragonFrame(3,false,'+args+')'));
 assert.notEqual(idle,wingsDown,'dragon wing poses are distinct at rank '+rank);
 assert.equal(app.run('dragonFrame(0,false,'+args+').width'),drakeSizes[rank-1]);
 assert.equal(app.run('dragonFrame(0,false,'+args+').height'),drakeSizes[rank-1]);
 models.push(idle);
}
assert.equal(new Set(models).size,6,'all six silhouettes differ');
app.run('dragonFrames.clear();for(let rank=1;rank<=6;rank++)for(let frame=0;frame<6;frame++){dragonFrame(frame,false,rank,rank===6);dragonFrame(frame,true,rank,rank===6)}');
assert.equal(app.run('dragonFrames.size'),72);
app.run('for(let i=0;i<1000;i++)dragonFrame(i,true,100,true)');
assert.equal(app.run('dragonFrames.size'),72,'cache remains bounded');
app.run('if(window.WeaponArtV2)for(let rank=1;rank<=6;rank++)for(let frame=0;frame<6;frame++){window.WeaponArtV2.dragonAsset(rank,rank===6,frame,false);window.WeaponArtV2.dragonAsset(rank,rank===6,frame,true)}');
const phaseDraws=['orbit','outbound','breath','return'].map(phase=>app.capture(()=>app.run('drawDragonSprite({x:0,y:0,angle:0,rank:5,evolved:true,phase:"'+phase+'",progress:.5,targetX:40,targetY:40,radius:36,attack:1,altitude:26},3)')));
assert.notEqual(phaseDraws[0],phaseDraws[1],'outbound telegraphs real impact');
assert.notEqual(phaseDraws[1],phaseDraws[2],'breath adds flame');
assert.equal(phaseDraws[0],phaseDraws[3],'same actual position/height/pose renders identically outside attack');
app.run('GameEvents.emit("weapon:cast",{kind:"dragon",angle:1.6,origin:{x:p.x+5,y:p.y+6},target:{x:p.x+50,y:p.y}})');
assert(app.run('WeaponVisuals.dragonAttacking()'));
assert.equal(app.run('WeaponVisuals.dragonAngle()'),1.6);
app.run('anim+=.28');assert(!app.run('WeaponVisuals.dragonAttacking()'));

const bolt={x:0,y:0,x2:44,y2:16,life:.17};
assert.notEqual(app.capture(()=>app.run('drawLightningEffect('+JSON.stringify({...bolt,evolution:false})+')')),app.capture(()=>app.run('drawLightningEffect('+JSON.stringify({...bolt,evolution:true})+')')));
app.run('p.blades=2;p.evoBlades=false;');
const baseBlade=app.capture(()=>app.run('drawOrbitingBlades()'));
app.run('p.evoBlades=true');
assert.notEqual(baseBlade,app.capture(()=>app.run('drawOrbitingBlades()')));

app.run('start();anim=10;gameSettings.particles=true;gameSettings.graphics="high";');
const sameState=app.run('JSON.stringify({p,enemies,shots,poisonPools,time,level})');
const cues=["spear","poison","ice","gust","dragon","blades","fire","lightning","arrow","bat","magic","multishot"];
const impactFrames=[];
for(const kind of cues){
 const result=app.capture(()=>app.run('GameEvents.emit("weapon:impact",{kind:'+JSON.stringify(kind)+',x:p.x,y:p.y,evolution:true});WeaponVisuals.draw();anim+=1;WeaponVisuals.draw()'));
 impactFrames.push(result);
}
assert.equal(new Set(impactFrames).size,cues.length,'impact shapes should differ by weapon');
app.run('for(let i=0;i<1000;i++)GameEvents.emit("weapon:impact",{kind:"ice",x:i%20,y:0})');
assert(app.run('WeaponVisuals.active<=68'));
app.run('gameSettings.graphics="low";GameEvents.emit("weapon:impact",{kind:"gust",x:0,y:0})');assert(app.run('WeaponVisuals.active<=20'));
app.run('anim+=1;WeaponVisuals.draw()');assert.equal(app.run('WeaponVisuals.active'),0);
assert.equal(app.run('JSON.stringify({p,enemies,shots,poisonPools,time,level})'),sameState,'visual rendering cannot mutate gameplay state');
app.run('GameEvents.emit("weapon:cast",{kind:"gust",origin:{x:0,y:0},radius:90,angle:0});WeaponVisuals.draw()');
assert(app.run('WeaponVisuals.active>0'));
app.run('start()');assert.equal(app.run('WeaponVisuals.active'),0);
console.log("PASS distinct projectile/impact drawing paths, evolved variants, gust/blades/bolt, six-stage 12–44px dragon 72-frame cache and breath cue, bounded effects and zero gameplay mutation");
// Hammer fidelity: single head-first falling model, one area impact for a crowd,
// then the independent evolved wave. No per-target duplicate hammer render.
app.run('start();anim=1;gameSettings.particles=true;gameSettings.graphics="high";p.hammer=5;p.giantRank=3;evolveRunWeapon("hammer");enemies=[];for(let i=0;i<4;i++){spawn();Object.assign(enemies.at(-1),{x:50+i,y:30,hp:5000,max:5000,armor:0,speed:0,damage:0});}weaponDefinitions.get("hammer").fire(enemies[0]);');
assert.equal(app.run('WeaponVisuals.active'),0,'windup zone draws just one hammer, no duplicate cast model');
const initial=app.capture(()=>app.run('drawRunWeaponZones()'));
app.run('updateWeaponZones(.32);anim+=.32');
const near=app.capture(()=>app.run('drawRunWeaponZones()'));
assert.notEqual(initial,near,'head accelerating toward fixed ground');
assert.equal(app.run('enemies.every(e=>e.hp===5000)'),true);
app.run('updateWeaponZones(.11);anim+=.11');
assert.equal(app.run('WeaponVisuals.active'),1,'one world slam event, even with four enemies');
assert.equal(app.run('weaponZones[0].kind'),'hammerShock');
assert.equal(app.run('enemies.every(e=>e.hp<5000)'),true);
const slam=app.capture(()=>app.run('WeaponVisuals.draw()'));
app.run('updateWeaponZones(.21);anim+=.21');
assert.equal(app.run('WeaponVisuals.active'),2,'second evolved wave has independent phase');
const wave=app.capture(()=>app.run('WeaponVisuals.draw()'));
assert.notEqual(slam,wave);assert.equal(app.run('weaponZones.length'),0);
console.log("PASS hammer real 0.42s windup, accelerated downward head, single area slam and distinct evolved shock, correct damage timing and no duplicate per-target visuals");
