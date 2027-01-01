/* Node VM regression for the directional combat and animation release.
   Deterministic DOM/canvas/storage stubs; no real-device FPS claim. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
function load(dir, viewport=[390,844]){
 const elements=new Map(),storage=new Map(),events={},frames=[],calls=[];
 let capture=false;
 // A real DOM calls all listeners (capture before bubble) and allows a
 // modal overlay to stop the ordinary keyboard handlers.
 const listeners={};
 function listen(k,f,capture=false){const list=listeners[k]||(listeners[k]=[]);list.push({f,capture:!!capture});events[k]=ev=>{let stopped=false;const old=ev.stopImmediatePropagation;ev.stopImmediatePropagation=()=>{stopped=true;old?.call(ev);};for(const l of [...list].sort((a,b)=>Number(b.capture)-Number(a.capture))){l.f(ev);if(stopped)break;}};}
 const canvasContext=()=>new Proxy({},{
  get(o,k){if(k in o)return o[k];if(k==='createImageData')return (w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h});if(k==='createRadialGradient'||k==='createLinearGradient')return ()=>({addColorStop(){}});return (...args)=>{if(capture)calls.push([k,...args.map(a=>typeof a==='object'?'object':a)]);};},
  set(o,k,v){o[k]=v;if(capture)calls.push(['set',k,typeof v==='object'?'object':v]);return true;}
 });
 function el(id){const classes=new Set();const handlers={};return {id,width:0,height:0,style:{},handlers,innerHTML:'',textContent:'',classList:{add(x){classes.add(x)},remove(x){classes.delete(x)},toggle(x,b){if(b===undefined)b=!classes.has(x);b?classes.add(x):classes.delete(x)},contains(x){return classes.has(x)}},getContext:()=>canvasContext(),toDataURL:()=>"data:image/png;base64,",addEventListener(k,f){handlers[k]=f},setPointerCapture(){},appendChild(){},remove(){},setAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},getBoundingClientRect(){return {width:160,height:130,left:0,top:0}},focus(){}}}
 function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}
 const doc={getElementById:get,createElement:()=>el('new'),querySelector:()=>null,querySelectorAll:()=>[],body:el('body'),addEventListener:listen,hidden:false};
 storage.set('grimborn_3d_solo_save_v1',JSON.stringify({gold:777,kills:2,awards:[0],forest:true,mapChart:true,morbius:true,customField:123,ranger:{damage:2}}));
 storage.set('grimborn_3d_solo_settings_v1',JSON.stringify({music:false,fps:true}));
 let seed=12345678,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 let math=Object.create(Math);math.random=rand;
 const ctx=vm.createContext({crypto:{getRandomValues(a){a[0]=0xffffffff;return a;}},document:doc,console:{log(){},warn(){}},Math:math,innerWidth:viewport[0],innerHeight:viewport[1],performance:{now:()=>0},requestAnimationFrame:f=>frames.push(f),addEventListener:listen,setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},alert:msg=>{throw Error(msg)}});
 ctx.window=ctx;ctx.globalThis=ctx;ctx.atob=atob;ctx.btoa=btoa;ctx.ImageData=class ImageData{constructor(data,w,h){this.data=data;this.width=w;this.height=h;}};
 const run=code=>vm.runInContext(code,ctx);
 const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
 doc.title=html.match(/<title>([^<]+)<\/title>/)?.[1]||'';
 for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)){
  const src=match[1].match(/src="([^"]+)"/);
  run(src?fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8'):match[2]);
 }
 // Settlement fixtures explicitly complete the mandatory Forest objective.
 // Dedicated barrier tests still use genuine walking, attacks and timing.
 run(`function fixtureFinalHit(e,damage=1e9,kind="normal",effect=null){hit(e,damage,kind,effect);if(e===guardianRun.enemy&&e?.rootHearts){for(const root of GuardianTransformations.targets().slice())hit(root,root.hp,"normal");hit(e,damage,kind,effect);}}`);
 return {run,get,storage,events,frames,resetSeed(){seed=12345678},capture(fn){calls.length=0;capture=true;fn();capture=false;return JSON.stringify(calls)}};
}
function menuTest(app){
 let {run,get,events}=app;
 assert.match(get('panel').innerHTML,/GRIMBORN/);
 const label=run('grimbornBuildLabel()');assert.match(label,/^\d+\.\d+\.\d+[a-z]? 3D SOLO TEST\.\d+$/);assert(get('panel').innerHTML.includes(label));run('main()');assert(get('panel').innerHTML.includes(label));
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
 run('openWorldMap()');assert.equal(run('state'),'play');run('pause();pauseTab("map")');assert.equal(run('state'),'pause');assert.match(get('panel').innerHTML,/КАРТА|Карта|ЛЕС ПРОКЛЯТЫХ|СЛЕД КРОВИ/);run('resume()');
 run('gold=100;time=1800;nextBoss=1800;spawnFinalGuardian();fixtureFinalHit(boss,1e9);completeGuardianVictory()');const save=JSON.parse(app.storage.get('grimborn_3d_solo_save_v1'));assert.equal(save.gold,937);assert.equal(save.customField,123);
}
const snapshot='JSON.stringify({p,enemies:enemies.map(({bossKind,immortalBy,shieldTarget,...e})=>({...e,immortalBy:immortalBy?enemies.indexOf(immortalBy):null,shieldTarget:shieldTarget?enemies.indexOf(shieldTarget):null})),shots:shots.map(({hitTargets,...b})=>({...b,hitTargets:hitTargets.map(e=>enemies.indexOf(e))})),enemyShots,gems,poisonPools,time,kills,gold,save,spawnCD,nextBoss,state})';
function trace(app,heroId){
 const {run}=app;app.resetSeed();
 run(`hero=${heroId};save.morbiusHero=true;start();p.hp=p.max=100000;p.damage=35;p.bolt=2;p.fire=2;p.spear=2;p.poison=2;p.ice=2;p.gust=2;p.dragon=2;p.blades=2;p.multi=2;p.need=1e9;time=175;nextBoss=180`);
 const out=[];
 for(let i=0;i<1800;i++){
  run(`keys={KeyD:${i%240<70},KeyW:${i%240>=70&&i%240<140}};update(.035);if(state==="curse"&&pendingBossSoul)resolveBossGift(pendingBossSoul.id,false);fx=fx.filter(f=>f.life>0);for(const f of fx)f.life-=.035;anim+=.035`);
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
 assert(current.length===60&&current.every(t=>Number.isFinite(t.p.x)&&Number.isFinite(t.p.y)&&Number.isFinite(t.p.hp)&&t.state==='play'));
 console.log('63s deterministic all-weapons trace hero',h,'PASS');
}
const a=load(root);a.run('start();p.crit=0;let soundKinds=[];soundtrack.playSfx=(kind)=>soundKinds.push(kind);let observedDeaths=0;GameEvents.on("enemy:death",()=>observedDeaths++);let e={x:10,y:0,hp:10,max:10,type:0,dead:false};hit(e,1,"ice");hit(e,1,"poison");hit(e,100,"lightning");hit(e,100,"normal")');
assert.equal(a.run('soundKinds.join(",")'),'ice,poison,lightning');assert.equal(a.run('observedDeaths'),1);
a.run('addShot({x:1,y:2,life:0,kind:"fire",hitTargets:[e]});let oldShot=shots[0];recycleExpired(shots,shotPool);addShot({x:5,y:2,life:1,hitTargets:[]});');
assert(a.run('shots[0]===oldShot&&shots[0].kind===undefined&&shots[0].hitTargets.length===0'));
a.run('EnemyTypes.register(19,{stats:t=>[33,20,7],spawnChance:1,init:e=>e.custom=true});start();spawn()');assert(a.run('enemies[0].type===19&&enemies[0].custom'));
a.run('BossTypes.register("custom",e=>e.customBoss=true);let customBoss={bossKind:"custom"};BossTypes.update(customBoss,.01,1)');assert(a.run('customBoss.customBoss'));
a.run('registerWeapon("testWeapon",{initialLevel:1,targetRequired:false,fire:()=>p.testWeaponCD=9});start();updateWeapons(.01)');assert.equal(a.run('p.testWeaponCD'),9);
console.log('Single-loop, event routing, projectile reuse, enemy/boss/weapon extension PASS');
const stress=load(root);
stress.run('hero=2;start();p.hp=p.max=1e6;p.need=1e9;p.bolt=2;p.fire=3;p.spear=3;p.ice=2;p.poison=3;p.dragon=2;p.gust=2;p.blades=2;p.multi=4;time=172;nextBoss=180');
for(let i=1;i<=1800;i++){
 assert.equal(stress.frames.length,1);
 stress.frames.shift()(i*1000/60);
 // A real early boss kill may open the gift choice during this stress
 // window. Decline through the existing UI action rather than leave the
 // engine paused for the remainder of the 30-second test.
 if(stress.run('state==="curse"'))assert(stress.run('resolveBossGift(pendingBossSoul.id,false)'));
}
assert(stress.run('state==="play"&&fx.length<=250&&enemies.length<=131'));
assert(stress.run('effectPool.available<=300&&shotPool.available<=200'));
assert.match(stress.run('fpsCounter.textContent'),/60 FPS|59 FPS|61 FPS/);
console.log('1800 real loop callbacks with drawing stubs, bounded pools, FPS counter PASS');

// Automatic attacks face the actual enemy even when walking in the opposite direction.
const aim=load(root);
aim.run('hero=2;start();p.crit=0;p.multi=1;keys={KeyD:true};updatePlayer(.01);enemies=[{x:p.x-30,y:p.y,hp:100,type:0,dead:false}];shoot(enemies[0]);AnimationState.updateMovement();');
assert(aim.run('shots.at(-1).vx<0&&Math.abs(shots.at(-1).vy)<.00001&&p.dx>0&&AnimationState.direction===3'));
aim.run('anim+=1;AnimationState.updateMovement()');assert(aim.run('AnimationState.direction===1'));
aim.run('keys={KeyS:true};updatePlayer(.01);shoot({x:p.x,y:p.y-60});');
assert(aim.run('shots.at(-1).vy<0&&Math.abs(shots.at(-1).vx)<.00001&&p.dy>0'));
aim.run('keys={KeyA:true};updatePlayer(.01);shoot({x:p.x+60,y:p.y});');
assert(aim.run('shots.at(-1).vx>0&&Math.abs(shots.at(-1).vy)<.00001&&p.dx<0'));
aim.run('keys={KeyW:true};updatePlayer(.01);shoot({x:p.x,y:p.y+60});');
assert(aim.run('shots.at(-1).vy>0&&Math.abs(shots.at(-1).vx)<.00001&&p.dy<0'));
aim.run('hero=0;start();p.crit=0;let front={x:50,y:0,hp:100,max:100,type:0,dead:false},back={x:-40,y:0,hp:100,max:100,type:0,dead:false};enemies=[back,front];p.dx=1;p.dy=0;updateWeapons(.01)');
assert(aim.run('back.hp<100&&front.hp===100'));
aim.run('hero=2;start();p.fire=1;p.dx=0;p.dy=-1;shoot({x:p.x,y:p.y+100},true);');
assert(aim.run('shots[0].kind==="fire"&&shots[0].fire&&shots[0].vy>0'));
aim.run('p.bolt=1;enemies=[{x:0,y:-20,hp:100,max:100,type:0,dead:false},{x:0,y:8,hp:100,max:100,type:0,dead:false}];');
assert(aim.run('autoTarget()===enemies[1]'));
aim.run('enemies[1].immortalBy={dead:false};');
assert(aim.run('autoTarget()===enemies[0]'));
aim.run('enemies[1].immortalBy=null;lightning()');assert(aim.run('enemies[1].hp<100'));
const sounds=load(root);
sounds.run('hero=1;start();let casts=[];GameEvents.on("weapon:cast",v=>casts.push(v.kind));shoot({x:-10,y:0});p.fire=1;shoot({x:10,y:0},true);p.ice=1;weaponDefinitions.get("ice").fire({x:0,y:10});');
assert.equal(sounds.run('casts.join(",")'),'magic,fire,ice');
console.log('Auto-aim in four directions, independent movement/sprite, melee from behind, lightning and shield target priority PASS');
const atlas=load(root);
atlas.run('save.mapChart=false;start();atlasTravel();refreshAtlas(0)');
assert(atlas.run('!Atlas.active'));
assert(!/id="(?:mapHud|miniMap|mapOpen)"/.test(fs.readFileSync(path.join(root,"index.html"),"utf8")));
atlas.run('save.mapChart=true;atlasTravel();refreshAtlas(60)');
assert(atlas.run('Atlas.active&&state==="play"'));
atlas.run('p.x=300;p.y=120;atlasTravel();refreshAtlas(120)');
assert(atlas.run('Atlas.trail.length>=2&&Atlas.trail.at(-1).x===300'));
atlas.run('worldMap();openWorldMap()');assert(atlas.run('state==="play"&&!Atlas.full'));
atlas.run('altar={x:310,y:125,used:false};portal={x:350,y:180};soulCache={x:350,y:20,gold:10};');
assert(atlas.run('atlasMarkers(true).filter(m=>["✦","◎","◇"].includes(m.symbol)).length===3'));
atlas.run('pause();pauseTab("map");atlasZoom(true)');assert(atlas.run('state==="pause"&&Atlas.overview'));
atlas.run('resume()');assert(atlas.run('state==="play"'));
console.log('Pause-only purchased map, moving route, map markers and full-map zoom PASS');
const tuning=load(root);
tuning.run('hero=0;level=0;start();p.speed=100;for(let i=0;i<8;i++)spawn();');
assert(tuning.run('enemies.some(e=>e.speed<p.speed)'));
for(const tier of [0,1,2]){
 tuning.run(`level=${tier};start();p.speed=100;for(let i=0;i<20;i++)spawn();`);
 assert(tuning.run('enemies.some(e=>e.speed<p.speed)&&new Set(enemies.map(e=>e.speed)).size>1'));
}
assert(tuning.run('DifficultyBalance.every((b,i)=>i===0||b.spawnStart<DifficultyBalance[i-1].spawnStart&&b.spawnMin<DifficultyBalance[i-1].spawnMin&&diff[i][1]>diff[i-1][1]&&diff[i][2]>diff[i-1][2]&&b.xpScale<DifficultyBalance[i-1].xpScale&&b.regen<DifficultyBalance[i-1].regen&&b.levelHeal<DifficultyBalance[i-1].levelHeal&&b.bossHeal<DifficultyBalance[i-1].bossHeal&&b.inv<DifficultyBalance[i-1].inv)'));
tuning.run('level=0;map=0;start();time=900;bossSpawnCount=4;spawn(true);var easyBoss={hp:boss.hp,speed:boss.speed,damage:boss.damage};level=1;map=0;start();time=900;bossSpawnCount=4;spawn(true);var midBoss={hp:boss.hp,speed:boss.speed,damage:boss.damage};level=2;start();time=900;bossSpawnCount=4;spawn(true)');
assert(tuning.run('boss.hp>midBoss.hp&&midBoss.hp>easyBoss.hp&&boss.speed===midBoss.speed&&midBoss.speed===easyBoss.speed&&boss.damage>midBoss.damage&&midBoss.damage>easyBoss.damage'));
tuning.run('map=2;start();time=900;bossSpawnCount=4;spawn(true);');
assert(tuning.run('mapThreat()>1&&boss.hp>midBoss.hp'));
// The user's no-acceleration rule: any same enemy type has exactly the same
// base movement speed under all heroes, tiers, maps, portal states and times.
for(const tier of [0,1,2])for(const h of [0,1,2,3])for(const m of [0,1,2]){
 tuning.run(`hero=${h};level=${tier};map=${m};start();p.speed=180;portalMode=true;time=1250;for(let i=0;i<20;i++)spawn();bossSpawnCount=4;spawn(true)`);
 assert(tuning.run('enemies.every(e=>e.speed===enemyMovementSpeed(e.type,e.big,EnemyTypes.get(e.type).stats(time)))'));
 assert(tuning.run('boss.speed===enemyMovementSpeed(boss.type,true,EnemyTypes.get(boss.type).stats(0))'));
}
tuning.run('hero=0;level=0;map=0;start();p.speed=50;startMorbiusEncounter();var duelSpeed=boss.speed;main();hero=2;level=2;start();p.speed=180;startMorbiusEncounter();');
assert(tuning.run('boss.speed===duelSpeed&&duelSpeed===90'));
tuning.run('main();hero=0;level=0;map=0;start();');

// Effective tier pressure, not just individual coefficients: test the entire run
// horizon and recurring boss wave range, including the tuned late Wanderer curve.
assert(tuning.run(`Array.from({length:31},(_,i)=>i*60).every(t=>
 [1,2].every(i=>{
 const a=DifficultyBalance[i-1],b=DifficultyBalance[i],hp=(p,l)=>diff[l][1]*(1+t/p.hpClock),
 dmg=(p,l)=>diff[l][2]*p.damageStart*(1+Math.max(0,t-300)/1500*p.damageLate),
 boss=(p,l,w)=>(p.bossBase+t*p.bossTime)*diff[l][1]*(1+t/p.bossClock)*(1+p.bossWave*(w-1));
 return hp(b,i)>hp(a,i-1)&&dmg(b,i)>dmg(a,i-1)&&
 Array.from({length:10},(_,w)=>w+1).every(w=>boss(b,i,w)>boss(a,i-1,w));
 }))`));
tuning.run('map=0');
tuning.run('level=0;start();p.hp=20;p.crit=0;p.leech=.12;p.leechBudget=.5;let testTarget={x:1,y:0,hp:500,max:500,type:0,dead:false};hit(testTarget,50);hit(testTarget,50);');
assert(tuning.run('p.hp===20.5&&p.leechBudget===0'));
tuning.run('let ranged={x:170,y:0,speed:80,big:true,shootCD:100,shootWarn:0},ward={x:170,y:0,speed:80,big:true}; EnemyTypes.get(5).move(ranged,.1,170,-1,0);EnemyTypes.get(6).move(ward,.1,170,-1,0)');
assert(tuning.run('ranged.x<170&&ward.x<170'));
tuning.run('ranged.x=110;ward.x=110;EnemyTypes.get(5).move(ranged,.1,110,-1,0);EnemyTypes.get(6).move(ward,.1,110,-1,0)');
assert(tuning.run('ranged.x===110&&ward.x===110'));
for(const tier of [1,2]){
 tuning.run(`level=${tier};ranged.x=170;ward.x=170;EnemyTypes.get(5).move(ranged,.1,170,-1,0);EnemyTypes.get(6).move(ward,.1,170,-1,0)`);
 assert(tuning.run('ranged.x<170&&ward.x<170'));
 tuning.run('start();p.hp=20;p.crit=0;p.leech=.12;p.leechBudget=.5;hit(testTarget,50);hit(testTarget,50)');
 assert(tuning.run('p.hp===20.5&&p.leechBudget===0'));
}
console.log('Monotonic difficulty, fixed enemy speeds on every map/tier/hero, accessible ranged bosses, map scaling and bounded lifesteal across all tiers PASS');
const retired=load(root);
retired.run('start();let escaped={x:p.x+Math.hypot(W,H)*1.5+100,y:p.y,type:0,dead:false,big:false},keeper={x:0,y:0,type:6,dead:false,big:false},other={x:10,y:0,type:1,dead:false,big:false};escaped.immortalBy=keeper;keeper.shieldTarget=escaped;enemies=[escaped,keeper,other];let beforeKills=kills,beforeXP=p.xp,beforeGems=gems.length;retireEnemy(escaped)');
assert(retired.run('escaped.dead&&escaped.immortalBy===null&&keeper.shieldTarget===null&&keeper.pendingShield&&kills===beforeKills&&p.xp===beforeXP&&gems.length===beforeGems'));
retired.run('other.immortalBy=keeper;keeper.shieldTarget=other;keeper.pendingShield=false;retireEnemy(keeper)');
assert(retired.run('keeper.dead&&keeper.shieldTarget===null&&!keeper.pendingShield&&other.immortalBy===null&&kills===beforeKills&&gems.length===beforeGems'));
assert(retired.run('Math.hypot(W,H)*1.25+80>Math.hypot(W/2,H/.72/2)'));
for(const viewport of [[390,844],[844,390],[1024,768],[1600,900]]){
 const spawnViewport=load(root,viewport);
assert(spawnViewport.run(`Array.from({length:64},(_,i)=>i*Math.PI/32).every(a=>[false,true].every(big=>{
 const r=enemySpawnDistance(a,big),margin=big?85:65;
 return Math.abs(Math.cos(a)*r)>=W/2+margin-1e-6||Math.abs(Math.sin(a)*r*.72)>=H/2+margin-1e-6;
 }))`));
spawnViewport.run('start();for(let i=0;i<40;i++)spawn();spawn(true)');
assert(spawnViewport.run('enemies.every(e=>Math.abs(e.x-p.x)>=W/2+(e.big?85:65)-1e-6||Math.abs(e.y-p.y)*.72>=H/2+(e.big?85:65)-1e-6)'));

}

console.log('Offscreen ray-spawn margin in four viewports, recycling no rewards or dangling shields PASS');
const pursuit=load(root);
pursuit.run('hero=2;level=0;start();p.x=0;p.y=0;p.dx=1;p.dy=0;mx=1;my=0;let ghost={x:-120,y:0,type:1,speed:72,damage:12,pursuitCD:0,shootCD:1.5,dead:false,big:false};enemies=[ghost];EnemyTypes.get(1).move(ghost,.01,120,1,0);let lockX=ghost.pursuitTX,lockY=ghost.pursuitTY,priorHP=p.hp');
assert(pursuit.run('ghost.pursuitWarn===.68&&ghost.x===-120&&ghost.pursuitTX>0&&ghost.speed===72'));
pursuit.run('p.y=80;EnemyTypes.get(1).move(ghost,.68,120,1,0);EnemyTypes.get(1).move(ghost,.52,120,1,0)');
assert(pursuit.run('ghost.pursuitDash===0&&Math.abs(ghost.x-lockX)<1e-8&&Math.abs(ghost.y-lockY)<1e-8&&p.hp===priorHP&&ghost.pursuitCD>5&&ghost.speed===72'));
pursuit.run('p.y=0;p.inv=0;ghost.x=-120;ghost.y=0;ghost.pursuitCD=0;EnemyTypes.get(1).move(ghost,.01,120,1,0);EnemyTypes.get(1).move(ghost,.68,120,1,0);EnemyTypes.get(1).move(ghost,.52,120,1,0)');
assert(pursuit.run('p.hp<priorHP&&ghost.pursuitHit&&ghost.attackKind==="pursuit"'));
// Running straight ahead must not defeat the attack merely because the player
// is the fastest class. The same telegraph is avoidable by changing direction.
pursuit.run('hero=2;start();p.x=0;p.y=0;p.dx=1;p.dy=0;mx=1;my=0;let runnerGhost={x:-95,y:0,type:1,speed:72,damage:12,pursuitCD:0,shootCD:1.5,dead:false,big:false};enemies=[runnerGhost];let runnerHP=p.hp;EnemyTypes.get(1).move(runnerGhost,.01,95,1,0);for(let i=0;i<32&&(runnerGhost.pursuitWarn>0||runnerGhost.pursuitDash>0);i++){p.x+=p.speed*.04;EnemyTypes.get(1).move(runnerGhost,.04,Math.abs(p.x-runnerGhost.x),1,0)}');
assert(pursuit.run('runnerGhost.pursuitHit&&p.hp<runnerHP&&runnerGhost.speed===72'));

pursuit.run('let bigGhost={x:-120,y:0,type:1,speed:67,damage:12,pursuitCD:0,big:true,dead:false};EnemyTypes.get(1).move(bigGhost,.1,120,1,0)');
assert(pursuit.run('bigGhost.pursuitWarn===undefined&&Math.abs(bigGhost.x+113.3)<1e-6'));
pursuit.run('let first={type:1,big:false,dead:false,pursuitWarn:.5},second={type:1,big:false,dead:false,pursuitDash:.2},third={x:-120,y:0,type:1,speed:72,damage:12,pursuitCD:0,dead:false,big:false};enemies=[first,second,third];EnemyTypes.get(1).move(third,.01,120,1,0)');
assert(pursuit.run('!third.pursuitWarn&&third.x>-120'));
console.log('Ghost pursuit limited, telegraph locked, sidestep safe and swept hit confirmed; boss base movement unchanged PASS');
const healTuning=load(root);
healTuning.run('start();let previousRegen=p.regen;getRunUpgradeOptions().find(o=>o[0]==="Регенерация")[2]()');
assert(healTuning.run('Math.abs(p.regen-previousRegen-.22)<1e-8'));
healTuning.run('p.regen=2.5');
assert(healTuning.run('!getRunUpgradeOptions().some(o=>o[0]==="Регенерация")'));
console.log('Run regeneration rank increment and cap reflect balance profile PASS');



const effects=load(root);
effects.run('start();let hurts=[],impacts=[],casts=[];GameEvents.on("player:hurt",ev=>hurts.push(ev));GameEvents.on("enemy:impact",ev=>impacts.push(ev));GameEvents.on("weapon:cast",ev=>casts.push(ev));let m={type:3,x:p.x+5,y:p.y+2,big:false,attackKind:"contact"};p.inv=0;takeDamage(8,m);takeDamage(8,m);');
assert(effects.run('hurts.length===1&&impacts.length===1&&hurts[0].sourceType===3&&hurts[0].kind==="contact"'));
effects.run('p.inv=0;addEnemyShot({x:p.x,y:p.y,vx:0,vy:0,life:1,damage:5,sourceType:5,sourceBig:false,sourceX:40,sourceY:60,kind:"ranged"});updateEnemyShots(.01);');
assert(effects.run('hurts.length===2&&hurts.at(-1).sourceType===5&&hurts.at(-1).sourceX===40&&impacts.at(-1).kind==="ranged"'));
effects.run('addEnemyShot({x:1,y:2,vx:0,vy:0,life:1,damage:2});');
assert(effects.run('enemyShots.at(-1).sourceType===undefined'));
effects.run('hero=2;start();p.multi=3;p.evoMulti=true;let targetFx={x:50,y:0,hp:500,max:500,type:0,dead:false};enemies=[targetFx];shoot(targetFx);');
assert(effects.run('casts.at(-1).kind==="multishot"&&casts.at(-1).baseKind==="arrow"&&casts.at(-1).evolution&&shots[0].castKind==="multishot"'));
effects.run('p.dragon=2;weaponDefinitions.get("dragon").fire(targetFx);');
assert(effects.run('casts.at(-1).kind==="dragon"&&casts.at(-1).origin.x===shots.at(-1).x&&casts.at(-1).origin.y===shots.at(-1).y'));
effects.run('let wepHits=[];GameEvents.on("weapon:impact",ev=>wepHits.push(ev));hit(targetFx,1,"melee",{castKind:"blades",evolution:true});');
assert(effects.run('wepHits.at(-1).kind==="blades"&&wepHits.at(-1).evolution'));
console.log('Species-specific actual hits, projectile provenance/reset, cast origins and evolved weapon cues PASS');
// A boss kill is not completion of the 30-minute map. Existing saved trophies
// remain intact; future ones are earned only through a full successful run.
const victories=load(root);
victories.run('level=0;start();spawn(true);hit(boss,1e9,"normal");');assert(victories.run('!save.awards.includes(5)'));
victories.run('time=1800;finish(true)');assert(victories.run('state==="play"&&!save.awards.includes(5)'));victories.run('spawnFinalGuardian();fixtureFinalHit(boss,1e9);completeGuardianVictory()');assert(victories.run('save.awards.includes(5)'));
console.log('Full-run victory trophy (not boss kill) PASS');
// A normal ghost fades before a brief, strictly bounded intangible window.
// Direct attacks, targeting, projectiles, and status effects all respect it.
const intangible=load(root);
intangible.run('start();p.crit=0;let shade={x:p.x+40,y:p.y,type:1,big:false,dead:false,hp:100,max:100,speed:72,damage:6,ghostPhaseCD:0},visibleMob={x:p.x+60,y:p.y,type:0,big:false,dead:false,hp:100,max:100};enemies=[shade,visibleMob];EnemyTypes.get(1).tick(shade,.01)');
assert(intangible.run('shade.ghostPhaseWarn===.24&&!ghostPhased(shade)'));
intangible.run('EnemyTypes.get(1).tick(shade,.24);hit(shade,90,"normal")');
assert(intangible.run('ghostPhased(shade)&&shade.hp===100&&autoTarget()===visibleMob'));
intangible.run('addShot({x:shade.x,y:shade.y,vx:0,vy:0,life:1,damage:50,pierce:1,kind:"ice",hitTargets:[]});updatePlayerShots(0)');
assert(intangible.run('shade.hp===100&&!shade.frozen&&shots.length===1&&shots[0].hitTargets.length===0'));
intangible.run('shade.frozen=2;EnemyTypes.get(1).tick(shade,.36);hit(shade,50,"normal")');
assert(intangible.run('!ghostPhased(shade)&&shade.hp===50&&shade.ghostPhaseCD>4'));
intangible.run('let bossGhost={type:1,big:true,dead:false,ghostPhaseCD:0};EnemyTypes.get(1).tick(bossGhost,1);shade.ghostPhaseCD=0;shade.frozen=0;shade.pursuitWarn=.5;EnemyTypes.get(1).tick(shade,.1)');
assert(intangible.run('!ghostPhased(bossGhost)&&!bossGhost.ghostPhaseWarn&&!shade.ghostPhaseWarn'));
console.log('Brief telegraphed ghost intangibility, no damage/projectile waste, boss unaffected PASS');
// Archers must be a supplementary group, not a dense ball of ranged attacks.
const archers=load(root);
for(const tier of [0,1,2]){
 archers.run(`hero=0;level=${tier};start();time=900;for(let i=0;i<130;i++)spawn();`);
 assert(archers.run('enemies.filter(e=>!e.big&&e.type===5).length<=balanceProfile().archerMax'));
 assert(archers.run('enemies.filter(e=>!e.big&&e.type>=0&&e.type<=4).length>=.80*130'));
 archers.run('var counted=0,melee=0;for(let i=0;i<250;i++){if(enemies.length>60){const old=enemies.shift();retireEnemy(old)}spawn();counted++;melee+=enemies.at(-1).type<=4?1:0;}');
 assert(archers.run('melee/counted>.8'));
}
const spacing=load(root);
spacing.run('start();p.x=0;p.y=0;let a={x:200,y:0,type:5,big:false,dead:false,speed:48,shootCD:99,shootWarn:0},b={x:200,y:0,type:5,big:false,dead:false,speed:48,shootCD:99,shootWarn:0};enemies=[a,b];for(let i=0;i<100;i++){for(const e of [a,b]){let n=dist(e,p);let x=e.x,y=e.y;EnemyTypes.get(5).move(e,.04,n,(p.x-e.x)/n,(p.y-e.y)/n);if(Math.hypot(e.x-x,e.y-y)>e.speed*.04+1e-8)throw Error("Archer speed exceeded")}}');
assert(spacing.run('Math.hypot(a.x-b.x,(a.y-b.y)*.72)>=28'));
spacing.run('let bossArcher={x:100,y:0,type:5,big:true,dead:false,speed:61,shootCD:99,shootWarn:0},neighbor={x:100,y:0,type:5,big:false,dead:false,speed:48,shootCD:99,shootWarn:0};enemies=[bossArcher,neighbor];EnemyTypes.get(5).move(bossArcher,.1,100,-1,0)');
assert(spacing.run('bossArcher.x===100&&bossArcher.y===0'));
spacing.run('bossArcher.shootWarn=.01;bossArcher.shotTX=p.x;bossArcher.shotTY=p.y;EnemyTypes.get(5).move(bossArcher,.1,100,-1,0);');
assert(spacing.run('bossArcher.shootCD===balanceProfile().arrowGap'));
spacing.run('a.archerCadence=.95;b.archerCadence=1.15;a.shootWarn=b.shootWarn=.01;a.shotTX=b.shotTX=p.x;a.shotTY=b.shotTY=p.y;enemies=[a,b];for(const e of [a,b]){let n=dist(e,p);EnemyTypes.get(5).move(e,.1,n,(p.x-e.x)/n,(p.y-e.y)/n)}');
assert(spacing.run('a.shootCD!==b.shootCD&&a.shootCD<b.shootCD'));
console.log('Ordinary archer cap, melee majority, projected separation, bounded speed, staggered shots and untouched boss PASS');

// Boss waves follow the absolute game clock, not the last kill. Simulate
// the clock boundaries with the real update loop, while keeping combat inert.
const multiBoss=load(root);
multiBoss.run('start();p.hp=p.max=1e8;p.need=1e9;p.cool=1e9;spawnCD=1e9;let modes=[];let oldMode=soundtrack.setMode;soundtrack.setMode=m=>{modes.push(m);oldMode(m)};time=179.98;update(.03);');
assert(multiBoss.run('activeBosses().length===1&&nextBoss===360&&boss.wave===1'));
multiBoss.run('let first=activeBosses()[0];let hpFirst=first.hp;time=359.98;update(.03);let second=boss;');
assert(multiBoss.run('activeBosses().length===2&&nextBoss===540&&first!==second&&first.hp===hpFirst'));
assert.match(multiBoss.get('boss').textContent,/#1/);assert.match(multiBoss.get('boss').textContent,/#2/);
assert.equal(multiBoss.run('atlasMarkers(true).filter(m=>m.symbol==="✕").length'),2);
multiBoss.run('hit(first,1e9,"normal");');
assert(multiBoss.run('activeBosses().length===1&&boss===second&&modes.at(-1)==="boss"&&nextBoss===540'));
multiBoss.run('hit(second,1e9,"normal");');
assert(multiBoss.run('activeBosses().length===0&&boss===null&&modes.at(-1)==="ambient"&&nextBoss===540'));
multiBoss.run('time=539.98;update(.03);');
assert(multiBoss.run('activeBosses().length===1&&boss.wave===3'));
multiBoss.run('for(let i=4;i<=9;i++){time=i*180-.02;update(.03)}');
assert(multiBoss.run('activeBosses().length===7&&boss.wave===9&&nextBoss===1800'));
multiBoss.run('main();start();');
assert(multiBoss.run('activeBosses().length===0&&nextBoss===180&&bossSpawnCount===0&&suspendedRecurringBosses.length===0'));

// A duel may cross a scheduled wave. Existing bosses are hidden, retain HP,
// and resume as the same objects; the scheduled wave appears once afterward.
multiBoss.run('p.hp=p.max=1e8;p.need=1e9;p.cool=1e9;spawnCD=1e9;time=179.98;update(.03);let savedBoss=boss;savedBoss.hp*=.4;let savedHP=savedBoss.hp;startMorbiusEncounter();');
assert(multiBoss.run('activeBosses().length===1&&boss.morbiusBoss&&suspendedRecurringBosses[0]===savedBoss'));
multiBoss.run('time=359.98;update(.03);');
assert(multiBoss.run('activeBosses().length===1&&boss.morbiusBoss&&nextBoss===360&&bossSpawnCount===1'));
multiBoss.run('hit(boss,1e9,"normal");');
assert(multiBoss.run('!morbiusFight&&boss===savedBoss&&boss.hp===savedHP&&modes.at(-1)==="boss"&&suspendedRecurringBosses.length===0'));
multiBoss.run('update(.03);');
assert(multiBoss.run('activeBosses().length===2&&boss.wave===2&&nextBoss===540'));

// At equal starting positions, opposite flank lanes spread out while both
// advance toward the player within the unmodified species speed.
multiBoss.run('main();start();p.x=0;p.y=0;p.dx=1;p.dy=0;let left={x:150,y:0,type:0,speed:48,flankLane:2};let right={x:150,y:0,type:0,speed:48,flankLane:6};enemies=[left,right];rebuildMeleeGrid();moveFlankingMelee(left,1,150,-1,0);moveFlankingMelee(right,1,150,-1,0);');
assert(multiBoss.run('left.y>0&&right.y<0&&dist(left,p)<150&&dist(right,p)<150&&Math.hypot(left.x-150,left.y)<=48.000001&&Math.hypot(right.x-150,right.y)<=48.000001'));
console.log('Fixed nine-wave clock, simultaneous boss HUD/map, individual death/music, isolated duel restore, flank speed and separation PASS');

// Cursed gifts are voluntary and run-only, with an actual persistent soul drop.
const gifts=load(root);
gifts.run('hero=0;start();p.hp=p.max=200;p.damage=30;p.speed=80;p.armor=.10;p.regen=1;p.crit=.20;p.magnet=80;p.projectileSpeed=200;p.rate=.5;p.leech=.03;p.xpBonus=.2;');
const baseStats='[p.damage,p.max,p.hp,p.speed,p.armor,p.regen,p.crit,p.magnet,p.projectileSpeed,p.rate,p.leech,p.xpBonus,p.curseIncoming||1,weaponRadius(100),specialCooldown(10),p.classLeechRecovery||0]';
const baseGift=gifts.run('JSON.stringify('+baseStats+')');
gifts.run('let giftBoss={x:p.x,y:p.y,type:0,big:true,hp:1,max:10};enemies=[giftBoss];hit(giftBoss,100,"normal");');
assert(gifts.run('bossSouls.length===1&&bossSouls[0].x===giftBoss.x&&bossSouls[0].y===giftBoss.y'));
gifts.run('updateBossSouls();');assert.equal(gifts.run('state'),'play');
const soulArt=gifts.capture(()=>gifts.run('drawBossSoul(bossSouls[0])'));
assert.match(soulArt,/quadraticCurveTo/);
gifts.run('time+=.5;p.x+=500;updateBossSouls();');assert.equal(gifts.run('state'),'play');assert.equal(gifts.run('bossSouls.length'),1);
gifts.run('p.x=giftBoss.x;updateBossSouls();');
assert.equal(gifts.run('state'),'curse');assert.match(gifts.get('panel').innerHTML,/ПРИНЯТЬ ДАР И ПРОКЛЯТИЕ/);assert.match(gifts.get('panel').innerHTML,/ОТКАЗАТЬСЯ БЕЗ ПОСЛЕДСТВИЙ/);
gifts.run('let refusal=pendingBossSoul.id;let beforeRefusal=JSON.stringify('+baseStats+');let saveBeforeRefusal=JSON.stringify(save);resume();');
assert.equal(gifts.run('state'),'curse');assert.equal(gifts.run('resolveBossGift(refusal,false)'),true);assert.equal(gifts.run('resolveBossGift(refusal,true)'),false);
assert(gifts.run('state==="play"&&bossSouls.length===0&&bossGiftCount()===0&&JSON.stringify('+baseStats+')===beforeRefusal&&JSON.stringify(save)===saveBeforeRefusal'));

// Each type uses a separately reset actual run and applies exact numeric changes.
const expected=[
 [37.5,176,176,80,.1,1,.2,80,200,.5,.03,.2,1,100,10,0],
 [30,200,200,96,.1,1,.2,80,200,.5,.03,.2,1.18,100,10,0],
 [30,200,200,80,.1,.65,.2,80,200,.5,.03,.2,1,125,10,0],
 [30,200,200,72,.25,1,.2,80,200,.5,.03,.2,1,100,10,0],
 [30,240,240,80,.1,1,.2,80,200,.59,.03,.2,1,100,10,0],
 [30,200,200,80,.1,1,.2,60,270,.5,.03,.2,1,100,10,0],
 [30,200,200,80,.1,1,.2,80,200,.5,.03,.4,1,100,11.2,0],
 [30,200,200,80,.1,1,.13,80,200,.5,.05,.2,1,100,10,.25]
];
for(let type=0;type<8;type++){
 gifts.run('start();p.hp=p.max=200;p.damage=30;p.speed=80;p.armor=.10;p.regen=1;p.crit=.20;p.magnet=80;p.projectileSpeed=200;p.rate=.5;p.leech=.03;p.xpBonus=.2;');
 gifts.run(`dropBossSoul({x:p.x,y:p.y,type:${type},big:true});time+=.5;updateBossSouls();let oldSave${type}=JSON.stringify(save);let id${type}=pendingBossSoul.id;resolveBossGift(id${type},true);`);
 const actual=JSON.parse(gifts.run('JSON.stringify('+baseStats+')'));
 for(let i=0;i<actual.length;i++)assert(Math.abs(actual[i]-expected[type][i])<1e-8,`type ${type} stat ${i}: ${actual[i]} instead of ${expected[type][i]}`);
 assert(gifts.run(`JSON.stringify(save)===oldSave${type}&&bossGiftCount()===1&&bossSouls.length===0&&state==="play"&&!resolveBossGift(id${type},true)`));
 if(type===1){const before=gifts.run('p.hp');gifts.run('p.inv=0;takeDamage(10)');assert(Math.abs(before-gifts.run('p.hp')-10*.9*1.18)<1e-8);}
 gifts.run('pause();pauseTab("build")');assert.match(gifts.get('panel').innerHTML,/ПРОКЛЯТЫЕ ДАРЫ/);gifts.run('resume()');
}
gifts.run('start();let dropped={x:p.x,y:p.y,type:0,big:true};dropBossSoul(dropped);dropBossSoul(dropped);dropBossSoul({x:p.x,y:p.y,type:0,big:true});dropBossSoul({x:p.x,y:p.y,type:0,big:true});time+=.5;updateBossSouls();');
assert.equal(gifts.run('bossSouls.length'),3);
gifts.run('resolveBossGift(pendingBossSoul.id,true);updateBossSouls();resolveBossGift(pendingBossSoul.id,true);updateBossSouls();');
assert.equal(gifts.run('bossGiftCount()'),2);assert.equal(gifts.run('resolveBossGift(pendingBossSoul.id,true)'),false);
gifts.run('resolveBossGift(pendingBossSoul.id,false);main();start();');
assert(gifts.run('bossGiftCount()===0&&bossSouls.length===0&&pendingBossSoul===null&&!p.curseIncoming&&!p.curseArea&&!p.curseCooldown'));
// XP menus take priority; a nearby soul waits rather than replacing them.
gifts.run('dropBossSoul({x:p.x,y:p.y,type:4,big:true});time+=.5;p.xp=p.need;update(.03);');
assert.equal(gifts.run('state'),'upgrade');assert.equal(gifts.run('pendingBossSoul'),null);
gifts.run('selectSkill(0);update(.03);');assert.equal(gifts.run('state'),'curse');
gifts.run('resolveBossGift(pendingBossSoul.id,false);startMorbiusEncounter();hit(boss,1e9,"normal");');
assert(gifts.run('bossSouls.some(s=>s.type===7)&&save.morbiusHero'));
console.log('Eight actual curse effects, visible persistent boss soul, refusal/no save mutation, double-click guard, cap/reset, XP menu priority, Morbius drop and arsenal PASS');
