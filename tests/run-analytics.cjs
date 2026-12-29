/* Node VM regression for the directional combat and animation release.
   Deterministic DOM/canvas/storage stubs; no real-device FPS claim. */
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
 ctx.window=ctx;ctx.globalThis=ctx;
 const run=code=>vm.runInContext(code,ctx);
 const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
 for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)){
  const src=match[1].match(/src="([^"]+)"/);
  run(src?fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8'):match[2]);
 }
 return {run,get,storage,events,frames,resetSeed(){seed=12345678},capture(fn){calls.length=0;capture=true;fn();capture=false;return JSON.stringify(calls)}};
}
const a=load(root);
a.run('start();p.fire=5;p.critPower=2.5;if(!evolveRunWeapon("fire"))throw Error("evolve");p.crit=1;p.critPower=2;p.armor=0.25;p.inv=0;let e={x:10,y:0,hp:7,max:7,type:0,dead:false};hit(e,100,"fire",{evolution:true});hit(e,100,"fire",{evolution:true});p.crit=0;let e2={x:10,y:0,hp:100,max:100,type:0,dead:false};hit(e2,12,"ice");time=61;RunAnalytics.sample("solo",time,p.hp,p.max,hero);p.hp=15;takeDamage(100,{sourceType:0,sourceBig:false,kind:"ranged"});p.hp=20;p.inv=3;takeDamage(100,{sourceType:1,sourceBig:false,kind:"ranged"});p.inv=0;time=180;spawn(true);let checkedBoss=boss;time=200;hit(checkedBoss,1e9,"fire");RunAnalytics.beginPlayer({ownerId:"peer",hero:2,hp:30,maxHp:30,at:0});RunAnalytics.damageDealt({ownerId:"peer",hero:2,kind:"arrow",appliedDamage:3},200);time=210;finish(false)');
const result=JSON.parse(a.run('JSON.stringify(RunAnalytics.getReport())'));
const mine=result.players.find(p=>p.ownerId==='solo'),peer=result.players.find(p=>p.ownerId==='peer');
assert(mine.byWeapon.find(w=>w.id==='fire').damage>=7);
assert.equal(mine.byWeapon.find(w=>w.id==='ice').damage,12);
assert.equal(mine.byWeapon.find(w=>w.id==='fire').critical,1);
assert.equal(mine.incoming,15);
assert.equal(mine.synergies[0].name,"Адское пламя");assert.equal(mine.synergies[0].usedAt,0);assert.equal(mine.synergies[0].damage,7);
assert.equal(mine.bySource.length,1);
assert.equal(mine.minutes.reduce((s,m)=>s+m.damage,0),mine.damage);
assert.equal(mine.minutes.reduce((s,m)=>s+m.incoming,0),15);
assert.equal(peer.damage,3);
assert.equal(result.bosses[0].spawnedAt,180);
assert.equal(result.bosses[0].defeatedAt,200);
assert.equal(result.bosses[0].duration,20);
assert.match(a.get('panel').innerHTML,/РАЗБОР ЗАБЕГА/);
const saved=a.storage.get('grimborn_3d_solo_save_v1');
for(const t of ['damage','timeline','bosses','skills']){a.run('showRunAnalytics("'+t+'")');assert.match(a.get('panel').innerHTML,/РАЗБОР ЗАБЕГА/);}
a.run('backRunSummary()');assert.match(a.get('panel').innerHTML,/ЕЩЁ РАЗ/);
assert.equal(a.storage.get('grimborn_3d_solo_save_v1'),saved);
a.run('start()');assert.equal(a.run('RunAnalytics.getReport()'),null);
console.log('Run analytics: applied damage, prevention, minutes, coop owner, bosses, four result tabs, save invariance, reset PASS');
