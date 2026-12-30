const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
let rows=[];
const a=load(root,[390,844]),r=a.run;
r("var gateHits=0;GameEvents.on('player:hurt',q=>{if(q.kind==='boss-special')gateHits++});");
 function setup(hero,phase,angle=0,serial=0,distance=230){r(`main();hero=${hero};map=4;level=0;save.campaign.unlocked.fill(true);start();spawnCD=nextBoss=9999;p.hp=p.max=2000;p.regen=0;p.need=p.cool=1e9;p.inv=0;enemies=[];p.x=p.y=0;time=1800;var g=spawnFinalGuardian();Object.assign(g,{x:${distance}*Math.cos(${angle}),y:${distance}*Math.sin(${angle}),phase:${phase},hp:g.max*(${phase}===1?1:${phase}===2?.5:.2),attack:0,guardianAttackSerial:${serial}});GuardianArena.reset();GuardianArena.begin(g);Object.assign(g,{x:${distance}*Math.cos(${angle}),y:${distance}*Math.sin(${angle})});var raw=GuardianRules.attack(g.guardianProfile.kind,g.phase,g,p,${serial}),duration=Math.max(...raw.map(q=>q.t+q.d)),hp=p.hp;gateHits=0;beginGuardianWarning(g);`)}

for(const phase of [2,3])for(const hz of [22,60])for(const hero of [0,2])for(const distance of [230,300,400]){
 const dt=1/hz;
 setup(hero,phase,0,0,distance);r("mx=0;my=0");
 assert(r("g.specialKind==='guardianFortressShutters'"),r("JSON.stringify({dist:dist(g,p),kind:g.specialKind,ar:GuardianArena.snapshot(),speed:p.speed,blocks:LocationGeometry.cell(4,0,0).blocks,blocked:LocationGeometry.blocked(4,0,-15,10),speedFactors:[caveSlowFactor(),nightSlowFactor(),CursedVows.movement()],dur:g.specialDuration,id:g.guardianId})"));
 r(`while(g.warn>0||g.specialActive>0){p.inv=0;updateEnemies(${dt})}`);
 assert(r('gateHits===1'),r('JSON.stringify({gateHits,kind:g.specialKind,zones:g.specialZones})'));
 setup(hero,phase,0,0,distance);r("mx=0;my=0");
 r(`mx=0;my=1;var original=JSON.stringify(g.specialZones),n=0;while(g.warn>0&&!g.fortressShutters?.locked&&n++<100){updatePlayer(${dt});updateEnemies(${dt})}`);
 assert(r('g.fortressShutters?.locked&&JSON.stringify(g.specialZones)!==original'),r('JSON.stringify({s:g.fortressShutters,w:g.warn,p:{x:p.x,y:p.y}})'));
 r(`var safe=g.fortressShutters.safe,locked=JSON.stringify(g.specialZones);n=0;while(g.warn>0||g.specialActive>0){const dx=safe.x-p.x,dy=safe.y-p.y,d=Math.hypot(dx,dy),sp=p.speed*caveSlowFactor()*nightSlowFactor()*CursedVows.movement();mx=d?dx/d*Math.min(1,d/(sp*${dt})):0;my=d?dy/d*Math.min(1,d/(sp*${dt})):0;updatePlayer(${dt});updateEnemies(${dt});if(++n>250)throw Error('timing');}`);
 assert(r('gateHits===0&&JSON.stringify(g.specialZones.map(({fired,...q})=>q))===locked'),r('JSON.stringify({gateHits,p:{x:p.x,y:p.y},safe,zones:g.specialZones})'));
 rows.push({hero,phase,hz,distance});
}

const crowd=[];
for(const phase of [2,3])for(const hz of [22,60])for(const count of [12,24]){
 const dt=1/hz;setup(0,phase,0,0,270);
 r(`mx=0;my=0;for(let i=0;i<${count};i++){spawn(false);const o=enemies[enemies.length-1],a=Math.PI/2+i*Math.PI*2/${count},rad=95+(i%3)*25;Object.assign(o,{x:Math.cos(a)*rad,y:Math.sin(a)*rad});}g.guardianAttackSerial=0;beginGuardianWarning(g);mx=0;my=1;var n=0;while(g.warn>0&&!g.fortressShutters?.locked&&n++<100){updatePlayer(${dt});updateEnemies(${dt})}`);
 assert(r('g.fortressShutters?.locked'),r('JSON.stringify({w:g.warn,x:p.x,y:p.y,kind:g.specialKind})'));
 r(`var safe=g.fortressShutters.safe,locked=JSON.stringify(g.specialZones),n=0;while(g.warn>0||g.specialActive>0){const dx=safe.x-p.x,dy=safe.y-p.y,d=Math.hypot(dx,dy),sp=p.speed*caveSlowFactor()*nightSlowFactor()*CursedVows.movement();mx=d?dx/d*Math.min(1,d/(sp*${dt})):0;my=d?dy/d*Math.min(1,d/(sp*${dt})):0;updatePlayer(${dt});updateEnemies(${dt});if(++n>250)throw Error('timing');}`);
 assert(r('gateHits===0&&JSON.stringify(g.specialZones.map(({fired,...q})=>q))===locked'),r('JSON.stringify({gateHits,safe,x:p.x,y:p.y})'));
 crowd.push({phase,hz,count,alive:r('enemies.filter(q=>!q.dead&&!q.big).length')});
}
// Native real masonry near the wall, no unsafe hit. Clipping is verified
// throughout each physical strike segment, including its half-width.
const terrain=[];
for(const hz of [22,60])for(const phase of [2,3]){
 const dt=1/hz;setup(0,phase,0,0,240);
 r("mx=0;my=0;var wall=LocationGeometry.cell(4,1,1).blocks.find(q=>q.kind==='fortWall');GuardianArena.reset();Object.assign(p,{x:wall.x+wall.w/2,y:wall.y+wall.h+45});GuardianArena.begin(g);Object.assign(g,{x:p.x-240,y:p.y,guardianAttackSerial:0});beginGuardianWarning(g)");
 assert(r("g.specialKind==='guardianFortressShutters'"));
 r(`mx=1;my=0;var n=0;while(g.warn>0&&!g.fortressShutters?.locked&&n++<100){updatePlayer(${dt});updateEnemies(${dt})}`);
 assert(r("g.fortressShutters?.locked&&g.specialZones.every(q=>!LocationGeometry.firstBlock(4,q.x,q.y,Math.cos(q.a)*q.len,Math.sin(q.a)*q.len,q.w))"));
 r(`var safe=g.fortressShutters.safe,n=0;while(g.warn>0||g.specialActive>0){const dx=safe.x-p.x,dy=safe.y-p.y,d=Math.hypot(dx,dy),sp=p.speed*caveSlowFactor()*nightSlowFactor()*CursedVows.movement();mx=d?dx/d*Math.min(1,d/(sp*${dt})):0;my=d?dy/d*Math.min(1,d/(sp*${dt})):0;updatePlayer(${dt});updateEnemies(${dt});if(++n>250)throw Error('timing');}`);
 assert(r('gateHits===0'));terrain.push({phase,hz});
}
setup(0,3,0,0,290);r("p.speed=0;updateEnemies(1/60)");assert(r("g.warn===0&&g.specialActive===0&&g.specialZones.length===0"));

const farOdd=[];
for(const phase of [2,3])for(const hz of [22,60]){
 const dt=1/hz;
 setup(0,phase,0,1,400);
 r("g.warn=0;g.specialActive=0;g.attack=0;g.guardianAttackSerial=1;mx=0;my=0;updateFinalGuardian(g,1/60,400)");
 assert(r("g.specialKind==='guardianFortressGates'&&g.warn>0&&g.specialZones.some(q=>q.gateBeat===2&&q.x===p.x&&q.y===p.y)"));
 r(`while(g.warn>0||g.specialActive>0){p.inv=0;updateEnemies(${dt})}`);assert(r('gateHits===1'));
 setup(0,phase,0,1,400);
 r("g.warn=0;g.specialActive=0;g.attack=0;g.guardianAttackSerial=1;updateFinalGuardian(g,1/60,400);mx=0;my=1");
 r(`while(g.warn>0||g.specialActive>0){updatePlayer(${dt});updateEnemies(${dt})}`);assert(r('gateHits===0&&Math.hypot(p.x,p.y)>90'));
 farOdd.push({phase,hz});
}
const continued=[];
for(const phase of [2,3])for(const hz of [22,60]){
 const dt=1/hz;setup(0,phase,0,0,300);r(`mx=0;my=1;var n=0;while(g.warn>0||g.specialActive>0){updatePlayer(${dt});updateEnemies(${dt});if(++n>250)throw Error('timing');}`);continued.push({phase,hz,hit:r('gateHits')});
}

assert(continued.every(q=>q.hit===1),"straight running challenged at both phases/rates");
for(const phase of [2,3]){
 setup(0,phase,0,0,400);r("g.warn=0;g.specialActive=0;g.attack=0;g.guardianAttackSerial=0;updateFinalGuardian(g,1/60,400)");
 assert(r("g.warn>0&&g.specialKind==='guardianFortressShutters'"));
}
setup(0,2,0,0,230);
const trace=a.capture(()=>r("bossSpecialShape(g,1,false)"));
assert(trace.includes("strokeRect")&&trace.includes("#e7a361")&&!trace.includes("NaN"));
r("var warn=g.warn;pause();update(.5)");assert(r("state==='pause'&&g.warn===warn"));r("resume();g.hp=g.max*.2;updateEnemies(.04)");assert(r("g.phase===3&&g.warn===0&&g.specialActive===0"));
console.log(JSON.stringify({scenarios:rows.length,crowd,terrain,unsafeCancelled:true,farOdd,continued,rows},null,2));
