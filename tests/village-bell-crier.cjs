const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
function setup(crowd=true){
 const a=load(path.resolve(__dirname,'..')),r=a.run;
 r(`main();map=2;hero=2;level=0;start();if(state==="intro")skipRunIntroduction();time=300;anim=7;p.hp=p.max=50000;p.crit=0;p.need=p.cool=1e9;p.inv=1e9;p.speed=70;encounterPlan=null;sideQuest=sideSecret=null;enemies=[];Object.assign(p,{x:0,y:0});spawn(false,41);var b=enemies.at(-1),q=null,q2=null;
 if(b.type!==41)throw Error('new native forced spawn missing');
 for(let i=0;i<80&&(!q||!q2);i++){spawn();const e=enemies.at(-1);if(e.type===10&&!e.elite){if(!q)q=e;else q2=e;}}
 if(!q||!q2)throw Error('missing ordinary bodies');
 Object.assign(b,{x:0,y:-80,villageCallCD:0,flankLane:0});Object.assign(q,{x:40,y:-20});Object.assign(q2,{x:55,y:-5});enemies=[b,q,q2];
 if(${crowd})for(let i=0;i<36;i++){spawn();const o=enemies.at(-1),ang=i*Math.PI/18;Object.assign(o,LocationGeometry.free(2,Math.cos(ang)*280,Math.sin(ang)*280,12));if(o.type===41)o.villageCallCD=999;}
 var calls=[],attacks=[];GameEvents.on("enemy:village-call",v=>calls.push(v));GameEvents.on("enemy:attack",e=>{if(e===b)attacks.push(e.attackKind)});
 function tick(d){time+=d;anim+=d;updateEnemies(d);}
 function walk(at,d){const dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy);mx=n>1?dx/n*Math.min(1,n/(p.speed*d)):0;my=n>1?dy/n*Math.min(1,n/(p.speed*d)):0;keys={};updatePlayer(d);}
 `);
 return a;
}
for(const hz of [22,60]){
 const dt=1/hz;
 let a=setup(),r=a.run;r(`tick(${dt})`);
 assert(r('b.villageCallWarn===VillageSpecials.C.warn&&attacks.at(-1)==="village-bell-warn"&&calls.length===0&&enemies.length>=36'));
 assert(a.capture(()=>r('VillageSpecials.draw(b)')).includes('ЗОВ МОГИЛ'));
 r(`var count=enemies.length,kg=kills,gg=gold;for(let i=0;i<180&&!calls.length;i++)tick(${dt});`);
 assert(r('calls.length===1&&calls[0].orders.length>0&&calls[0].orders.length<=2&&enemies.length===count&&kills===kg&&gold===gg'));
 r('var commanded=calls[0].orders[0].mob,target={x:calls[0].orders[0].x,y:calls[0].orders[0].y},d0=dist(commanded,target),oldSpeed=commanded.speed,oldDamage=commanded.damage,exit=calls[0].safe;');
 assert(r('VillageSpecials.goal(commanded)&&!LocationGeometry.firstBlock(2,p.x,p.y,exit.x-p.x,exit.y-p.y,12)'));
 r(`for(let i=0;i<${Math.ceil(hz)};i++){walk(exit,${dt});tick(${dt});}`);
 assert(r('dist(commanded,target)<d0-5&&dist(p,exit)<5&&commanded.speed===oldSpeed&&commanded.damage===oldDamage'));
 r(`for(let i=0;i<${Math.ceil(hz*2.7)};i++)tick(${dt});`);assert(r('!VillageSpecials.goal(commanded)&&calls.length===1'));
 a=setup(false);r=a.run;r(`tick(${dt});var k=kills;hit(b,1e9);tick(${dt})`);assert(r('b.dead&&kills===k+1&&calls.length===0&&!VillageSpecials.goal(q)&&!VillageSpecials.goal(q2)'));
 a=setup(false);r=a.run;r(`tick(${dt});b.frozen=2;tick(${dt})`);assert(r('!b.villageCallWarn&&calls.length===0'));
 a=setup(false);r=a.run;r(`tick(${dt});time=1800;spawnFinalGuardian();tick(${dt})`);assert(r('GuardianArena.active()&&!b.villageCallWarn&&calls.length===0&&!VillageSpecials.goal(q)'));
 a=setup(false);r=a.run;r(`enemies=[b];tick(${dt})`);assert(r('!b.villageCallWarn&&calls.length===0'));
 console.log('PASS',hz,'Hz: authentic Village native crier/ordinary actors, 36 mob crowd, tracked orders and actual reposition without speed/damage/spawn inflation, native walk escape, finite release, death/freeze/arena/no ally cancellation.');
}
const a=setup(false),r=a.run;r('time=100;var early=Array.from({length:1000},(_,i)=>mapMobType(2,(i+.5)/1000));time=200;var later=Array.from({length:1000},(_,i)=>mapMobType(2,(i+.5)/1000));');
assert(r('early.filter(t=>t===10).length===720&&early.filter(t=>t===11).length===280&&later.filter(t=>t===41).length===150'));
r('enemies=[];spawn(false,41);spawn(false,41);spawn(false,41);');assert(r('enemies.length===2'));
for(const map of [0,1,3,4,5,6,7]){r(`map=${map};enemies=[];spawn(false,41)`);assert(r('enemies.length===0'));}
assert(r('Array.from({length:20},(_,i)=>mapBossType(2,i+1)).every((t,i)=>t===(i%2?11:10))'));
console.log('PASS staged native spawn weights, bounded support count, all seven other maps excluded, existing Village boss roster unchanged.');
