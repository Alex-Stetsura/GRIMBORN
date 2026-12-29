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
const app=load(root),run=app.run;
function setup(){run(`hero=2;level=0;map=0;start();p.crit=0;p.damage=30;p.cool=999;p.need=1e9;spawnCD=999;nextBoss=999;enemies=[];`);}
function dummy(x,y,big=false){return `{x:${x},y:${y},hp:5000,max:5000,type:0,dead:false,big:${big},speed:0,damage:0,inv:0,hit:0,attackAnim:0}`;}
const newWeapons=['chakram','runeMine','hammer','vortex','boneShield','voidBeam','raven','graveChain','funeralLantern'];
const passiveIds=['ritualRank','giantRank','wardRank','shadowStep','execution','areaRank','farHunt','closeOath','crowdGuard'];
setup();const saveBefore=run('JSON.stringify(save)');
const sealWeapons=["tollBell","glassBow","bloodQuill","starCompass"],sealPassives=["veilRank","hunterRank","emberRank","rushRank"];
for(const id of [...newWeapons,...passiveIds,...sealWeapons,...sealPassives])assert.equal(run(`p.${id}`),0,id+' resets to zero');
for(const id of [...newWeapons,...sealWeapons])assert(run(`getRunUpgradeOptions().some(o=>o[4]?.id==="${id}")`));
for(const id of [...passiveIds,...sealPassives])assert(run(`getRunUpgradeOptions().some(o=>o[4]?.id==="${id}")`));
// Expanded selection still contains one invested weapon, one defensive slot on every third
// level and a third legal option; near-max weapon gets its missing synergy partner next.
run('p.chakram=4;p.lv=3');for(let i=0;i<20;i++){
 assert(run('letResult=rollRunUpgradeChoices();letResult.length===3&&new Set(letResult).size===3&&letResult.some(o=>o[4]?.id==="chakram")&&letResult.some(o=>["Живучесть","Закалка","Регенерация","Броня","Страж рассвета","Шаг тени","Лёгкая поступь","Вампиризм"].includes(o[0]))'));
}
run('p.lv=4;p.ritualRank=0');assert(run('rollRunUpgradeChoices().some(o=>o[4]?.id==="ritualRank")'));
// Every new synergy requires both weapon max level and its particular passive threshold.
const all=JSON.parse(run('JSON.stringify(Object.keys(weaponSynergies))'));assert.equal(all.length,18);
for(const id of all){
 setup();assert(run(`(()=>{const e=weaponSynergies.${id};p.${id}=4;p[e.passive]=e.rank;return !canEvolveWeapon("${id}");})()`));
 assert(run(`(()=>{const e=weaponSynergies.${id};p.${id}=5;p[e.passive]=e.rank-1;return !canEvolveWeapon("${id}");})()`));
 assert(run(`(()=>{const e=weaponSynergies.${id};p[e.passive]=e.rank;return canEvolveWeapon("${id}")&&getRunUpgradeOptions().some(o=>o[0]==="Эволюция: "+e.name)&&rollRunUpgradeChoices().some(o=>o[0]==="Эволюция: "+e.name);})()`));
 assert(run(`evolveRunWeapon("${id}")&&isWeaponEvolved("${id}")&&!canEvolveWeapon("${id}")`));
 assert(!run(`getRunUpgradeOptions().some(o=>o[4]?.category==="weapon"&&o[4]?.id==="${id}")`));
 run('state="pause";pauseTab("build")');assert.match(app.get('panel').innerHTML,/Синергия|★/);
}
function equip(id,evo=true){setup();run(`p.${id}=5;`);if(evo)assert(run(`p[weaponSynergies.${id}.passive]=weaponSynergies.${id}.rank;evolveRunWeapon("${id}")`));}
function cast(id,target=dummy(65,0)){run(`enemies=[${target}];weaponDefinitions.get("${id}").fire(enemies[0]);`);}
// Dual spear, evolved dragon dive and returning disk re-hits on its second journey.
equip('spear');cast('spear');assert(run('shots.length===2&&shots.every(b=>b.evolution&&b.pierce>7)'));
equip('dragon');cast('dragon');assert(run('shots.length===0&&DragonCompanion.view().phase==="outbound"&&enemies[0].hp===5000'));run('DragonCompanion.update(.5)');assert(run('DragonCompanion.view().phase==="breath"&&enemies[0].hp<5000'));
equip('chakram');cast('chakram');assert(run('shots.length===2&&shots.every(b=>b.evolution)'));run('shots[0].hitTargets.push(enemies[0]);shots[0].x=110;shots[0].life=.75;weaponDefinitions.get("chakram").updateProjectile(shots[0],.02)');assert(run('shots[0].returning&&shots[0].hitTargets.length===0&&shots[0].vx<0'));
// Evolved poison pool persists longer; frost impact splashes a secondary target.
equip('poison');cast('poison');run('shots[0].x=enemies[0].x;shots[0].y=enemies[0].y;updatePlayerShots(0)');assert(run('poisonPools.length===1&&poisonPools[0].evolution&&poisonPools[0].life>6&&poisonPools[0].radius>70'));
equip('ice');cast('ice');run(`enemies.push(${dummy(85,10)});shots[0].x=enemies[0].x;shots[0].y=enemies[0].y;updatePlayerShots(0)`);assert(run('enemies[1].hp<5000&&enemies[1].frozen>0'));
// Gust reaches farther and actually pushes. Mine detonates only after arm/trigger.
equip('gust');cast('gust',dummy(165,0));assert(run('enemies[0].hp<5000&&enemies[0].x>165'));
equip('runeMine');cast('runeMine',dummy(15,35));assert(run('weaponZones.length===2&&weaponZones.every(z=>z.evolution)'));run('updateWeaponZones(.10)');assert.equal(run('enemies[0].hp'),5000);run('updateWeaponZones(.2)');assert(run('enemies[0].hp<5000'));
// Hammer's delayed first strike and second shockwave both damage real enemies.
equip('hammer');cast('hammer');run('updateWeaponZones(.43)');const first=run('enemies[0].hp');assert(first<5000);assert(run('weaponZones.some(z=>z.kind==="hammerShock")'));run('updateWeaponZones(.21)');assert(run('enemies[0].hp')<first);
// Vortex movement, secondary echo and boss safety.
equip('vortex');run(`enemies=[${dummy(70,0)},${dummy(100,0)},${dummy(95,0,true)}];weaponDefinitions.get("vortex").fire(enemies[0]);`);assert(run('enemies[1].x<100&&enemies[2].x===95&&weaponZones.some(z=>z.kind==="vortexEcho")'));const hp1=run('enemies[1].hp');run('updateWeaponZones(.37)');assert(run('enemies[1].hp')<hp1);
// Bone fortress intercepts and retaliates. Void beam emits both evolved lines and deals damage.
equip('boneShield');cast('boneShield',dummy(25,0));assert(run('p.boneWard>2&&p.boneCharges===5'));run('let projectile={x:p.x+5,y:p.y,life:1};let prev=enemies[0].hp;interceptBoneShot(projectile)');assert(run('projectile.life===0&&p.boneCharges===4&&enemies[0].hp<prev'));
equip('voidBeam');run('let castCount=0;GameEvents.on("weapon:cast",e=>{if(e.kind==="voidBeam"&&e.evolution)castCount++;});');cast('voidBeam');assert(run('enemies[0].hp<5000&&castCount===2'));
// New arsenal: actual projectiles, chain slowing, delayed bounded lantern pulses.
equip('raven');run(`enemies=[${dummy(70,0)},${dummy(75,30)},${dummy(80,-30)},${dummy(110,40)},${dummy(120,-40)}];weaponDefinitions.get("raven").fire(enemies[0]);`);
assert(run('shots.length===5&&new Set(shots.map(b=>b.ravenTarget)).size===5&&shots.every(b=>b.pierce===2)'));
run('for(let i=0;i<60;i++)updatePlayerShots(.02)');assert(run('enemies.filter(e=>e.hp<5000).length>=4'));
equip('graveChain');run(`enemies=[${dummy(40,0)},${dummy(54,0,true)},${dummy(90,0)},${dummy(109,0)}];weaponDefinitions.get("graveChain").fire(enemies[0]);`);
assert(run('enemies.every(e=>e.hp<5000)&&enemies[0].chainSlowUntil>time&&!enemies[1].chainSlowUntil&&weaponZones.length===4'));
const chainHp=run('enemies[0].hp');run('updateWeaponZones(.43)');assert(run('enemies[0].hp')<chainHp);
equip('funeralLantern');run('enemies=Array.from({length:10},(_,i)=>({x:70+i,y:0,hp:5000,max:5000,type:0,dead:false,big:false,speed:0,damage:0,inv:0,hit:0,attackAnim:0}));weaponDefinitions.get("funeralLantern").fire(enemies[0]);');
assert(run('weaponZones[0].pulses===5&&weaponZones[0].maxHits===8'));run('updateWeaponZones(.2)');assert(run('enemies.every(e=>e.hp===5000)'));
run('updateWeaponZones(.11)');assert(run('enemies.filter(e=>e.hp<5000).length===8'));
const lanternHp=run('enemies[0].hp');run('updateWeaponZones(.65)');assert(run('enemies[0].hp')<lanternHp);
setup();run('p.farHunt=3;p.closeOath=2;enemies=[{x:150,y:0,hp:100,max:100},{x:40,y:0,hp:100,max:100},{x:90,y:0,hp:100,max:100}];for(const e of enemies)hit(e,10)');
assert.equal(run('enemies[0].hp'),88.5);assert.equal(run('enemies[1].hp'),89);assert.equal(run('enemies[2].hp'),90);
setup();run(`p.crowdGuard=4;enemies=[${dummy(20,0)},${dummy(30,0)},${dummy(10,0)}];p.armor=0;let waxHp=p.hp;takeDamage(20);`);assert(Math.abs(run('waxHp-p.hp')-17.6)<1e-8);
// New passives apply their underlying actual modifiers and reset on new run.
setup();run('p.ritualRank=4;p.areaRank=4');assert.equal(run('specialCooldown(5)'),4);assert.equal(run('weaponRadius(100)'),124);
run('p.giantRank=4;enemies=[{x:0,y:0,hp:100,max:100,big:true,dead:false}];hit(enemies[0],10)');assert.equal(run('enemies[0].hp'),86.8);
run('p.execution=4;enemies=[{x:0,y:0,hp:15,max:100,big:false,dead:false,type:0}];hit(enemies[0],7)');assert(run('enemies[0].dead'));
setup();run('p.wardRank=3;let oldHp=p.hp;takeDamage(35);');assert(run('p.hp===oldHp&&p.wardCD===16'));
run('p.inv=0;takeDamage(10)');assert(run('p.hp<oldHp'));
run('p.shadowStep=4;dash()');assert(run('p.dash<=2.01&&p.dash>=1.2'));
// Evolved animation paths emit different draw commands with the real renderer.
for(const id of ['spear','poison','ice','gust','dragon',...newWeapons]){
 function compare(evolution){setup();run(`p.${id}=5;`);if(evolution)run(`p[weaponSynergies.${id}.passive]=weaponSynergies.${id}.rank;evolveRunWeapon("${id}")`);cast(id,dummy(id==='boneShield'?35:65,0));return app.capture(()=>run('anim+=.12;WeaponVisuals.drawVortex();WeaponVisuals.drawLantern();drawRunWeaponZones();WeaponVisuals.drawHammer();for(const b of shots)drawWeaponProjectile(b);if(p.dragon&&DragonCompanion.view())drawDragonSprite(DragonCompanion.view(),time);WeaponVisuals.draw();'));}
 const base=compare(false),advanced=compare(true);assert(base.length>2,`draw ${id}`);assert(advanced.length>2,`draw evolved ${id}`);assert.notEqual(base,advanced,'evolved drawing changes '+id);
}
setup();assert(run('Object.keys(weaponSynergies).every(id=>!p[weaponSynergies[id].flag])&&runPassiveDefinitions.every(d=>p[d.id]===0)'));
assert.equal(run('JSON.parse(localStorage.getItem("grimborn_3d_solo_save_v1")).gold'),JSON.parse(saveBefore).gold); // run ranks never alter permanent gold/save
console.log('Expanded arsenal: 13 new weapons, 13 passives, 18 evolutions, legal caps/prerequisites, focused picker, defense and synergy partner slots, original arsenal impact/return/pull/block/delay mechanics, distinct evolved draw commands, run reset/save safety PASS');
// The public development stand executes the real menu and real upgrade chooser.
// A normal game does not expose fixture methods; the isolated store is required.
const fixture=fs.readFileSync(path.join(root,'tests','playtest-fixture.js'),'utf8');
run(fixture);assert.equal(run('typeof GrimbornQA'),'undefined');
run('window.__qaStore=new Map();save.morbiusHero=true;save.forest=true;save.ashlands=true');run(fixture);
run('GrimbornQA.scene(2,2,1)');assert(run('hero===2&&map===2&&level===1&&state==="play"'));
run('GrimbornQA.progression(3)');assert(run('state==="progression"'));assert.match(app.get('panel').innerHTML,/Морбиус/);
for(const key of all){
 run(`GrimbornQA.synergy(2,"${key}")`);assert.equal(run('state'),'upgrade');
 assert(run(`canEvolveWeapon("${key}")`));const title=run(`weaponSynergies.${key}.name`);
 const html=app.get('panel').innerHTML;const options=[...html.matchAll(/onclick="selectSkill\((\d+)\)">[\s\S]*?<span class="upgrade-copy">[\s\S]*?<b>(?:<em>[^<]+<\/em>)?([^<]+)<\/b>/g)];
 const index=options.find(m=>m[2].trim()===title)?.[1];assert.notEqual(index,undefined,title+' appears');
 run(`window.selectSkill(${index})`);assert(run(`state==="play"&&isWeaponEvolved("${key}")`));
}
run('GrimbornQA.dashDemo(3)');assert(run('hero===3&&p.burst>0&&state==="play"'));
console.log('Public fixture: isolated guard, maps/difficulty, dash, class menu and 18 real upgrade choices PASS');

// Ghost pursuit telegraph and afterimages share the simulated locked path;
// they draw without touching enemy/player states or consuming gameplay RNG.
run('start();let pursuitGhost={type:1,big:false,x:-95,y:0,pursuitOX:-95,pursuitOY:0,pursuitTX:135,pursuitTY:0,pursuitWarn:.34,pursuitWarnMax:.68};');
let before=run('JSON.stringify({p,pursuitGhost})');
let warnDraw=app.capture(()=>run('drawGhostPursuit(pursuitGhost)'));
assert(warnDraw.includes('setLineDash')&&warnDraw.includes('#a2f2ef'));
assert.equal(run('JSON.stringify({p,pursuitGhost})'),before);
run('pursuitGhost.pursuitWarn=0;pursuitGhost.pursuitDash=.26;pursuitGhost.pursuitElapsed=.26;pursuitGhost.x=20;');
before=run('JSON.stringify({p,pursuitGhost})');let rush=app.capture(()=>run('drawGhostPursuit(pursuitGhost)'));
assert(rush.includes('drawImage')&&rush!==warnDraw);assert.equal(run('JSON.stringify({p,pursuitGhost})'),before);
console.log('Ghost pursuit warning corridor and dash afterimages PASS');
run('GrimbornQA.pursuit(2);update(.01)');assert(run('enemies.length===1&&enemies[0].type===1&&enemies[0].pursuitWarn>0&&state==="play"'));
console.log('Public fixture triggers the real ghost pursuit warning PASS');
run('GrimbornQA.ghostPhase(2);for(let i=0;i<15;i++)update(.04)');assert(run('enemies.length===1&&ghostPhased(enemies[0])'));
run('GrimbornQA.archers(2);update(.04)');assert(run('enemies.filter(e=>e.type===5).length===6&&enemies.length===14'));
run('GrimbornQA.multiBoss(2)');assert(run('activeBosses().length===2&&nextBoss===540'));
console.log('Playtest stand: ghost phase, archer spread and two scheduled bosses PASS');
