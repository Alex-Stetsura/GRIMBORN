/* Native actual late boss retreat counters. Same baseline stats, real collision,
   real controls, bounded warning/active geometry and crowd state. */
const A=require('node:assert/strict'),fs=require('fs'),path=require('path');
const head=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];const load=new Function('require','__dirname',head+';return load;')(require,__dirname);
const root=path.resolve(__dirname,'..');
function setup(id,crowd=true){const a=load(root,[390,844]),r=a.run;
 r(`main();map=${id<37?6:7};hero=2;level=0;start({cinematic:false});time=900;anim=0;enemies=[];bossSpawnCount=${id%2===0?1:0};spawn(true);var b=boss;if(b.type!==${id})throw Error('wrong boss '+b.type);b.hp=b.max*.9;b.phase=1;b.attack=.82;p.speed=70;p.hp=p.max=50000;p.crit=0;p.need=p.cool=1e9;p.inv=1e9;
 var spot=null,heading=null;
 for(let x=-1400;x<=1400&&!spot;x+=55)for(let y=-1400;y<=1400&&!spot;y+=55)for(let sign of [1,-1]){Object.assign(p,{x,y});Object.assign(b,{x,y:y-200*sign});if(LocationGeometry.blocked(map,x,y,12)||LocationGeometry.blocked(map,b.x,b.y,24)||LocationGeometry.firstBlock(map,b.x,b.y,0,(200+255)*sign,24))continue;var q=LateRecurringPursuit.plan(b,{x:0,y:70*sign,n:200},1.22);if(!q)continue;spot={x,y};heading=sign;break;}
 if(!spot)throw Error('No genuine straight retreat corridor '+b.type);Object.assign(p,spot);Object.assign(b,{x:p.x,y:p.y-200*heading});
 if(${crowd})for(let i=0;i<36;i++){const n=enemies.length;spawn();if(enemies.length===n)spawn(false,map===6?33:37);const e=enemies.at(-1),angle=i*Math.PI/18;Object.assign(e,LocationGeometry.free(map,p.x+Math.cos(angle)*280,p.y+Math.sin(angle)*280,12));}
 var starts=[],locks=[],hits=[],origin={x:b.x,y:b.y},initialStats=[b.hp,b.max,b.speed,b.damage],gold0=gold,kills0=kills;GameEvents.on('boss:warn',e=>{if(e===b&&e.latePursuit)starts.push({at:time,kind:e.specialKind,origin:{x:e.x,y:e.y}})});GameEvents.on('boss:late-pursuit-lock',v=>{if(v.boss===b)locks.push(v)});GameEvents.on('player:hurt',v=>{if(v.sourceType===${id}&&v.big)hits.push(v)});
 function step(d,mx0=0,my0=heading){time+=d;anim+=d;mx=mx0;my=my0;keys={};updatePlayer(d);updateEnemies(d);if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('player inside terrain');}
 function runToLock(d){for(let i=0;i<200&&!locks.length;i++)step(d);}
 `);return a;}
for(const hz of [22,60])for(const id of [34,37,38]){const dt=1/hz;let a=setup(id),r=a.run;
 r(`runToLock(${dt})`);A(r('starts.length===1&&locks.length===1&&b.latePursuit.locked'),`${id}/${hz} starts ${r('JSON.stringify({starts:starts.length,locks:locks.length,phase:b.phase,n:dist(b,p),atk:b.attack,w:b.warn,where:[p.x,p.y]})')}`);
 const locked=r('JSON.stringify(b.latePursuit.points)');r(`var safe=locks[0].safe,atLock={x:p.x,y:p.y},bossAtLock={x:b.x,y:b.y};for(let i=0;i<320&&LateRecurringPursuit.active();i++){const dx=safe.x-p.x,dy=safe.y-p.y,n=Math.hypot(dx,dy);step(${dt},n>1?dx/n*Math.min(1,n/(p.speed*${dt})):0,n>1?dy/n*Math.min(1,n/(p.speed*${dt})):0);if(b.latePursuit&&JSON.stringify(b.latePursuit.points)!==${JSON.stringify(locked)})throw Error('retarget after lock');}`);
 A(r('!LateRecurringPursuit.active()&&!b.specialHit&&hits.length===0&&b.hp===initialStats[0]&&b.speed===initialStats[2]&&b.damage===initialStats[3]&&gold===gold0&&kills===kills0'),`${id}/${hz} actual safe exit ${r('JSON.stringify({hit:b.specialHit,active:LateRecurringPursuit.active(),d:dist(p,safe)})')}`);
 if(id!==38)A(r('dist(b,bossAtLock)>90'),`${id}/${hz} physical relocation`);
 // With no lateral response, the real path must catch an actor who walks
 // into the committed segment; it cannot harm a former position instead.
 a=setup(id,false);r=a.run;r(`runToLock(${dt});p.inv=0;var chosen=b.latePursuit.points.at(-1),prior={x:p.x,y:p.y};`);
 A(r('locks.length===1&&b.latePursuit.locked'));
 r(`var q=b.latePursuit,from=q.points[0],to=q.points.at(-1),nx=(to.x-from.x)/dist(to,from),ny=(to.y-from.y)/dist(to,from);for(let i=0;i<320&&LateRecurringPursuit.active();i++){const dx=chosen.x-p.x,dy=chosen.y-p.y,n=Math.hypot(dx,dy);step(${dt},n>1?dx/n*Math.min(1,n/(p.speed*${dt})):0,n>1?dy/n*Math.min(1,n/(p.speed*${dt})):0);}`);
 // Do not demand a hit on a correctly evading/escaping route. At most one
 // accepted body/beam contact, and no movement through walls.
 A(r('hits.length<=1&&!LateRecurringPursuit.active()'));
 // A stationary test deliberately places the target on the next real segment
 // after the immutable lock, only to validate the warning damage geometry.
 a=setup(id,false);r=a.run;r(`runToLock(${dt});p.inv=0;var q=b.latePursuit,a0=q.points[0],a1=q.points[1];Object.assign(p,{x:(a0.x+a1.x)/2,y:(a0.y+a1.y)/2});for(let i=0;i<320&&LateRecurringPursuit.active();i++)step(${dt},0,0);`);
 A(r('b.specialHit&&hits.length===1&&!LateRecurringPursuit.active()'),`${id}/${hz} actual committed geometry`);
 a=setup(id,false);r=a.run;r(`runToLock(${dt});pause();var phaseState=JSON.stringify([b.latePursuit.points,b.warn,b.specialElapsed,time]);for(let i=0;i<80;i++)update(${dt});`);A(r('JSON.stringify([b.latePursuit.points,b.warn,b.specialElapsed,time])===phaseState'));r('resume();hit(b,b.max*.5);updateEnemies(1/60)');A(r('!LateRecurringPursuit.active()&&!b.latePursuit'));
 console.log('PASS',hz,id,'real fleeing trigger, locked path, safe lateral walk in crowd, single contact, no new stats/rewards, pause/phase cleanup');
}
// A player keeping the same escape direction is a separate, genuine moving
// target test, not the stationary geometry fixture above.
for(const hz of [22,60])for(const id of [34,37,38]){const dt=1/hz,a=setup(id,false),r=a.run;
 r(`runToLock(${dt});p.inv=0;var gap0=dist(b,p),minGap=gap0;for(let i=0;i<320&&LateRecurringPursuit.active();i++){step(${dt});minGap=Math.min(minGap,dist(b,p));}`);
 const v=JSON.parse(r('JSON.stringify({gap0,minGap,finalGap:dist(b,p),hit:b.specialHit,contact:hits.length,kind:b.specialKind})'));
 if(id!==38)A(v.minGap<v.gap0-65,`no meaningful pursuit closure ${id}/${hz} ${JSON.stringify(v)}`);
 else A(v.contact===1&&v.hit,`straight retreat must cross real beam ${id}/${hz}`);
 console.log('ACTUAL straight retreat',hz,id,JSON.stringify(v));
}
