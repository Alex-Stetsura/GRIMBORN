/* Expanded arsenal: load real index.html scripts in VM with deterministic canvas/storage stubs. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
function load(dir, viewport=[390,844]){
 const elements=new Map(),storage=new Map(),events={},frames=[],calls=[];
 let capture=false;
 const canvasContext=()=>new Proxy({},{
  get(o,k){if(k in o)return o[k];if(k==='createImageData')return (w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h});if(k==='createRadialGradient'||k==='createLinearGradient')return ()=>({addColorStop(){}});return (...args)=>{if(capture)calls.push([k,...args.map(a=>typeof a==='object'?'object':a)]);};},
  set(o,k,v){o[k]=v;if(capture)calls.push(['set',k,typeof v==='object'?'object':v]);return true;}
 });
 function el(id){const classes=new Set();const handlers={};return {id,width:0,height:0,style:{},handlers,innerHTML:'',textContent:'',classList:{add(x){classes.add(x)},remove(x){classes.delete(x)},toggle(x,b){if(b===undefined)b=!classes.has(x);b?classes.add(x):classes.delete(x)},contains(x){return classes.has(x)}},getContext:()=>canvasContext(),addEventListener(k,f){handlers[k]=f},setPointerCapture(){},appendChild(){},remove(){},setAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},getBoundingClientRect(){return {width:160,height:130,left:0,top:0}},focus(){}}}
 function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}
 const doc={getElementById:get,createElement:()=>el('new'),querySelector:()=>null,querySelectorAll:()=>[],body:el('body'),addEventListener(k,f){events[k]=f},hidden:false};
 storage.set('grimborn_3d_solo_save_v1',JSON.stringify({gold:777,kills:2,awards:[0],forest:true,mapChart:true,morbius:true,customField:123,ranger:{damage:2}}));
 storage.set('grimborn_3d_solo_settings_v1',JSON.stringify({music:false,fps:true}));
 let seed=12345678,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 let math=Object.create(Math);math.random=rand;
 const ctx=vm.createContext({crypto:{getRandomValues(a){a[0]=0xffffffff;return a;}},document:doc,console:{log(){},warn(){}},Math:math,innerWidth:viewport[0],innerHeight:viewport[1],performance:{now:()=>0},requestAnimationFrame:f=>frames.push(f),addEventListener:(k,f)=>events[k]=f,setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},alert:msg=>{throw Error(msg)}});
 ctx.window=ctx;ctx.globalThis=ctx;ctx.atob=atob;ctx.btoa=btoa;ctx.ImageData=class ImageData{constructor(data,w,h){this.data=data;this.width=w;this.height=h;}};
 const run=code=>vm.runInContext(code,ctx);
 const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
 for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)){
  const src=match[1].match(/src="([^"]+)"/);
  run(src?fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8'):match[2]);
 }
 return {run,get,storage,events,frames,resetSeed(){seed=12345678},capture(fn){calls.length=0;capture=true;fn();capture=false;return JSON.stringify(calls)}};
}
const app=load(root),run=app.run;const baseline=process.argv[2]&&load(path.resolve(process.argv[2]));
function setup(){run(`hero=2;level=0;map=0;start();p.crit=0;p.damage=30;p.cool=999;p.need=1e9;spawnCD=999;nextBoss=999;enemies=[];`);}
function dummy(x,y,big=false){return `{x:${x},y:${y},hp:5000,max:5000,type:0,dead:false,big:${big},speed:0,damage:0,inv:0,hit:0,attackAnim:0}`;}

const builds=[];
function setupBuild(a,fire,multi){
 a.resetSeed();a.run('hero=2;level=0;map=0;start();p.x=p.y=0;p.crit=0;p.damage=30;p.cool=999;p.need=1e9;spawnCD=999;nextBoss=999;p.fire=5;p.critPower=2.5;p.multi=6;p.projectileSpeed=224;enemies=[];');
 assert(a.run('canEvolveWeapon("fire")&&canEvolveWeapon("multi")'));
 if(fire)assert(a.run('evolveRunWeapon("fire")'));
 if(multi)assert(a.run('evolveRunWeapon("multi")'));
 a.run('enemies=['+dummy(40,0)+','+dummy(120,0)+','+dummy(55,23)+','+dummy(70,0)+'];shoot(enemies[0],true);var firePierce=shots.map(b=>b.pierce);var fireEvo=shots.map(b=>b.evolution);var primaryProjectile=shots[2];shots.length=0;shots.push(primaryProjectile);updatePlayerShots(.50);var fireHp=enemies.map(e=>e.hp);shots.length=0;shoot(enemies[0]);var primaryPierce=shots.map(b=>b.pierce);');
 return JSON.parse(a.run('JSON.stringify({firePierce,fireEvo,fireHp,primaryPierce})'));
}
for(const fire of [false,true])for(const multi of [false,true]){
 const b=setupBuild(app,fire,multi);assert.deepEqual(b.firePierce,Array(5).fill(1));assert.deepEqual(b.fireEvo,Array(5).fill(fire));assert(b.primaryPierce.every(n=>n===(multi?2:1)));assert(b.fireHp[0]<5000&&b.fireHp[1]===5000,"primary hit but enemy beyond splash radius remains untouched");
 builds.push(b);
 if(baseline){const o=setupBuild(baseline,fire,multi);if(!multi)assert.deepEqual(b,o);else{assert(o.firePierce.every(n=>n===2));assert(o.fireHp[1]<5000||o.fireHp[3]<b.fireHp[3],"unrelated multi formerly let fire continue through second body");}}
 console.log('actual legal build',fire,multi,b);
}
assert.deepEqual(builds[0].fireHp,builds[1].fireHp);assert.deepEqual(builds[2].fireHp,builds[3].fireHp);assert(builds[2].fireHp[0]<builds[0].fireHp[0]&&builds[2].fireHp[2]<builds[0].fireHp[2],"intended evolved primary and blast retained");
function chain(a,blocked){
 a.resetSeed();a.run('hero=2;level=0;map=0;start();p.crit=0;p.damage=30;p.graveChain=5;p.closeOath=3;enemies=['+dummy(0,0)+'];var stream=LocationGeometry.cell(0,0,0).blocks.find(o=>o.kind==="stream");p.x=stream.x-20;p.y=stream.y-20;enemies[0].x=stream.x+stream.w+20;enemies[0].y=stream.y-20;var events=[];if(typeof chainTraceInstalled==="undefined"){var chainTraceInstalled=true;GameEvents.on("weapon:chainVisual",v=>events.push(v));}');
 assert(a.run('canEvolveWeapon("graveChain")&&evolveRunWeapon("graveChain")'));
 a.run('weaponDefinitions.get("graveChain").fire(enemies[0]);var clearHp=enemies[0].hp;LocationGeometry.move(0,p,0,'+(blocked?40:-20)+',11);LocationGeometry.move(0,enemies[0],0,'+(blocked?40:-20)+',11);var currentBlock=LocationGeometry.firstBlock(0,p.x,p.y,enemies[0].x-p.x,enemies[0].y-p.y,0);updateWeaponZones(.2);var earlyHp=enemies[0].hp;updateWeaponZones(.23);var finalHp=enemies[0].hp;');
 return JSON.parse(a.run('JSON.stringify({clearHp,earlyHp,finalHp,blocked:!!currentBlock,events:events.map(x=>({origin:x.origin,target:x.target,echo:x.echo})),zones:weaponZones.length})'));
}
const blocked=chain(app,true),clear=chain(app,false);
assert(blocked.blocked&&blocked.clearHp===blocked.earlyHp&&blocked.finalHp===blocked.clearHp&&blocked.events.length===1&&blocked.zones===0);
assert(!clear.blocked&&clear.clearHp===clear.earlyHp&&clear.finalHp<clear.clearHp&&clear.events.length===2&&clear.events[1].echo&&clear.zones===0);
if(baseline){const b=chain(baseline,true),c=chain(baseline,false);assert(b.finalHp<b.clearHp&&b.events.length===2);assert.deepEqual(clear,c);}
console.log('actual forest geometry clear/blocked delayed chain:',clear,blocked);
console.log('PASS intentional fire splash-only evolution and actual delayed physical chain, no other stat or timing change');
