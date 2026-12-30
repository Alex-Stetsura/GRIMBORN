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
const a=load(root),run=a.run;
run("start();p.hp=100;p.max=100;p.armor=.25;p.rangerDodge=0;p.rangerReflect=0;p.relic=null;p.inv=0;time=2;takeDamage(20,{sourceType:0,kind:'contact',x:p.x+8,y:p.y});time=5;p.inv=0;p.wardRank=1;p.wardCD=0;takeDamage(100,{sourceType:5,kind:'ranged',x:p.x-8,y:p.y});time=13;p.inv=0;p.wardRank=0;takeDamage(50,{sourceType:5,kind:'ranged',x:p.x-3,y:p.y});time=15;p.inv=0;takeDamage(1000,{sourceType:0,sourceBig:true,sourceTitle:'Костяной маршал',kind:'boss-special',reviewWarned:true,attackTitle:'Костяной хребет',x:p.x-10,y:p.y});finish(false)");
let r=JSON.parse(run("JSON.stringify(DeathReview.getReport())"));
assert(r.events.every(e=>e.at>=5&&e.at<=15));assert.equal(r.events.length,3);assert.equal(r.events[0].type,"defended");assert.equal(r.events[0].amount,0);assert.equal(r.events[1].amount,37.5);assert.equal(r.events[1].armor,12.5);assert.equal(r.events[r.fatal].attack,"Костяной хребет");assert.equal(r.events[r.fatal].amount,47.5);assert.equal(r.events[r.fatal].mode,"warning");
assert.match(a.get("panel").innerHTML,/РАЗБОР СМЕРТИ/);run("showDeathReview()");assert.match(a.get("panel").innerHTML,/Костяной маршал/);assert.match(a.get("panel").innerHTML,/СХЕМА ПОСЛЕДНИХ СЕКУНД/);assert.match(a.get("panel").innerHTML,/предупреждение/);run("DeathReview.seek(5);DeathReview.select(1);backRunSummary()");
run("start();finish(false)");assert.equal(run("DeathReview.getReport()"),null);assert.doesNotMatch(a.get("panel").innerHTML,/РАЗБОР СМЕРТИ/);assert.match(a.get("panel").innerHTML,/ЗАБЕГ ЗАВЕРШЁН/);
// A direct HP assignment cannot reuse a stale lethal blow or claim a false attacker.
run("start();p.hp=0;finish(false)");assert.equal(run("DeathReview.getReport().fatal"),-1);
run("start();p.hp=p.max=100;p.inv=0;p.armor=0;p.relic=null;time=1;takeDamage(999,{sourceType:0,kind:'contact'});p.hp=25;DeathReview.revive('Тест воскрешения');time=2;p.inv=0;takeDamage(99,{sourceType:5,kind:'ranged'});finish(false)");r=JSON.parse(run("JSON.stringify(DeathReview.getReport())"));assert.equal(r.events[r.fatal].title,"Пепельный рейдер");assert(r.events.some(e=>e.type==="revive"));
// More than 10s and hundreds of events stay bounded. Invulnerability is not recorded every simulation tick.
run("start();p.hp=p.max=10000;p.armor=0;p.relic=null;for(let i=0;i<1000;i++){time=i*.021;DeathReview.sample();p.inv=0;takeDamage(1,{sourceType:0,kind:'contact'});}");let lim=JSON.parse(run("JSON.stringify(DeathReview.limits())"));assert(lim.events<=160&&lim.samples<=88);run("time+=.01;p.inv=0;takeDamage(1e9,{sourceType:0,kind:'contact'});finish(false)");assert(run("DeathReview.getReport().truncated")===true);assert(run("DeathReview.getReport().events.every(e=>e.at>=DeathReview.getReport().start)"));
// A real projectiled hit in the ordinary engine, not the QA stand.
run("start();p.hp=p.max=10;p.inv=0;p.armor=0;p.relic=null;time=9;enemyShots.push({x:p.x,y:p.y,vx:0,vy:0,life:1,damage:50,sourceType:5,kind:'ranged'});update(.01)");
assert.equal(run("state"),"over");assert.equal(run("DeathReview.getReport().events[DeathReview.getReport().fatal].kind"),"ranged");
console.log("PASS exact 10s record, armor/overkill/defense, true lethal after revive, actual projectile death, report, exit/reset/limits");
// Newly introduced attacks must display their real names and actionable mode.
for(const [id,kind,label,mode] of [[45,'reed-emerge','Атака из трясины','warning'],[47,'fortress-chain','Железная цепь','warning'],[49,'ranged','Отражённый витражом снаряд','projectile'],[50,'organ-pulse','Волна органа','warning'],[52,'sand-rewind','Удар после отмотки','warning'],[53,'abyss-cross-step','Двойной перехват','warning'],[54,'abyss-seeker','Преследующий осколок','projectile'],[43,'village-bone-roll','Катящиеся кости','warning']]){
 run(`main();start();p.hp=p.max=10;p.inv=0;p.armor=0;p.relic=null;time=9;takeDamage(50,{sourceType:${id},kind:${JSON.stringify(kind)},x:p.x,y:p.y});if(p.hp<=0)finish(false);`);
 const ev=JSON.parse(run('JSON.stringify(DeathReview.getReport().events[DeathReview.getReport().fatal])'));assert.equal(ev.kindLabel,label);assert.equal(ev.mode,mode);assert.equal(ev.sourceType,id);assert(ev.title!=='Источник неизвестен');run('showDeathReview()');assert(a.get('panel').innerHTML.includes(label));
}
for(const [id,label] of [[8,'Рывок к стене'],[22,'Капкан ловчего']]){run(`main();start();p.hp=p.max=10;p.inv=0;p.armor=0;p.relic=null;time=9;takeDamage(50,{sourceType:${id},sourceBig:true,sourceTitle:'Тестовый босс',kind:'boss-special',attackTitle:${JSON.stringify(label)},reviewWarned:true});if(p.hp<=0)finish(false);`);const ev=JSON.parse(run('JSON.stringify(DeathReview.getReport().events[DeathReview.getReport().fatal])'));assert.equal(ev.attack,label);assert.equal(ev.mode,'warning');}
console.log('PASS 8 new ordinary attack names, 2 recurring attack names, real fatal event and truthful counterplay modes');
